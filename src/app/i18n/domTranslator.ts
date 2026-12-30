// Runtime-переводчик интерфейса (RU -> BY) для строк, которые рендерятся без t():
// текстовые узлы, атрибуты placeholder/title/aria-label/alt/label, а также alert/confirm.
// Пользовательский контент защищён атрибутом data-no-i18n и отсутствием в словаре (точное совпадение).
import { translations } from "./translations";
import { TAXONOMY_BY, MONTHS_GEN_BY, MONTHS_NOM_BY, MONTHS_SHORT_BY } from "./taxonomyBy";
import { EXTRA_BY } from "./uiDictionary";

const CYRILLIC = /[А-Яа-яЁё]/;
const ATTRS = ["placeholder", "title", "aria-label", "alt", "label"] as const;
type AttrName = (typeof ATTRS)[number];

const DICT: Record<string, string> = {};
for (const key of Object.keys(translations.ru)) {
  const ru = translations.ru[key as keyof typeof translations.ru];
  const by = translations.by[key as keyof typeof translations.by];
  if (typeof ru === "string") DICT[ru] = typeof by === "string" ? by : ru;
}
Object.assign(DICT, TAXONOMY_BY, EXTRA_BY);

const MONTHS_ALL: Record<string, string> = {
  ...MONTHS_GEN_BY,
  ...MONTHS_NOM_BY,
  ...MONTHS_SHORT_BY,
};
const MONTH_NAMES = Object.keys(MONTHS_ALL).sort((a, b) => b.length - a.length);
const MONTH_RE = new RegExp(
  `(?<![А-Яа-яЁё])(${MONTH_NAMES.map(m => m.replace(".", "\\.")).join("|")})(?![А-Яа-яЁё])`,
  "gi"
);

function upperFirst(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}
function lowerFirst(s: string) {
  return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}

function lookupExact(s: string): string | undefined {
  if (s in DICT) return DICT[s];
  const flat = s.replace(/\s+/g, " ");
  if (flat in DICT) return DICT[flat];
  const low = lowerFirst(flat);
  if (low !== flat && low in DICT) {
    const v = DICT[low];
    return s.charAt(0) === s.charAt(0).toUpperCase() ? upperFirst(v) : v;
  }
  const up = upperFirst(flat);
  if (up !== flat && up in DICT) {
    const v = DICT[up];
    return s.charAt(0) === s.charAt(0).toLowerCase() ? lowerFirst(v) : v;
  }
  return undefined;
}

function lookupInner(s: string): string {
  const v = lookupExact(s.trim());
  return v !== undefined ? v : s;
}

function pluralFilesBy(n: number): string {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "файл";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "файлы";
  return "файлаў";
}

function translateMonths(core: string): string {
  if (!MONTH_RE.test(core)) {
    MONTH_RE.lastIndex = 0;
    return core;
  }
  MONTH_RE.lastIndex = 0;
  let out = core.replace(MONTH_RE, (w) => {
    const m = MONTHS_ALL[w.toLowerCase()];
    if (!m) return w;
    return w.charAt(0) === w.charAt(0).toUpperCase() ? upperFirst(m) : m;
  });
  // "29 снежня 2026 г. в 14:30" -> предлог времени
  out = out.replace(/(\s|^)в (?=\d{1,2}[:.]\d{2})/g, "$1ў ").replace(/\s*г\.\s*ў\s*/g, " г. ў ");
  return out;
}

type Rule = { re: RegExp; fn: (m: RegExpMatchArray) => string };

const RULES: Rule[] = [
  // Системные уведомления (название внутри «...» остаётся пользовательским)
  { re: /^«([\s\S]*)» опубликовано на бирже\.$/, fn: m => `«${m[1]}» апублікавана на біржы.` },
  {
    re: /^«([\s\S]*)» отправлено на модерацию\.\s*После проверки администратором оно появится на витрине\.$/,
    fn: m => `«${m[1]}» адпраўлена на мадэрацыю. Пасля праверкі адміністратарам яно з'явіцца на вітрыне.`,
  },
  { re: /^Объявление «([\s\S]*)» одобрено и опубликовано\.$/, fn: m => `Аб'ява «${m[1]}» зацверджана і апублікавана.` },
  {
    re: /^Объявление «([\s\S]*)» отклонено\.(?:\s*Причина:\s*([\s\S]*))?$/,
    fn: m => `Аб'ява «${m[1]}» адхілена.` + (m[2] !== undefined ? ` Прычына: ${m[2]}` : ""),
  },
  {
    re: /^Объявление «([\s\S]*)» отправлено на повторную модерацию\.$/,
    fn: m => `Аб'ява «${m[1]}» адпраўлена на паўторную мадэрацыю.`,
  },
  { re: /^Объявление «([\s\S]*)» удалено администратором\.$/, fn: m => `Аб'ява «${m[1]}» выдалена адміністратарам.` },
  { re: /^Кейс портфолио «([\s\S]*)» одобрен и опубликован\.$/, fn: m => `Кейс партфоліё «${m[1]}» зацверджаны і апублікаваны.` },
  {
    re: /^Кейс портфолио «([\s\S]*)» отклонён\.(?:\s*Причина:\s*([\s\S]*))?$/,
    fn: m => `Кейс партфоліё «${m[1]}» адхілены.` + (m[2] !== undefined ? ` Прычына: ${m[2]}` : ""),
  },
  { re: /^Новый отклик на «([\s\S]*)»$/, fn: m => `Новы адказ на «${m[1]}»` },
  {
    re: /^Пользователь ([\s\S]*) оставил вам отзыв с оценкой (\d+) ★$/,
    fn: m => `Карыстальнік ${m[1]} пакінуў вам водгук з ацэнкай ${m[2]} ★`,
  },
  { re: /^Пользователь ([\s\S]*) заблокирован\.$/, fn: m => `Карыстальнік ${m[1]} заблакаваны.` },
  {
    re: /^Статус жалобы #([A-Z0-9]+) изменен: ([\s\S]*)$/,
    fn: m => `Статус скаргі #${m[1]} зменены: ${lookupInner(m[2])}`,
  },

  // confirm / alert
  {
    re: /^Удалить «([\s\S]+?)[»"]\?\s*Это действие необратимо\.$/,
    fn: m => `Выдаліць «${m[1]}»?\nГэта дзеянне незваротнае.`,
  },
  { re: /^Удалить кейс «([\s\S]*)»\?$/, fn: m => `Выдаліць кейс «${m[1]}»?` },
  { re: /^Удалить «([\s\S]*)»\?$/, fn: m => `Выдаліць «${m[1]}»?` },
  { re: /^Завершить «([\s\S]*)»\?$/, fn: m => `Завяршыць «${m[1]}»?` },
  {
    re: /^Отметить объявление "([\s\S]*)" как завершённое\?\s*Оно станет недоступным для других пользователей\.$/,
    fn: m => `Адзначыць аб'яву "${m[1]}" як завершаную?\nЯна стане недаступнай для іншых карыстальнікаў.`,
  },
  {
    re: /^Удалить все (\d+) уведомлений(?:\s*\((\d+) непрочитанных\))?\?\s*Это действие необратимо\.$/,
    fn: m => `Выдаліць усе ${m[1]} апавяшчэнняў` + (m[2] !== undefined ? ` (${m[2]} непрачытаных)` : "") + `? Гэта дзеянне незваротнае.`,
  },
  { re: /^Удалить чат с пользователем ([\s\S]*)\?$/, fn: m => `Выдаліць чат з карыстальнікам ${m[1]}?` },
  { re: /^Заблокировать пользователя ([\s\S]*)\?$/, fn: m => `Заблакаваць карыстальніка ${m[1]}?` },
  { re: /^Разблокировать пользователя ([\s\S]*)\?$/, fn: m => `Разблакаваць карыстальніка ${m[1]}?` },
  {
    re: /^([\s\S]+)\?\s*Это имитация, настоящие деньги не списываются\.$/,
    fn: m => `${lookupInner(m[1])}? Гэта імітацыя, сапраўдныя грошы не спісваюцца.`,
  },
  {
    re: /^Письмо с подтверждением повторно отправлено на ([\s\S]+?)\.\s*Проверьте почту и папку «Спам»\.$/,
    fn: m => `Ліст для пацверджання паўторна адпраўлены на ${m[1]}. Праверце пошту і тэчку «Спам».`,
  },

  // Числа, файлы, пагинация
  { re: /^(\d+)\s+файл(?:а|ов)?$/, fn: m => `${m[1]} ${pluralFilesBy(Number(m[1]))}` },
  { re: /^Отклики \((\d+)\)$/, fn: m => `Адказы (${m[1]})` },
  { re: /^Страница (\d+)$/, fn: m => `Старонка ${m[1]}` },
  { re: /^Фото (\d+)$/, fn: m => `Фота ${m[1]}` },
  { re: /^Срок:\s*(\d+)\s*дн\.$/, fn: m => `Тэрмін: ${m[1]} дз.` },
  { re: /^(\d+)\s*дн\.$/, fn: m => `${m[1]} дз.` },
  { re: /^(\d+) непрочитанных$/, fn: m => `${m[1]} непрачытаных` },
  {
    re: /^Чат с ([\s\S]+)$/,
    fn: m => (m[1].trim().toLowerCase() === "поддержкой" ? "Чат са службай падтрымкі" : `Чат з ${m[1]}`),
  },
  { re: /^Можно прикрепить не больше (\d+) файлов$/, fn: m => `Можна далучыць не больш за ${m[1]} файлаў` },
  { re: /^Не больше (\d+) файлов$/, fn: m => `Не больш за ${m[1]} файлаў` },
  {
    re: /^Добавлено (\d+) из (\d+)\.\s*Лимит — (\d+) файлов\.$/,
    fn: m => `Дададзена ${m[1]} з ${m[2]}. Ліміт — ${m[3]} файлаў.`,
  },
  {
    re: /^В кейс вошло не все файлы:\s*суммарный размер ограничен\.\s*Пропущено файлов:\s*(\d+)\.$/,
    fn: m => `У кейс увайшлі не ўсе файлы: сумарны памер абмежаваны. Прапушчана файлаў: ${m[1]}.`,
  },
  {
    re: /^Часть файлов не поместилась в лимит размера \(пропущено:\s*(\d+)\)\.$/,
    fn: m => `Частка файлаў не змясцілася ў ліміт памеру (прапушчана: ${m[1]}).`,
  },
  {
    re: /^Файл «([\s\S]*)» больше (\d+) КБ\.\s*Изображения сжимаются автоматически\.$/,
    fn: m => `Файл «${m[1]}» больш за ${m[2]} КБ. Выявы сціскаюцца аўтаматычна.`,
  },
  {
    re: /^Файл «([\s\S]*)» после кодирования слишком большой\.\s*Выберите файл поменьше\.$/,
    fn: m => `Файл «${m[1]}» пасля кодавання занадта вялікі. Абярыце файл меншага памеру.`,
  },
  {
    re: /^Файл «([\s\S]*)» слишком большой \((\d+) КБ\)\.\s*Максимум для документа — (\d+) КБ\.\s*Изображения сжимаются автоматически\.$/,
    fn: m => `Файл «${m[1]}» занадта вялікі (${m[2]} КБ). Максімум для дакумента — ${m[3]} КБ. Выявы сціскаюцца аўтаматычна.`,
  },
  {
    re: /^Файл «([\s\S]*)» слишком большой после подготовки \(максимум ~(\d+) КБ\)\.$/,
    fn: m => `Файл «${m[1]}» занадта вялікі пасля падрыхтоўкі (максімум ~${m[2]} КБ).`,
  },
  { re: /^Не удалось прочитать файл «([\s\S]*)»\.$/, fn: m => `Не ўдалося прачытаць файл «${m[1]}».` },
  { re: /^Не удалось обработать изображение «([\s\S]*)»$/, fn: m => `Не ўдалося апрацаваць выяву «${m[1]}»` },
  {
    re: /^Работы и файлы \(до (\d+) на кейс\)\.\s*Новые кейсы проходят модерацию\.$/,
    fn: m => `Работы і файлы (да ${m[1]} на кейс). Новыя кейсы праходзяць мадэрацыю.`,
  },
];

function translateCore(core: string, depth: number): string {
  if (!core || !CYRILLIC.test(core)) return core;

  const exact = lookupExact(core);
  if (exact !== undefined) return exact;

  for (const r of RULES) {
    const m = core.match(r.re);
    if (m) return r.fn(m);
  }

  // " · Подкатегория" в карточках объявлений (один текстовый узел из template literal)
  const dot = core.match(/^·\s+(.+)$/);
  if (dot) {
    const rawSub = dot[1].trim();
    const direct = lookupExact(rawSub);
    if (direct !== undefined) return `· ${direct}`;
    if (rawSub.includes("::")) {
      const parts = rawSub.split("::").map(s => lookupExact(s.trim()) ?? s.trim());
      return `· ${parts.join("::")}`;
    }
    return core;
  }

  // Месяцы и даты ("29 декабря 2026 г.", "декабрь 2026 г.", "29 дек. 2026 г., 14:30")
  MONTH_RE.lastIndex = 0;
  if (MONTH_RE.test(core)) {
    MONTH_RE.lastIndex = 0;
    return translateMonths(core);
  }

  // Префикс с названием бренда ("Delora — онлайн фриланс-биржа ...")
  if (depth < 2 && core.startsWith("Delora ")) {
    const rest = core.slice("Delora ".length);
    const restTr = translateCore(rest, depth + 1);
    if (restTr !== rest) return `Delora ${restTr}`;
  }

  // Многострочные строки — переводим построчно, если целиком не нашлось
  if (core.includes("\n")) {
    const lines = core.split("\n");
    let changed = false;
    const out = lines.map(line => {
      const lead = (line.match(/^\s*/) || [""])[0];
      const trail = (line.match(/\s*$/) || [""])[0];
      const c = line.trim();
      const tr = c ? translateCore(c, depth + 1) : c;
      if (tr !== c) changed = true;
      return lead + tr + trail;
    });
    if (changed) return out.join("\n");
  }

  return core;
}

export function translateUiString(raw: string): string {
  if (typeof raw !== "string" || !raw || !CYRILLIC.test(raw)) return raw;
  const lead = (raw.match(/^\s*/) || [""])[0];
  const trail = (raw.match(/\s*$/) || [""])[0];
  const core = raw.trim();
  if (!core) return raw;
  const tr = translateCore(core, 0);
  return lead + tr + trail;
}

// ---------------- DOM-наблюдатель ----------------

type TextRec = { orig: string; trans: string };
type AttrRec = { orig: string; trans: string };

let enabled = false;
let observer: MutationObserver | null = null;
const textMap = new Map<Text, TextRec>();
const attrMap = new Map<Element, Map<string, AttrRec>>();

function isSkippedElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return true;
  if ((tag === "INPUT" || tag === "TEXTAREA") && el.hasAttribute("data-no-i18n")) return true;
  if (el.closest("[data-no-i18n]")) return true;
  return false;
}

function processTextNode(node: Text) {
  if (!node.isConnected) {
    textMap.delete(node);
    return;
  }
  const parent = node.parentElement;
  if (!parent) return;
  const tag = parent.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "TEXTAREA") return;
  if (tag === "OPTION" && !parent.hasAttribute("value")) return; // value берётся из текста — не трогаем
  if (isSkippedElement(parent)) return;

  const cur = node.nodeValue ?? "";
  const rec = textMap.get(node);
  if (rec && cur === rec.trans) return; // эхо нашей записи

  const next = translateUiString(cur);
  if (next !== cur) {
    textMap.set(node, { orig: cur, trans: next });
    node.nodeValue = next;
  } else if (rec) {
    textMap.delete(node);
  }
}

function processAttributes(el: Element) {
  if (!el.isConnected) {
    attrMap.delete(el);
    return;
  }
  if (isSkippedElement(el)) return;
  for (const attr of ATTRS) {
    if (!el.hasAttribute(attr)) continue;
    const cur = el.getAttribute(attr) ?? "";
    if (!cur) continue;
    let map = attrMap.get(el);
    const rec = map?.get(attr);
    if (rec && cur === rec.trans) continue;

    const next = translateUiString(cur);
    if (next !== cur) {
      if (!map) {
        map = new Map<string, AttrRec>();
        attrMap.set(el, map);
      }
      map.set(attr, { orig: cur, trans: next });
      el.setAttribute(attr, next);
    } else if (map && rec) {
      map.delete(attr);
    }
  }
}

function processSubtree(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  const el = root as Element;
  if (el.nodeType === Node.ELEMENT_NODE) {
    if (isSkippedElement(el)) return;
    processAttributes(el);
  }
  if (typeof document === "undefined") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(n) {
      if (n.nodeType === Node.ELEMENT_NODE) {
        const e = n as Element;
        if (e.tagName === "SCRIPT" || e.tagName === "STYLE" || e.tagName === "NOSCRIPT" || e.tagName === "TEXTAREA") {
          return NodeFilter.FILTER_REJECT;
        }
        if (e.closest("[data-no-i18n]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes: Node[] = [];
  let n = walker.nextNode();
  while (n) {
    nodes.push(n);
    n = walker.nextNode();
  }
  for (const item of nodes) {
    if (item.nodeType === Node.TEXT_NODE) processTextNode(item as Text);
    else processAttributes(item as Element);
  }
}

let scheduled = false;
function scheduleFullRescan() {
  if (scheduled || !enabled || typeof document === "undefined") return;
  scheduled = true;
  const run = () => {
    scheduled = false;
    if (!enabled || !document.body) return;
    applyBatch(() => {
      processSubtree(document.body);
    });
  };
  if (typeof queueMicrotask === "function") queueMicrotask(run);
  else setTimeout(run, 0);
}

function applyBatch(fn: () => void) {
  const wasObserving = observer !== null && enabled;
  if (observer) observer.disconnect();
  try {
    fn();
  } finally {
    if (wasObserving && observer && document.body) {
      observer.observe(document.body, {
        characterData: true,
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ATTRS as unknown as string[],
      });
    }
  }
}

export function startDomTranslation() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  installDialogWrappers();
  document.documentElement.lang = "be";
  if (enabled) {
    // Повторный запуск (например после навигации) — дочищаем новые узлы
    applyBatch(() => {
      if (document.body) processSubtree(document.body);
    });
    return;
  }
  enabled = true;
  if (!observer) {
    observer = new MutationObserver(mutations => {
      if (!enabled) return;
      applyBatch(() => {
        for (const m of mutations) {
          if (m.type === "characterData") {
            if (m.target.nodeType === Node.TEXT_NODE) processTextNode(m.target as Text);
          } else if (m.type === "attributes") {
            if (m.target.nodeType === Node.ELEMENT_NODE) processAttributes(m.target as Element);
          } else if (m.type === "childList") {
            m.addedNodes.forEach(n => processSubtree(n));
          }
        }
      });
    });
  }
  if (document.body) {
    applyBatch(() => processSubtree(document.body));
    observer.observe(document.body, {
      characterData: true,
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ATTRS as unknown as string[],
    });
  }
  scheduleFullRescan();
}

export function stopDomTranslation() {
  enabled = false;
  scheduled = false;
  if (observer) observer.disconnect();
  if (typeof document !== "undefined") document.documentElement.lang = "ru";

  for (const [node, rec] of textMap.entries()) {
    if (node.isConnected && node.nodeValue === rec.trans) {
      node.nodeValue = rec.orig;
    }
  }
  textMap.clear();

  for (const [el, map] of attrMap.entries()) {
    if (!el.isConnected) continue;
    for (const [attr, rec] of map.entries()) {
      if (el.getAttribute(attr) === rec.trans) {
        el.setAttribute(attr, rec.orig);
      }
    }
  }
  attrMap.clear();
}

// ---------------- alert / confirm / prompt ----------------

let wrappedDialogs = false;
export function installDialogWrappers() {
  if (wrappedDialogs || typeof window === "undefined") return;
  wrappedDialogs = true;
  const isBy = () => document.documentElement.lang === "be";

  const origAlert = window.alert.bind(window);
  window.alert = (message?: any) => {
    origAlert(typeof message === "string" && isBy() ? translateUiString(message) : message);
  };

  const origConfirm = window.confirm.bind(window);
  window.confirm = (message?: string) =>
    origConfirm(typeof message === "string" && isBy() ? translateUiString(message) : message);

  const origPrompt = window.prompt.bind(window);
  window.prompt = (message?: string, defaultValue?: string) =>
    origPrompt(typeof message === "string" && isBy() ? translateUiString(message) : message, defaultValue);
}
