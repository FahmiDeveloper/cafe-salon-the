import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { CartService } from '../../core/services/cart.service';
import { Category, Product, Supplement } from '../../core/models';
import { formatPrice } from '../../core/config';
import { ProductModalComponent } from '../../shared/components/product-modal/product-modal.component';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductModalComponent],
  template: `
    <section class="banner">
      <div class="container">
        <span class="eyebrow">Notre carte</span>
        <h1>Fait avec goût, servi avec soin</h1>
        <p class="lead muted">Cafés de spécialité, thés, jus frais, pâtisseries maison et formules. Personnalisez chaque boisson avant d'ajouter au panier.</p>
        @if (tableNumber()) { <div class="table-chip">📍 Table {{ tableNumber() }} — votre commande sera servie à votre table</div> }
      </div>
    </section>

    <section class="section container">
      <div class="toolbar">
        <div class="tabs">
          <button class="tab" [class.active]="!activeCategory()" (click)="activeCategory.set('')">Tout</button>
          @for (c of categories(); track c.id) {
            <button class="tab" [class.active]="activeCategory() === c.slug" (click)="activeCategory.set(c.slug)">
              {{ c.icon }} {{ c.name }}
            </button>
          }
        </div>
        <input class="search" type="search" [(ngModel)]="query" (ngModelChange)="filter()" placeholder="🔍 Rechercher un produit…">
      </div>

      @if (loading()) { <div class="empty"><span class="spinner"></span></div> }
      @else {
        @for (cat of visibleCategories(); track cat.id) {
          <div class="cat-block">
            <div class="cat-head">
              <span class="cat-icon">{{ cat.icon }}</span>
              <div><h2>{{ cat.name }}</h2><p class="muted small">{{ cat.description }}</p></div>
            </div>
            <div class="grid-4">
              @for (p of productsFor(cat.slug); track p.id) {
                <div class="card product-card" [class.soldout]="!p.available">
                  <div class="img" [style.background-image]="'url(' + p.imageUrl + ')'">
                    @if (!p.available) { <span class="soldout-label">Épuisé</span> }
                    @if (p.featured) { <span class="star">★ Recommandé</span> }
                    <button class="fav" (click)="toggleFavorite(p)" title="Ajouter aux favoris">♡</button>
                  </div>
                  <div class="card-body">
                    <div class="flex-between">
                      <h3>{{ p.name }}</h3>
                      <span class="price">{{ formatPrice(p.price) }}</span>
                    </div>
                    <p class="muted small">{{ p.description }}</p>
                    @if (p.allergens) { <span class="badge">Allergènes : {{ p.allergens }}</span> }
                    <button class="btn btn-primary btn-sm mt-2" [disabled]="!p.available" (click)="openProduct(p)">
                      {{ p.available ? (p.customizable ? 'Personnaliser +' : 'Ajouter +') : 'Épuisé' }}
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        } @empty { <div class="empty">Aucun produit trouvé.</div> }
      }
    </section>

    <!-- Panier (barre flottante mobile + colonne desktop) -->
    <div class="cart-bar" *ngIf="cart.count() > 0">
      <div class="container flex-between">
        <span><strong>{{ cart.count() }}</strong> article(s) · <strong>{{ formatPrice(cart.total()) }}</strong></span>
        <div class="flex">
          <button class="btn btn-ghost btn-sm" (click)="cartOpen.set(!cartOpen())">{{ cartOpen() ? 'Masquer' : 'Voir le panier' }}</button>
          <a class="btn btn-caramel btn-sm" routerLink="/commander" [queryParams]="tableNumber() ? {table: tableNumber()} : {}">Commander →</a>
        </div>
      </div>
    </div>

    @if (cartOpen()) {
      <div class="overlay" (click)="cartOpen.set(false)">
        <div class="cart-drawer" (click)="$event.stopPropagation()">
          <div class="flex-between mb-3"><h2>Votre panier</h2><button class="btn btn-ghost btn-sm" (click)="cartOpen.set(false)">✕</button></div>
          @for (l of cart.lines(); track l.key) {
            <div class="cart-line">
              <div><strong>{{ l.productName }}</strong> ×{{ l.quantity }}
                <div class="small muted">{{ optionSummary(l.options, l.supplementIds) }}</div>
              </div>
              <div class="flex">
                <span class="price">{{ formatPrice(l.unitPrice * l.quantity) }}</span>
                <button class="del" (click)="cart.remove(l.key)">🗑</button>
              </div>
            </div>
          } @empty { <p class="muted">Votre panier est vide.</p> }
          <div class="flex-between mt-3"><strong>Total</strong><span class="price" style="font-size:1.25rem">{{ formatPrice(cart.total()) }}</span></div>
          <a class="btn btn-primary mt-3" style="width:100%" routerLink="/commander" [queryParams]="tableNumber() ? {table: tableNumber()} : {}">
            Passer commande →
          </a>
          <button class="btn btn-ghost btn-sm mt-2" style="width:100%" (click)="cart.clear()">Vider le panier</button>
        </div>
      </div>
    }

    @if (chosen()) {
      <app-product-modal [product]="chosen()!" [supplements]="supplements()" (close)="chosen.set(null)" />
    }
  `,
  styles: [`
    .banner { padding: 40px 0 24px; background: var(--cream-2); border-bottom: 1px solid var(--border); }
    .table-chip { display: inline-block; margin-top: 12px; background: var(--sage-pale); color: var(--sage); font-weight: 700; padding: 7px 14px; border-radius: 999px; font-size: .86rem; }
    .toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 28px; }
    .tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; }
    .tab { white-space: nowrap; border: 1px solid var(--border); background: #fff; border-radius: 999px; padding: 9px 16px; font: inherit; font-size: .88rem; font-weight: 600; cursor: pointer; color: var(--ink); }
    .tab.active { background: var(--espresso); color: #fff; border-color: var(--espresso); }
    .search { max-width: 340px; }
    .cat-block { margin-bottom: 44px; }
    .cat-head { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
    .cat-head h2 { margin: 0; }
    .cat-icon { font-size: 2rem; }
    .product-card { display: flex; flex-direction: column; }
    .product-card .img { height: 160px; background-size: cover; background-position: center; background-color: #e4d4c0; position: relative; }
    .product-card .card-body { display: flex; flex-direction: column; flex: 1; }
    .product-card h3 { font-size: 1.1rem; margin: 0; }
    .product-card .btn { margin-top: auto; }
    .soldout .img { filter: grayscale(.8); opacity: .7; }
    .soldout-label, .star { position: absolute; top: 10px; left: 10px; padding: 4px 10px; border-radius: 999px; font-size: .72rem; font-weight: 700; }
    .soldout-label { background: var(--danger); color: #fff; }
    .star { background: rgba(255,255,255,.92); color: var(--caramel); }
    .fav { position: absolute; top: 8px; right: 8px; width: 32px; height: 32px; border-radius: 50%; border: none; background: rgba(255,255,255,.92); font-size: 1.1rem; cursor: pointer; color: var(--caramel); }
    .cart-bar { position: sticky; bottom: 0; background: var(--espresso); color: #fff; padding: 12px 0; z-index: 800; box-shadow: 0 -6px 22px rgba(0,0,0,.18); }
    .cart-bar a, .cart-bar span { color: #fff; }
    .overlay { position: fixed; inset: 0; background: rgba(38,24,15,.55); z-index: 1100; display: flex; justify-content: flex-end; }
    .cart-drawer { width: min(420px, 100%); background: #fff; height: 100%; overflow-y: auto; padding: 22px; }
    .cart-line { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border); }
    .del { border: none; background: transparent; cursor: pointer; }
    .badge { margin-top: 6px; font-size: .72rem; }
  `]
})
export class MenuComponent implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  cart = inject(CartService);
  formatPrice = formatPrice;

  categories = signal<Category[]>([]);
  allProducts = signal<Product[]>([]);
  supplements = signal<Supplement[]>([]);
  activeCategory = signal('');
  query = '';
  chosen = signal<Product | null>(null);
  cartOpen = signal(false);
  loading = signal(true);
  tableNumber = signal<number | null>(null);

  visibleCategories = computed(() => {
    const slug = this.activeCategory();
    return slug ? this.categories().filter(c => c.slug === slug) : this.categories();
  });

  ngOnInit() {
    this.seo.set('La carte', 'Découvrez la carte digitale du Jasmin : cafés, thés, jus, pâtisseries et formules petit-déjeuner avec personnalisation.');
    const t = Number(this.route.snapshot.queryParamMap.get('table'));
    if (t > 0) this.tableNumber.set(t);
    this.api.get<Category[]>('/public/categories').subscribe(c => this.categories.set(c));
    this.api.get<Supplement[]>('/public/supplements').subscribe(s => this.supplements.set(s));
    this.api.get<Product[]>('/public/products').subscribe({
      next: p => this.allProducts.set(p),
      complete: () => this.loading.set(false)
    });
  }

  filter() { /* Liaison ngModel : productsFor filtre dynamiquement */ }

  productsFor(slug: string): Product[] {
    const q = this.query.trim().toLowerCase();
    return this.allProducts().filter(p => p.category.slug === slug &&
      (!q || p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)));
  }

  openProduct(p: Product) {
    if (p.customizable) this.chosen.set(p);
    else {
      this.cart.add({
        key: CartService.buildKey(p.id, {}, [], undefined),
        productId: p.id, productName: p.name, imageUrl: p.imageUrl,
        quantity: 1, unitPrice: p.price, options: {}, supplementIds: []
      });
      this.cartOpen.set(true);
    }
  }

  optionSummary(options: Record<string, string>, suppIds: number[]): string {
    const opts = Object.values(options || {}).filter(Boolean);
    const sups = suppIds.map(id => this.supplements().find(s => s.id === id)?.name).filter(Boolean);
    return [...opts, ...(sups as string[])].join(' · ') || 'Sans option';
  }

  toggleFavorite(p: Product) {
    const identifier = localStorage.getItem('cafe_loyalty_id');
    if (!identifier) {
      this.router.navigate(['/fidelite'], { queryParams: { productId: p.id } });
      return;
    }
    this.api.post<any>('/public/favorites/toggle', { identifier, productId: p.id }).subscribe(() => {
      this.cartOpen.set(false);
    });
  }
}
