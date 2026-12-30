// Лимиты под документ Firestore (~1 МБ). Держим запас под служебные поля.
export const MAX_FILE_BYTES = 500 * 1024; // 500 КБ для не-image файлов
export const MAX_FILE_DATA_URL = 720_000; // длина base64 data URL одного файла
export const MAX_PORTFOLIO_DOC_CHARS = 700_000; // суммарная длина всех файлов в одном документе портфолио

export function packFilesWithinBudget<T extends { name: string; data: string }>(
  files: T[],
  budget = MAX_PORTFOLIO_DOC_CHARS
): { kept: T[]; dropped: number } {
  const kept: T[] = [];
  let used = 0;
  for (const f of files) {
    if (!f || typeof f.data !== "string") continue;
    if (used + f.data.length <= budget) {
      kept.push(f);
      used += f.data.length;
    }
  }
  return { kept, dropped: files.length - kept.length };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Не удалось прочитать изображение. Возможно, файл повреждён или формат не поддерживается."));
    img.src = src;
  });
}

function renderToJpeg(img: HTMLImageElement, maxWidth: number, quality: number): string {
  const canvas = document.createElement("canvas");
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;
  if (width <= 0 || height <= 0) throw new Error("Пустое изображение");
  if (width > maxWidth) {
    height = Math.round((height * maxWidth) / width);
    width = maxWidth;
  }
  if (height > maxWidth) {
    width = Math.round((width * maxWidth) / height);
    height = maxWidth;
  }
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas недоступен");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", quality);
}

export function compressImageDataUrl(
  dataUrl: string,
  maxWidth = 1000,
  quality = 0.72,
  maxChars = MAX_FILE_DATA_URL
): Promise<string> {
  return (async () => {
    const img = await loadImage(dataUrl);
    const attempts: [number, number][] = [
      [maxWidth, quality],
      [Math.round(maxWidth * 0.8), Math.max(0.5, quality - 0.12)],
      [Math.round(maxWidth * 0.6), 0.55],
      [Math.round(maxWidth * 0.45), 0.45],
    ];
    let out = renderToJpeg(img, attempts[0][0], attempts[0][1]);
    for (let i = 1; i < attempts.length && out.length > maxChars; i++) {
      out = renderToJpeg(img, attempts[i][0], attempts[i][1]);
    }
    return out;
  })();
}

export function compressImage(
  file: File,
  maxWidth = 1000,
  quality = 0.72,
  maxChars = MAX_FILE_DATA_URL
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Не удалось прочитать файл."));
    reader.onload = async (e) => {
      try {
        const result = await compressImageDataUrl(String(e.target?.result || ""), maxWidth, quality, maxChars);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsDataURL(file);
  });
}

function isCompressibleImage(file: File): boolean {
  if (file.type === "image/gif" || file.type === "image/svg+xml") return false;
  return file.type.startsWith("image/") || /\.(png|jpe?g|webp|bmp|heic|heif)$/i.test(file.name);
}

export const readFile = (f: File): Promise<{ name: string; data: string }> =>
  (async () => {
    if (isCompressibleImage(f)) {
      try {
        const data = await compressImage(f, 1000, 0.72, 250_000);
        if (data.length <= MAX_FILE_DATA_URL) return { name: f.name, data };
      } catch (e: any) {
        throw new Error(e?.message || `Не удалось обработать изображение «${f.name}»`);
      }
    }
    if (f.size > MAX_FILE_BYTES) {
      throw new Error(
        `Файл «${f.name}» слишком большой (${(f.size / 1024).toFixed(0)} КБ). Максимум для документа — ${Math.round(MAX_FILE_BYTES / 1024)} КБ. Изображения сжимаются автоматически.`
      );
    }
    const data = await new Promise<string>((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result as string);
      r.onerror = () => no(new Error(`Не удалось прочитать файл «${f.name}».`));
      r.readAsDataURL(f);
    });
    if (data.length > MAX_FILE_DATA_URL) {
      throw new Error(`Файл «${f.name}» после кодирования слишком большой. Выберите файл поменьше.`);
    }
    return { name: f.name, data };
  })();
