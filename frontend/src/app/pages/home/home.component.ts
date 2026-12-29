import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { CafeSettings, GalleryImage, Product, Supplement } from '../../core/models';
import { APP_CONFIG, formatPrice, whatsappUrl } from '../../core/config';
import { ProductModalComponent } from '../../shared/components/product-modal/product-modal.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductModalComponent],
  template: `
    <section class="hero" [style.background-image]="'linear-gradient(rgba(38,22,13,.58),rgba(38,22,13,.72)), url(' + (settings()?.heroImage || defaultHero) + ')'">
      <div class="container inner">
        @if (tableNumber()) {
          <div class="table-pill">📍 Commande à la table {{ tableNumber() }}</div>
        }
        <span class="eyebrow light">Café de spécialité · Salon de thé · Pâtisseries maison</span>
        <h1>Bienvenue au Jasmin</h1>
        <p class="lead light">{{ settings()?.tagline || config.tagline }}. Prenez le temps de savourer, commandez depuis votre table ou passez nous voir avant de partir.</p>
        <div class="flex wrap">
          <a class="btn btn-caramel" routerLink="/carte" [queryParams]="tableNumber() ? {table: tableNumber()} : {}">Voir la carte →</a>
          <a class="btn btn-white" [href]="wa" target="_blank" rel="noopener">Réserver / WhatsApp</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head center">
          <span class="eyebrow">Commandez à votre rythme</span>
          <h2>3 façons de nous savourer</h2>
          <p class="lead muted">Sur place par QR Code, à emporter sans attente, ou livré dans votre quartier.</p>
        </div>
        <div class="grid-3">
          <div class="card mode-card">
            <div class="ico">📱</div>
            <h3>À table par QR Code</h3>
            <p class="muted">Scannez le QR Code de votre table, composez votre commande et elle arrive directement au comptoir.</p>
            <a class="btn btn-outline btn-sm" routerLink="/carte" [queryParams]="{table: 3}">Tester la table 3</a>
          </div>
          <div class="card mode-card">
            <div class="ico">🥡</div>
            <h3>Click &amp; Collect</h3>
            <p class="muted">Choisissez votre heure de passage, nous préparons tout à l'avance. Plus d'attente au comptoir.</p>
            <a class="btn btn-outline btn-sm" routerLink="/commander" [queryParams]="{mode:'A_EMPORTER'}">Commander à emporter</a>
          </div>
          <div class="card mode-card">
            <div class="ico">🛵</div>
            <h3>Livraison locale</h3>
            <p class="muted">Sélectionnez votre zone, frais calculés automatiquement, et recevez vos cafés chez vous.</p>
            <a class="btn btn-outline btn-sm" routerLink="/commander" [queryParams]="{mode:'LIVRAISON'}">Voir les zones</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section featured">
      <div class="container">
        <div class="flex-between wrap mb-3">
          <div>
            <span class="eyebrow">Suggestions du barista</span>
            <h2>Nos incontournables</h2>
          </div>
          <a class="btn btn-outline" routerLink="/carte">Découvrir toute la carte</a>
        </div>
        @if (loading()) { <div class="empty"><span class="spinner"></span></div> }
        @else {
          <div class="grid-4">
            @for (p of featured(); track p.id) {
              <div class="card product-card">
                <div class="img" [style.background-image]="'url(' + p.imageUrl + ')'"></div>
                <div class="card-body">
                  <div class="flex-between">
                    <h3>{{ p.name }}</h3>
                    <span class="price">{{ formatPrice(p.price) }}</span>
                  </div>
                  <p class="muted small">{{ p.description }}</p>
                  <button class="btn btn-primary btn-sm" [disabled]="!p.available" (click)="openProduct(p)">
                    {{ p.available ? 'Personnaliser & ajouter' : 'Épuisé' }}
                  </button>
                </div>
              </div>
            } @empty { <p class="muted">Aucune suggestion pour le moment.</p> }
          </div>
        }
      </div>
    </section>

    <section class="section">
      <div class="container grid-2 info">
        <div class="card card-body">
          <span class="eyebrow">Horaires d'ouverture</span>
          <h2>Nous sommes là pour vous</h2>
          @for (h of hours; track h.day) {
            <div class="flex-between hour-row"><span>{{ h.day }}</span><strong>{{ h.hours }}</strong></div>
          }
          <a class="btn btn-ghost btn-sm mt-3" routerLink="/contact">Itinéraire &amp; contact →</a>
        </div>
        <div class="card card-body loyalty-box">
          <span class="eyebrow">Programme fidélité</span>
          <h2>9 cafés achetés, le 10<sup>e</sup> offert</h2>
          <p>Identifiez-vous par téléphone ou e-mail à chaque commande pour cumuler vos points et retrouver vos favoris.</p>
          <a class="btn btn-caramel" routerLink="/fidelite">Mon espace fidélité</a>
        </div>
      </div>
    </section>

    @if (chosen()) {
      <app-product-modal [product]="chosen()!" [supplements]="supplements()" (close)="chosen.set(null)" (added)="toast.set('Ajouté au panier !')" />
    }
    @if (toast()) {
      <div class="toast" (click)="toast.set('')">{{ toast() }} <a routerLink="/commander">Voir le panier →</a></div>
    }
  `,
  styles: [`
    .hero { min-height: 470px; background-size: cover; background-position: center; display: flex; align-items: center; color: #fff; }
    .inner { padding: 64px 0; max-width: 720px; }
    .light { color: #f8ece0; }
    .eyebrow.light { color: #f2c591; }
    .table-pill { display: inline-block; background: #25D366; color: #fff; font-weight: 700; padding: 6px 14px; border-radius: 999px; margin-bottom: 14px; font-size: .88rem; }
    .mode-card { padding: 26px 22px; text-align: center; }
    .mode-card .ico { font-size: 2.3rem; margin-bottom: 10px; }
    .featured { background: var(--cream-2); }
    .product-card .img { height: 165px; background-size: cover; background-position: center; background-color: #e4d4c0; }
    .product-card h3 { font-size: 1.12rem; margin: 0; }
    .hour-row { padding: 10px 0; border-bottom: 1px solid var(--border); }
    .loyalty-box { background: linear-gradient(135deg,#4b2e1e,#6f452a); color: #f8ece0; border: none; }
    .loyalty-box h2, .loyalty-box .eyebrow { color: #fff; }
    .loyalty-box .eyebrow { color: #f2c591; }
    .toast { position: fixed; bottom: 82px; left: 50%; transform: translateX(-50%); background: var(--espresso); color: #fff; padding: 12px 20px; border-radius: 999px; z-index: 1000; box-shadow: var(--shadow-lg); cursor: pointer; display: flex; gap: 12px; align-items: center; }
    .toast a { color: #f2c591; font-weight: 700; }
    @media (max-width: 640px) { .hero { min-height: 400px; } .inner { padding: 40px 0; } }
  `]
})
export class HomeComponent implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private route = inject(ActivatedRoute);
  config = APP_CONFIG;
  formatPrice = formatPrice;
  settings = signal<CafeSettings | null>(null);
  featured = signal<Product[]>([]);
  supplements = signal<Supplement[]>([]);
  chosen = signal<Product | null>(null);
  tableNumber = signal<number | null>(null);
  loading = signal(true);
  toast = signal('');
  defaultHero = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1600&q=85';

  get wa() { return whatsappUrl(); }
  get hours(): { day: string; hours: string }[] {
    try { return JSON.parse(this.settings()?.openingHours || '[]'); } catch { return []; }
  }

  ngOnInit() {
    this.seo.set('Accueil', 'Café & Salon de Thé à La Marsa : carte digitale, commande par QR Code, à emporter et livraison.', this.defaultHero);
    const t = Number(this.route.snapshot.queryParamMap.get('table'));
    if (t > 0) this.tableNumber.set(t);
    this.api.get<any>('/public/home').subscribe({
      next: d => {
        this.settings.set(d.settings);
        this.featured.set(d.featured || []);
        if (d.settings?.heroImage) this.seo.set('Accueil', 'Café & Salon de Thé : carte digitale, commande par QR Code, à emporter et livraison.', d.settings.heroImage);
      },
      error: () => {},
      complete: () => this.loading.set(false)
    });
    this.api.get<Supplement[]>('/public/supplements').subscribe(s => this.supplements.set(s));
  }

  openProduct(p: Product) { this.chosen.set(p); }
}
