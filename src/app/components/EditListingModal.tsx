import { useState } from "react";
import { X } from "lucide-react";
import type { AppListing } from "../types";
import { CATEGORIES, UNITS, CATEGORY_TREE } from "../constants";

interface Props {
  listing: AppListing;
  onSave: (id: string, data: Partial<AppListing>) => void;
  onClose: () => void;
}

export default function EditListingModal({ listing, onSave, onClose }: Props) {
  const [form, setForm] = useState({
    title: listing.title,
    category: listing.category,
    subcategory: (listing as any).subcategory || "",
    description: listing.description || "",
    price: listing.price || listing.exchange || "",
    byAgreement: listing.byAgreement,
    quantity: listing.quantity,
    unit: listing.unit,
    photos: listing.photos,
  });

  const set = (k: keyof typeof form, v: any) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(listing.id, {
      title: form.title,
      category: form.category,
      subcategory: form.subcategory as any,
      description: form.description,
      price: form.price,
      byAgreement: form.byAgreement,
      quantity: form.quantity,
      unit: form.unit,
      photos: form.photos,
    } as any);
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "8px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0",
    backgroundColor: "rgba(22,72,132,0.04)", fontSize: "0.85rem", outline: "none", boxSizing: "border-box"
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }}>
      <div className="w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#0F172A" }}>Редактировать заказ / услугу</h3>
          <button onClick={onClose}><X size={20} color="#475569" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A" }}>Заголовок</label>
            <input value={form.title} onChange={e => set("title", e.target.value)} required style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A" }}>Категория</label>
            <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value, subcategory: "" }))} style={inputStyle}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A" }}>Подкатегория</label>
            <select value={form.subcategory} onChange={e => set("subcategory", e.target.value)} style={inputStyle}>
              <option value="">—</option>
              {(CATEGORY_TREE[form.category] ?? []).map((g: any) => (
                <optgroup key={g.name} label={g.name}>
                  <option value={g.name}>{g.name}</option>
                  {(g.items || []).map((item: string) => (
                    <option key={item} value={`${g.name}::${item}`}>{item}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A" }}>Описание</label>
            <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3} required style={inputStyle} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={form.byAgreement} onChange={e => set("byAgreement", e.target.checked)} />
            <label style={{ fontSize: "0.8rem", color: "#0F172A" }}>Договорная цена</label>
          <p style={{ fontSize: "0.72rem", color: "#475569" }}></p>
          </div>
          {!form.byAgreement && (
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A" }}>Цена / бюджет, BYN</label>
              <input value={form.price} onChange={e => set("price", e.target.value)} required style={inputStyle} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A" }}>Количество</label>
              <input type="number" min="1" value={form.quantity} onChange={e => set("quantity", e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#0F172A" }}>Единица</label>
              <select value={form.unit} onChange={e => set("unit", e.target.value)} style={inputStyle}>
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
          </div>
          <div className="flex gap-3 mt-4">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-xl border border-border">Отмена</button>
            <button type="submit" className="flex-1 py-2 rounded-xl" style={{ backgroundColor: "#3D63F5", color: "#FFFFFF" , backgroundImage: "var(--btn-bg)", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat"}}>Сохранить</button>
          </div>
        </form>
      </div>
    </div>
  );
}