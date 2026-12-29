import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { CartService } from '../../core/services/cart.service';
import { LoyaltyProfile, Product } from '../../core/models';
import { formatPrice } from '../../core/config';

@Component({
  selector: 'app-loyalty',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="banner">
      <div class="container">
        <span class="eyebrow">Fidélité</span>
        <h1>Vos points, vos favoris</h1>
        <p class="lead muted">9 cafés ou thés achetés = le 10<sup>e</sup> offert. Identifiez-vous par téléphone ou e-mail.</p>
      </div>
    </section>
    <section class="section container">
      <div class="card card-body lookup">
        <div class="form-group">
          <label>Votre téléphone ou adresse e-mail</label>
          <div class="flex">
            <input type="text" [(ngModel)]="identifier" (keyup.enter)="lookup()"
                   placeholder="+216 55 123 456 ou client@example.com">
            <button class="btn btn-primary" (click)="lookup()" [disabled]="busy()">Accéder à mon espace</button>
          </div>
        </div>
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        <p class="small muted mb-2">Pas encore de compte ? Créez-le en 10 secondes au comptoir ou ci-dessous.</p>
        @if (!profile()) {
          <details>
            <summary class="create-link">Créer mon compte fidélité</summary>
            <div class="form-row mt-3">
              <div class="form-group"><label>Prénom</label><input type="text" [(ngModel)]="firstName"></div>
              <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="lastName"></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>E-mail</label><input type="email" [(ngModel)]="email"></div>
              <div class="form-group"><label>Téléphone</label><input type="tel" [(ngModel)]="phone"></div>
            </div>
            <div class="form-group"><label>Mot de passe</label><input type="password" [(ngModel)]="password"></div>
            <button class="btn btn-caramel" (click)="register()">Créer mon compte</button>
          </details>
        }
      </div>

      @if (profile()) {
        <div class="card card-body points-card mt-3">
          <div class="flex-between wrap">
            <div>
              <span class="eyebrow">Bonjour {{ profile()!.firstName }} !</span>
              <h2>{{ profile()!.loyaltyPoints }} point(s) fidélité</h2>
              <p class="muted">Encore {{ remaining }} point(s) avant votre boisson offerte (10<sup>e</sup> offert).</p>
            </div>
            <div class="progress-wrap">
              <div class="progress"><div class="bar" [style.width.%]="percent"></div></div>
              <small class="muted">{{ profile()!.loyaltyPoints }} / {{ profile()!.threshold }}</small>
            </div>
          </div>
          @if (profile()!.loyaltyPoints >= profile()!.threshold) {
            <div class="alert alert-success mt-3">🎉 Vous avez une boisson offerte à utiliser lors de votre prochaine commande !</div>
          }
        </div>

        <div class="grid-2 mt-3">
          <div class="card card-body">
            <h3>Mes favoris</h3>
            @for (p of profile()!.favorites; track p.id) {
              <div class="flex-between fav-row">
                <span>{{ p.name }} <span class="price small">{{ formatPrice(p.price) }}</span></span>
                <button class="btn btn-primary btn-sm" (click)="add(p)">Ajouter</button>
              </div>
            } @empty { <p class="muted">Aucun favori pour l'instant. Cliquez sur ♡ sur la carte.</p> }
            <a class="btn btn-outline btn-sm mt-3" routerLink="/carte">Parcourir la carte</a>
          </div>
          <div class="card card-body">
            <h3>Historique des points</h3>
            @for (e of profile()!.history; track e.id) {
              <div class="flex-between fav-row">
                <span class="small">{{ e.description }}</span>
                <strong [class.plus]="e.pointsDelta > 0">{{ e.pointsDelta > 0 ? '+' : '' }}{{ e.pointsDelta }}</strong>
              </div>
            } @empty { <p class="muted">Aucun mouvement pour le moment.</p> }
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    .banner { padding: 38px 0 22px; background: var(--cream-2); border-bottom: 1px solid var(--border); }
    .lookup { max-width: 720px; }
    .create-link { cursor: pointer; color: var(--caramel); font-weight: 700; }
    .points-card { background: linear-gradient(135deg,#4b2e1e,#6f452a); color: #f8ece0; border: none; }
    .points-card h2, .points-card .eyebrow, .points-card .muted { color: #fff; }
    .points-card .eyebrow { color: #f2c591; }
    .progress-wrap { min-width: 220px; }
    .progress { height: 10px; background: rgba(255,255,255,.25); border-radius: 999px; overflow: hidden; }
    .bar { height: 100%; background: #f2c591; transition: width .3s; }
    .fav-row { padding: 10px 0; border-bottom: 1px solid var(--border); }
    .plus { color: var(--success); }
  `]
})
export class LoyaltyComponent implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private cart = inject(CartService);
  private route = inject(ActivatedRoute);
  formatPrice = formatPrice;

  identifier = localStorage.getItem('cafe_loyalty_id') || '';
  profile = signal<LoyaltyProfile | null>(null);
  error = signal('');
  busy = signal(false);
  firstName = ''; lastName = ''; email = ''; phone = ''; password = '';

  get remaining() { return Math.max(0, (this.profile()?.threshold || 9) - (this.profile()?.loyaltyPoints || 0)); }
  get percent() {
    const p = this.profile();
    return p ? Math.min(100, Math.round(p.loyaltyPoints / p.threshold * 100)) : 0;
  }

  ngOnInit() {
    this.seo.set('Fidélité', 'Programme fidélité du Jasmin : cumulez des points et retrouvez vos boissons et pâtisseries favorites.');
    if (this.identifier) this.lookup();
    const productId = Number(this.route.snapshot.queryParamMap.get('productId'));
    if (productId && this.identifier) {
      this.api.post('/public/favorites/toggle', { identifier: this.identifier, productId }).subscribe(() => this.lookup());
    }
  }

  lookup() {
    if (!this.identifier.trim()) { this.error.set('Saisissez votre téléphone ou e-mail.'); return; }
    this.busy.set(true);
    this.api.post<LoyaltyProfile>('/public/loyalty/lookup', { identifier: this.identifier }).subscribe({
      next: p => { this.profile.set(p); localStorage.setItem('cafe_loyalty_id', this.identifier); this.error.set(''); this.busy.set(false); },
      error: () => { this.error.set('Aucun compte trouvé. Vérifiez l\'identifiant ou créez votre compte.'); this.busy.set(false); }
    });
  }

  register() {
    this.api.post<any>('/auth/register', {
      firstName: this.firstName, lastName: this.lastName, email: this.email,
      phone: this.phone, password: this.password
    }).subscribe({
      next: r => { this.identifier = r.email; this.lookup(); },
      error: e => this.error.set(e.error?.error || 'Impossible de créer le compte.')
    });
  }

  add(p: Product) {
    this.cart.add({
      key: CartService.buildKey(p.id, {}, [], undefined),
      productId: p.id, productName: p.name, imageUrl: p.imageUrl,
      quantity: 1, unitPrice: p.price, options: {}, supplementIds: [],
      rewardable: ['cafes-chauds-glaces', 'thes-infusions'].includes(p.category?.slug)
    });
  }
}
