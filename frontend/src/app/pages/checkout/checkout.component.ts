import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { CartService } from '../../core/services/cart.service';
import { CafeSettings, CafeTable, DeliveryZone, LoyaltyProfile, Order, Supplement } from '../../core/models';
import { formatPrice } from '../../core/config';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="banner">
      <div class="container">
        <span class="eyebrow">Commande</span>
        <h1>Finaliser votre commande</h1>
        <p class="lead muted">Choisissez le mode de commande et le règlement. Confirmation immédiate vers le comptoir.</p>
      </div>
    </section>

    <section class="section container">
      @if (confirmed()) {
        <div class="card card-body confirm">
          <div class="check">✓</div>
          <h2>Commande confirmée !</h2>
          <p>Numéro <strong>{{ confirmed()!.orderNumber }}</strong> · Total <strong>{{ formatPrice(confirmed()!.total) }}</strong></p>
          <p class="muted">Votre commande a été transmise au comptoir. Statut actuel : <span class="badge badge-caramel">{{ statusLabel(confirmed()!.status) }}</span></p>
          @if (confirmed()!.loyaltyPointsEarned > 0) {
            <p class="alert alert-success">+{{ confirmed()!.loyaltyPointsEarned }} point(s) fidélité crédité(s) !</p>
          }
          <div class="flex" style="justify-content:center">
            <a class="btn btn-primary" routerLink="/carte">Retour à la carte</a>
            <a class="btn btn-ghost" routerLink="/">Accueil</a>
          </div>
        </div>
      } @else if (cart.count() === 0) {
        <div class="card card-body empty">
          <h2>Votre panier est vide</h2>
          <p class="muted">Ajoutez d'abord quelques produits depuis la carte.</p>
          <a class="btn btn-primary" routerLink="/carte">Voir la carte</a>
        </div>
      } @else {
        <div class="checkout-grid">
          <div>
            <!-- 1. Mode -->
            <div class="card card-body mb-3">
              <h3>1. Mode de commande</h3>
              <div class="modes">
                <button type="button" class="mode" [class.active]="mode === 'SUR_PLACE'" (click)="setMode('SUR_PLACE')">
                  <span>📱</span><strong>À table (QR Code)</strong><small>Servi à votre table</small>
                </button>
                <button type="button" class="mode" [class.active]="mode === 'A_EMPORTER'" (click)="setMode('A_EMPORTER')">
                  <span>🥡</span><strong>À emporter</strong><small>Click &amp; Collect</small>
                </button>
                <button type="button" class="mode" [class.active]="mode === 'LIVRAISON'" (click)="setMode('LIVRAISON')" [disabled]="settings()?.deliveryEnabled === false">
                  <span>🛵</span><strong>Livraison locale</strong><small>Frais selon zone</small>
                </button>
              </div>

              @if (mode === 'SUR_PLACE') {
                <div class="form-group mt-3">
                  <label>Numéro de table</label>
                  <select [(ngModel)]="tableNumber">
                    @for (t of tables(); track t.id) { <option [ngValue]="t.number">Table {{ t.number }} — {{ t.label }}</option> }
                  </select>
                  <small class="muted">Détecté automatiquement lors du scan du QR Code de votre table.</small>
                </div>
              }
              @if (mode === 'A_EMPORTER') {
                <div class="form-row">
                  <div class="form-group"><label>Heure de retrait souhaitée</label>
                    <select [(ngModel)]="pickupTime">
                      @for (slot of slots; track slot) { <option [value]="slot">{{ slot }}</option> }
                    </select>
                  </div>
                  <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="customerName" placeholder="Votre nom"></div>
                </div>
                <div class="form-group"><label>Téléphone</label><input type="tel" [(ngModel)]="customerPhone" placeholder="+216 ..."></div>
              }
              @if (mode === 'LIVRAISON') {
                <div class="form-row">
                  <div class="form-group"><label>Zone de livraison</label>
                    <select [(ngModel)]="deliveryZoneId" (ngModelChange)="recalc()">
                      @for (z of zones(); track z.id) {
                        <option [ngValue]="z.id">{{ z.name }} — {{ formatPrice(z.fee) }} (≈{{ z.estimatedMinutes }} min)</option>
                      }
                    </select>
                  </div>
                  <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="customerName" placeholder="Votre nom"></div>
                </div>
                <div class="form-group"><label>Téléphone</label><input type="tel" [(ngModel)]="customerPhone" placeholder="+216 ..."></div>
                <div class="form-group"><label>Adresse complète</label><textarea [(ngModel)]="deliveryAddress" placeholder="Rue, numéro, quartier, repère…"></textarea></div>
              }
            </div>

            <!-- 2. Fidélité -->
            @if (settings()?.loyaltyEnabled) {
              <div class="card card-body mb-3">
                <h3>2. Programme fidélité <span class="badge badge-caramel">9 cafés = 10<sup>e</sup> offert</span></h3>
                <div class="form-group">
                  <label>Téléphone ou e-mail (facultatif)</label>
                  <div class="flex">
                    <input type="text" [(ngModel)]="loyaltyIdentifier" placeholder="+216 55 123 456 ou client@...">
                    <button class="btn btn-ghost btn-sm" type="button" (click)="lookup()">Vérifier</button>
                  </div>
                </div>
                @if (profile()) {
                  <div class="alert alert-success">
                    Bonjour {{ profile()!.firstName }} ! Vous avez <strong>{{ profile()!.loyaltyPoints }} point(s)</strong>
                    sur {{ profile()!.threshold }}.
                  </div>
                  @if (profile()!.loyaltyPoints >= profile()!.threshold) {
                    <label class="check"><input type="checkbox" [(ngModel)]="useLoyaltyReward">
                      Utiliser ma récompense : 1 boisson offerte (-{{ profile()!.threshold }} points)
                    </label>
                  }
                }
              </div>
            }

            <!-- 3. Règlement -->
            <div class="card card-body">
              <h3>3. Mode de règlement</h3>
              <div class="pays">
                <label class="pay"><input type="radio" name="pay" value="CAISSE" [(ngModel)]="paymentMethod"> À la caisse <small>Espèces ou TPE</small></label>
                @if (mode === 'LIVRAISON') {
                  <label class="pay"><input type="radio" name="pay" value="LIVRAISON" [(ngModel)]="paymentMethod"> À la livraison <small>Espèces ou TPE</small></label>
                }
                <label class="pay" [class.disabled]="!settings()?.onlinePaymentEnabled">
                  <input type="radio" name="pay" value="EN_LIGNE" [(ngModel)]="paymentMethod" [disabled]="!settings()?.onlinePaymentEnabled">
                  Paiement en ligne sécurisé <small>{{ settings()?.onlinePaymentEnabled ? 'Carte bancaire' : 'Bientôt disponible' }}</small>
                </label>
              </div>
              <div class="form-group mt-3"><label>Note pour le café (facultatif)</label>
                <input type="text" [(ngModel)]="notes" placeholder="Ex. : sans glaçons, sonner à l'entrée…">
              </div>
            </div>
          </div>

          <!-- Récapitulatif -->
          <aside class="card card-body summary">
            <h3>Votre commande</h3>
            @for (l of cart.lines(); track l.key) {
              <div class="line">
                <div><strong>{{ l.quantity }} × {{ l.productName }}</strong>
                  <div class="small muted">{{ summaryOptions(l.options, l.supplementIds) }}</div>
                </div>
                <span class="price">{{ formatPrice(l.unitPrice * l.quantity) }}</span>
              </div>
            }
            <hr>
            <div class="flex-between"><span>Sous-total</span><span>{{ formatPrice(cart.total()) }}</span></div>
            @if (deliveryFee() > 0) {
              <div class="flex-between"><span>Frais de livraison</span><span>{{ formatPrice(deliveryFee()) }}</span></div>
            }
            @if (useLoyaltyReward && profile() && profile()!.loyaltyPoints >= profile()!.threshold) {
              <div class="flex-between" style="color:var(--success)"><span>Boisson offerte (fidélité)</span><span>− {{ formatPrice(rewardDiscount()) }}</span></div>
            }
            <div class="flex-between total"><strong>Total à régler</strong><strong class="price">{{ formatPrice(grandTotal()) }}</strong></div>
            @if (error()) { <div class="alert alert-error mt-3">{{ error() }}</div> }
            <button class="btn btn-caramel mt-3" style="width:100%" [disabled]="sending()" (click)="submit()">
              {{ sending() ? 'Envoi en cours…' : 'Valider la commande →' }}
            </button>
            <p class="small muted text-center mt-2">Aucun paiement en ligne n'est débité pour l'instant.</p>
          </aside>
        </div>
      }
    </section>
  `,
  styles: [`
    .banner { padding: 36px 0 22px; background: var(--cream-2); border-bottom: 1px solid var(--border); }
    .checkout-grid { display: grid; grid-template-columns: 1.55fr 1fr; gap: 24px; align-items: start; }
    .modes, .pays { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .mode { display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center; border: 1px solid var(--border); background: var(--cream); border-radius: 12px; padding: 14px 8px; cursor: pointer; font: inherit; color: var(--ink); }
    .mode span { font-size: 1.5rem; } .mode strong { font-size: .88rem; } .mode small { font-size: .74rem; color: var(--ink-soft); }
    .mode.active { border-color: var(--espresso); background: var(--caramel-pale); box-shadow: 0 0 0 2px rgba(184,121,63,.2); }
    .mode:disabled { opacity: .45; cursor: not-allowed; }
    .pay { display: flex; flex-direction: column; gap: 4px; border: 1px solid var(--border); border-radius: 10px; padding: 12px; font-size: .9rem; font-weight: 600; cursor: pointer; }
    .pay small { color: var(--ink-soft); font-weight: 400; }
    .pay.disabled { opacity: .5; }
    .summary { position: sticky; top: 84px; }
    .line { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px dashed var(--border); font-size: .9rem; }
    hr { border: none; border-top: 1px solid var(--border); margin: 14px 0; }
    .total { font-size: 1.1rem; margin-top: 12px; padding-top: 12px; border-top: 2px solid var(--border); }
    .confirm { max-width: 560px; margin: 0 auto; text-align: center; padding: 40px 24px; }
    .check { width: 64px; height: 64px; border-radius: 50%; background: var(--success-pale); color: var(--success); font-size: 2rem; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
    .check input { accent-color: var(--espresso); }
    @media (max-width: 900px) { .checkout-grid { grid-template-columns: 1fr; } .summary { position: static; } }
    @media (max-width: 560px) { .modes, .pays { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutComponent implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  private route = inject(ActivatedRoute);
  cart = inject(CartService);
  formatPrice = formatPrice;

  settings = signal<CafeSettings | null>(null);
  tables = signal<CafeTable[]>([]);
  zones = signal<DeliveryZone[]>([]);
  supplements = signal<Supplement[]>([]);
  profile = signal<LoyaltyProfile | null>(null);
  confirmed = signal<Order | null>(null);
  error = signal('');
  sending = signal(false);

  mode: 'SUR_PLACE' | 'A_EMPORTER' | 'LIVRAISON' = 'SUR_PLACE';
  tableNumber: number | null = null;
  pickupTime = '';
  customerName = '';
  customerPhone = '';
  customerEmail = '';
  deliveryZoneId: number | null = null;
  deliveryAddress = '';
  loyaltyIdentifier = '';
  useLoyaltyReward = false;
  paymentMethod: 'CAISSE' | 'LIVRAISON' | 'EN_LIGNE' = 'CAISSE';
  notes = '';
  slots: string[] = [];

  ngOnInit() {
    this.seo.set('Commander', 'Commandez au Jasmin : à table par QR Code, à emporter (Click & Collect) ou en livraison locale.');
    const q = this.route.snapshot.queryParamMap;
    const m = q.get('mode');
    if (m === 'A_EMPORTER' || m === 'LIVRAISON' || m === 'SUR_PLACE') this.mode = m;
    const t = Number(q.get('table'));
    if (t > 0) this.tableNumber = t;
    this.loyaltyIdentifier = localStorage.getItem('cafe_loyalty_id') || '';
    this.generateSlots();

    this.api.get<CafeSettings>('/public/settings').subscribe(s => {
      this.settings.set(s);
      if (this.mode === 'SUR_PLACE' && !this.tableNumber) {
        this.api.get<CafeTable[]>('/public/tables').subscribe(ts => {
          this.tables.set(ts);
          if (ts.length && !this.tableNumber) this.tableNumber = ts[0].number;
        });
      }
    });
    this.api.get<CafeTable[]>('/public/tables').subscribe(t => this.tables.set(t));
    this.api.get<DeliveryZone[]>('/public/delivery-zones').subscribe(z => {
      this.zones.set(z);
      if (z.length && !this.deliveryZoneId) this.deliveryZoneId = z[0].id;
    });
    this.api.get<Supplement[]>('/public/supplements').subscribe(s => this.supplements.set(s));
  }

  private generateSlots() {
    const now = new Date();
    this.slots = [];
    for (let i = 1; i <= 10; i++) {
      const d = new Date(now.getTime() + (15 * i) * 60000);
      this.slots.push(`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`);
    }
    this.pickupTime = this.slots[1] || this.slots[0];
  }

  setMode(m: 'SUR_PLACE' | 'A_EMPORTER' | 'LIVRAISON') {
    this.mode = m;
    this.paymentMethod = m === 'LIVRAISON' ? 'LIVRAISON' : 'CAISSE';
    this.error.set('');
  }

  deliveryFee(): number {
    if (this.mode !== 'LIVRAISON' || !this.deliveryZoneId) return 0;
    return Number(this.zones().find(z => z.id === this.deliveryZoneId)?.fee || 0);
  }

  cheapestEligible(): number {
    const prices = this.cart.lines().filter(l => l.rewardable !== false).map(l => l.unitPrice);
    return prices.length ? Math.min(...prices) : 0;
  }

  rewardDiscount(): number {
    const p = this.profile();
    return this.useLoyaltyReward && p && p.loyaltyPoints >= p.threshold ? this.cheapestEligible() : 0;
  }

  grandTotal(): number {
    return Math.max(0, Math.round((this.cart.total() + this.deliveryFee() - this.rewardDiscount()) * 100) / 100);
  }

  recalc() {}

  lookup() {
    this.api.post<LoyaltyProfile>('/public/loyalty/lookup', { identifier: this.loyaltyIdentifier }).subscribe({
      next: p => { this.profile.set(p); localStorage.setItem('cafe_loyalty_id', this.loyaltyIdentifier); this.error.set(''); },
      error: () => { this.profile.set(null); this.error.set('Aucun compte fidélité trouvé pour cet identifiant.'); }
    });
  }

  submit() {
    this.error.set('');
    if (this.mode === 'SUR_PLACE' && !this.tableNumber) { this.error.set('Sélectionnez votre numéro de table.'); return; }
    if (this.mode !== 'SUR_PLACE' && (!this.customerName.trim() || !this.customerPhone.trim())) {
      this.error.set('Veuillez saisir votre nom et votre téléphone.'); return;
    }
    if (this.mode === 'LIVRAISON' && !this.deliveryAddress.trim()) { this.error.set('Veuillez saisir votre adresse de livraison.'); return; }
    this.sending.set(true);
    const payload = {
      mode: this.mode,
      paymentMethod: this.paymentMethod,
      tableNumber: this.mode === 'SUR_PLACE' ? this.tableNumber : null,
      pickupTime: this.mode === 'A_EMPORTER' ? this.pickupTime : null,
      customerName: this.customerName || null,
      customerPhone: this.customerPhone || null,
      customerEmail: this.customerEmail || null,
      deliveryZoneId: this.mode === 'LIVRAISON' ? this.deliveryZoneId : null,
      deliveryAddress: this.mode === 'LIVRAISON' ? this.deliveryAddress : null,
      loyaltyIdentifier: this.loyaltyIdentifier || null,
      useLoyaltyReward: this.useLoyaltyReward,
      notes: this.notes || null,
      items: this.cart.lines().map(l => ({
        productId: l.productId, quantity: l.quantity, options: l.options,
        supplementIds: l.supplementIds, notes: l.notes
      }))
    };
    this.api.post<Order>('/public/orders', payload).subscribe({
      next: o => { this.confirmed.set(o); this.cart.clear(); this.sending.set(false); },
      error: e => { this.error.set(e.error?.error || 'Impossible de valider la commande.'); this.sending.set(false); }
    });
  }

  summaryOptions(options: Record<string, string>, suppIds: number[]): string {
    const sups = suppIds.map(id => this.supplements().find(s => s.id === id)?.name).filter(Boolean);
    return [...Object.values(options || {}).filter(Boolean), ...(sups as string[])].join(' · ') || 'Standard';
  }

  statusLabel(s: string): string {
    return ({ NOUVELLE: 'Nouvelle', EN_PREPARATION: 'En préparation', PRETE: 'Prête',
      LIVREE_PAYEE: 'Livrée / Payée', ANNULEE: 'Annulée' } as any)[s] || s;
  }
}
