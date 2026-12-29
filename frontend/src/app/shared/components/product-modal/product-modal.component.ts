import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Product, ProductOption, Supplement } from '../../../core/models';
import { CartLine, CartService } from '../../../core/services/cart.service';
import { formatPrice } from '../../../core/config';

interface OptionGroup { code: string; label: string; options: ProductOption[]; }

@Component({
  selector: 'app-product-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <button class="x" (click)="close.emit()" aria-label="Fermer">✕</button>
        <div class="hero" [style.background-image]="'url(' + product.imageUrl + ')'"></div>
        <div class="body">
          @if (product.allergens) { <span class="badge badge-caramel">Allergènes : {{ product.allergens }}</span> }
          <h2>{{ product.name }}</h2>
          <p class="muted">{{ product.description }}</p>
          <div class="price-line"><span class="price">{{ formatPrice(unitPrice) }}</span> <span class="muted small">par unité</span></div>

          @for (g of groups; track g.code) {
            <div class="form-group">
              <label>{{ g.label }}</label>
              <div class="chips">
                @for (o of g.options; track o.optionValue) {
                  <button type="button" class="chip" [class.selected]="selected[g.code] === o.optionValue"
                          (click)="selected[g.code] = o.optionValue">
                    {{ o.optionValue }}
                    @if (o.priceDelta > 0) { <small>+{{ formatPrice(o.priceDelta) }}</small> }
                  </button>
                }
              </div>
            </div>
          }

          @if (supplements.length) {
            <div class="form-group">
              <label>Suppléments</label>
              @for (s of supplements; track s.id) {
                <label class="check">
                  <input type="checkbox" [checked]="suppIds.includes(s.id)" (change)="toggleSupp(s.id)">
                  <span>{{ s.name }}</span><span class="price small">+{{ formatPrice(s.price) }}</span>
                </label>
              }
            </div>
          }

          <div class="form-group">
            <label>Note pour le barista (facultatif)</label>
            <input type="text" [(ngModel)]="notes" placeholder="Ex. : très chaud, sans mousse…">
          </div>

          <div class="footer">
            <div class="qty">
              <button type="button" (click)="quantity = quantity > 1 ? quantity - 1 : 1">−</button>
              <strong>{{ quantity }}</strong>
              <button type="button" (click)="quantity = quantity + 1">+</button>
            </div>
            <button class="btn btn-primary" (click)="addToCart()">
              Ajouter · {{ formatPrice(unitPrice * quantity) }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay { position: fixed; inset: 0; background: rgba(38,24,15,.62); z-index: 1100; display: flex; align-items: center; justify-content: center; padding: 16px; }
    .modal { background: #fff; border-radius: 18px; width: min(520px, 100%); max-height: 92vh; overflow-y: auto; position: relative; box-shadow: var(--shadow-lg); }
    .x { position: absolute; top: 12px; right: 12px; z-index: 2; width: 34px; height: 34px; border-radius: 50%; border: none; background: #fff; color: var(--ink); font-size: 1rem; cursor: pointer; box-shadow: var(--shadow); }
    .hero { height: 185px; background-size: cover; background-position: center; background-color: var(--cream-2); }
    .body { padding: 20px 22px 24px; }
    .price-line { margin: 10px 0 18px; }
    .price-line .price { font-size: 1.35rem; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { border: 1px solid var(--border); background: var(--cream); border-radius: 999px; padding: 8px 14px; font: inherit; font-size: .88rem; font-weight: 600; cursor: pointer; color: var(--ink); }
    .chip small { color: var(--caramel); margin-left: 4px; }
    .chip.selected { background: var(--espresso); color: #fff; border-color: var(--espresso); }
    .chip.selected small { color: #f3d0a6; }
    .check { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border); font-weight: 500; cursor: pointer; }
    .check input { width: 18px; height: 18px; accent-color: var(--espresso); }
    .check .price { margin-left: auto; }
    .footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 20px; }
    .qty { display: flex; align-items: center; gap: 12px; border: 1px solid var(--border); border-radius: 10px; padding: 5px 9px; }
    .qty button { background: var(--cream-2); border: none; border-radius: 6px; width: 28px; height: 28px; font-size: 1.1rem; cursor: pointer; }
    .muted { color: var(--ink-soft); }
    .small { font-size: .82rem; }
  `]
})
export class ProductModalComponent implements OnInit {
  @Input({ required: true }) product!: Product;
  @Input() supplements: Supplement[] = [];
  @Output() added = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  private cart = inject(CartService);
  formatPrice = formatPrice;
  selected: Record<string, string> = {};
  suppIds: number[] = [];
  quantity = 1;
  notes = '';
  groups: OptionGroup[] = [];

  ngOnInit() {
    const map = new Map<string, OptionGroup>();
    for (const o of this.product.options || []) {
      if (!map.has(o.groupCode)) map.set(o.groupCode, { code: o.groupCode, label: o.groupLabel, options: [] });
      map.get(o.groupCode)!.options.push(o);
      if (o.defaultOption) this.selected[o.groupCode] = o.optionValue;
    }
    for (const g of map.values()) {
      g.options.sort((a, b) => a.sortOrder - b.sortOrder);
      if (!this.selected[g.code] && g.options.length) this.selected[g.code] = g.options[0].optionValue;
    }
    this.groups = [...map.values()].sort((a, b) => (a.options[0]?.sortOrder ?? 0) - (b.options[0]?.sortOrder ?? 0));
  }

  get chosenSupplements() { return this.supplements.filter(s => this.suppIds.includes(s.id)); }

  get unitPrice() { return CartService.computeUnitPrice(this.product, this.selected, this.chosenSupplements); }

  toggleSupp(id: number) {
    this.suppIds = this.suppIds.includes(id) ? this.suppIds.filter(x => x !== id) : [...this.suppIds, id];
  }

  addToCart() {
    const line: CartLine = {
      key: CartService.buildKey(this.product.id, this.selected, this.suppIds, this.notes),
      productId: this.product.id,
      productName: this.product.name,
      imageUrl: this.product.imageUrl,
      quantity: this.quantity,
      unitPrice: this.unitPrice,
      options: { ...this.selected },
      supplementIds: [...this.suppIds],
      notes: this.notes || undefined,
      rewardable: ['cafes-chauds-glaces', 'thes-infusions'].includes(this.product.category?.slug)
    };
    this.cart.add(line);
    this.added.emit();
    this.close.emit();
  }
}
