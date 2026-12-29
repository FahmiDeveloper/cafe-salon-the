import { Injectable, computed, signal } from '@angular/core';
import { Product, Supplement } from '../models';

export interface CartLine {
  key: string;
  productId: number;
  productName: string;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
  options: Record<string, string>;
  supplementIds: number[];
  notes?: string;
  rewardable?: boolean;
}

const KEY = 'cafe_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private _lines = signal<CartLine[]>(this.load());
  lines = this._lines.asReadonly();

  count = computed(() => this._lines().reduce((s, l) => s + l.quantity, 0));
  total = computed(() => this._lines().reduce((s, l) => s + l.unitPrice * l.quantity, 0));

  private load(): CartLine[] {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  }
  private save() { localStorage.setItem(KEY, JSON.stringify(this._lines())); }

  add(line: CartLine) {
    const lines = [...this._lines()];
    const idx = lines.findIndex(l => l.key === line.key);
    if (idx >= 0) lines[idx].quantity += line.quantity;
    else lines.push(line);
    this._lines.set(lines);
    this.save();
  }

  updateQuantity(key: string, quantity: number) {
    if (quantity <= 0) { this.remove(key); return; }
    this._lines.set(this._lines().map(l => l.key === key ? { ...l, quantity } : l));
    this.save();
  }

  remove(key: string) {
    this._lines.set(this._lines().filter(l => l.key !== key));
    this.save();
  }

  clear() { this._lines.set([]); this.save(); }

  static buildKey(productId: number, options: Record<string, string>, supplementIds: number[], notes?: string): string {
    return [productId,
      Object.entries(options).sort().map(([k, v]) => `${k}:${v}`).join('|'),
      [...supplementIds].sort((a, b) => a - b).join(','),
      notes || ''].join('::');
  }

  static computeUnitPrice(product: Product, options: Record<string, string>, supplements: Supplement[]): number {
    let price = Number(product.price);
    for (const opt of product.options || []) {
      if (Object.entries(options).some(([k, v]) => v && v === opt.optionValue &&
        (k === opt.groupCode || k === opt.groupLabel))) {
        price += Number(opt.priceDelta);
      }
    }
    for (const s of supplements) price += Number(s.price);
    return Math.round(price * 100) / 100;
  }
}
