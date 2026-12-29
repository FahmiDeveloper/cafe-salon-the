import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { Order } from '../../../core/models';
import { formatPrice } from '../../../core/config';

const NEXT: Record<string, { status: string; label: string }[]> = {
  NOUVELLE: [{ status: 'EN_PREPARATION', label: '▶ En préparation' }, { status: 'PRETE', label: '✓ Prête' }, { status: 'ANNULEE', label: '✕ Annuler' }],
  EN_PREPARATION: [{ status: 'PRETE', label: '✓ Prête' }, { status: 'ANNULEE', label: '✕ Annuler' }],
  PRETE: [{ status: 'LIVREE_PAYEE', label: '✓ Livrée / Payée' }, { status: 'ANNULEE', label: '✕ Annuler' }],
  LIVREE_PAYEE: [], ANNULEE: []
};

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex-between wrap mb-3">
      <div><span class="eyebrow">Comptoir / Bar</span><h1>File des commandes</h1>
        <p class="muted small">Mise à jour automatique toutes les 5 secondes · alerte sonore et visuelle sur les nouvelles commandes.</p>
      </div>
      <div class="flex wrap">
        <button class="btn btn-sm" [class.btn-success]="soundOn()" [class.btn-ghost]="!soundOn()" (click)="enableSound()">
          {{ soundOn() ? '🔔 Alerte sonore activée' : '🔕 Activer le son' }}
        </button>
        <button class="btn btn-primary btn-sm" (click)="load()">↻ Actualiser</button>
      </div>
    </div>

    <div class="tabs">
      @for (f of filters; track f.value) {
        <button class="tab" [class.active]="filter === f.value" (click)="filter = f.value">{{ f.label }}</button>
      }
    </div>

    @if (newAlert()) {
      <div class="alert alert-success flex-between">
        <span>🔔 <strong>Nouvelle commande reçue : {{ newAlert() }}</strong></span>
        <button class="btn btn-ghost btn-sm" (click)="newAlert.set('')">OK</button>
      </div>
    }

    @if (loading()) { <div class="empty"><span class="spinner"></span></div> }
    @else {
      <div class="orders">
        @for (o of filtered(); track o.id) {
          <div class="card card-body order" [class.fresh]="o.status === 'NOUVELLE'">
            <div class="flex-between wrap">
              <div>
                <span class="badge" [class.badge-danger]="o.status === 'NOUVELLE'" [class.badge-caramel]="o.status === 'EN_PREPARATION'" [class.badge-success]="o.status === 'PRETE'">
                  {{ statusLabel(o.status) }}
                </span>
                <strong class="num">#{{ o.orderNumber }}</strong>
                <span class="muted small">· {{ time(o.createdAt) }}</span>
              </div>
              <span class="mode-chip">{{ modeLabel(o.mode) }}</span>
            </div>

            <div class="where">
              @if (o.mode === 'SUR_PLACE') { <strong>📍 {{ o.table?.label || 'Table ' + o.table?.number }}</strong> }
              @if (o.mode === 'A_EMPORTER') { <strong>🥡 Retrait à {{ o.pickupTime }} · {{ o.customerName }}</strong> }
              @if (o.mode === 'LIVRAISON') { <strong>🛵 {{ o.customerName }} · {{ o.deliveryZone?.name }} · {{ o.deliveryAddress }}</strong> }
              @if (o.customerPhone) { <span class="muted small"> · {{ o.customerPhone }}</span> }
            </div>

            <div class="items">
              @for (i of o.items; track i.id) {
                <div class="item">
                  <strong>{{ i.quantity }} × {{ i.productName }}</strong>
                  <span class="price">{{ formatPrice(i.lineTotal) }}</span>
                  @if (optionsText(i.optionsJson) || supplementsText(i.supplementsJson) || i.notes) {
                    <div class="opts">{{ optionsText(i.optionsJson) }}{{ supplementsText(i.supplementsJson) }}{{ i.notes ? ' · ' + i.notes : '' }}</div>
                  }
                </div>
              }
            </div>

            <div class="flex-between wrap mt-2">
              <div class="small muted">Règlement : {{ paymentLabel(o.paymentMethod) }} · <strong class="price">{{ formatPrice(o.total) }}</strong>
                @if (o.notes) { <div>Note : {{ o.notes }}</div> }
              </div>
              <div class="flex wrap">
                @for (a of nextActions(o.status); track a.status) {
                  <button class="btn btn-sm" [class.btn-danger]="a.status === 'ANNULEE'" [class.btn-success]="a.status === 'PRETE' || a.status === 'LIVREE_PAYEE'" [class.btn-primary]="a.status === 'EN_PREPARATION'"
                          [disabled]="busyId() === o.id" (click)="setStatus(o.id, a.status)">
                    {{ a.label }}
                  </button>
                }
              </div>
            </div>
          </div>
        } @empty { <div class="card card-body empty">Aucune commande dans cette catégorie.</div> }
      </div>
    }
  `,
  styles: [`
    .tabs { display: flex; gap: 8px; overflow-x: auto; margin-bottom: 18px; }
    .tab { border: 1px solid var(--border); background: #fff; border-radius: 999px; padding: 8px 15px; font: inherit; font-size: .85rem; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .tab.active { background: var(--espresso); color: #fff; border-color: var(--espresso); }
    .orders { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
    .order.fresh { border: 2px solid var(--success); box-shadow: 0 0 0 3px var(--success-pale); }
    .num { margin-left: 8px; font-size: .9rem; }
    .mode-chip { font-size: .76rem; font-weight: 700; background: var(--cream-2); padding: 3px 10px; border-radius: 999px; }
    .where { margin: 12px 0; padding: 9px 12px; background: var(--cream); border-radius: 9px; font-size: .92rem; }
    .item { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px; padding: 7px 0; border-bottom: 1px dashed var(--border); font-size: .92rem; }
    .opts { width: 100%; color: var(--caramel); font-size: .82rem; font-weight: 600; }
  `]
})
export class AdminOrdersComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  formatPrice = formatPrice;
  orders = signal<Order[]>([]);
  loading = signal(true);
  busyId = signal<number | null>(null);
  newAlert = signal('');
  soundOn = signal(false);
  filter = 'ACTIVE';
  private knownIds = new Set<number>();
  private firstLoad = true;
  private timer?: any;
  private audioCtx?: AudioContext;

  filters = [
    { label: 'En cours', value: 'ACTIVE' },
    { label: 'Nouvelles', value: 'NOUVELLE' },
    { label: 'En préparation', value: 'EN_PREPARATION' },
    { label: 'Prêtes', value: 'PRETE' },
    { label: 'Terminées / Annulées', value: 'DONE' }
  ];

  ngOnInit() {
    this.load();
    this.timer = setInterval(() => this.load(), 5000);
  }
  ngOnDestroy() { clearInterval(this.timer); }

  enableSound() {
    try {
      this.audioCtx = this.audioCtx || new AudioContext();
      this.audioCtx.resume();
      this.soundOn.set(true);
      this.beep();
    } catch { this.soundOn.set(false); }
  }

  private beep() {
    if (!this.soundOn() || !this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.35);
    osc.connect(gain); gain.connect(this.audioCtx.destination);
    osc.start(); osc.stop(this.audioCtx.currentTime + 0.36);
  }

  load() {
    this.api.get<Order[]>('/admin/orders').subscribe({
      next: list => {
        if (!this.firstLoad) {
          const fresh = list.filter(o => o.status === 'NOUVELLE' && !this.knownIds.has(o.id));
          if (fresh.length) {
            this.newAlert.set(fresh.map(o => o.orderNumber).join(', '));
            this.beep();
          }
        }
        this.knownIds = new Set(list.map(o => o.id));
        this.firstLoad = false;
        this.orders.set(list);
      },
      complete: () => this.loading.set(false)
    });
  }

  filtered(): Order[] {
    const f = this.filter;
    return this.orders().filter(o =>
      f === 'ACTIVE' ? ['NOUVELLE','EN_PREPARATION','PRETE'].includes(o.status) :
      f === 'DONE' ? ['LIVREE_PAYEE','ANNULEE'].includes(o.status) : o.status === f);
  }

  nextActions(status: string) { return NEXT[status] || []; }

  setStatus(id: number, status: string) {
    this.busyId.set(id);
    this.api.patch<Order>(`/admin/orders/${id}/status`, { status }).subscribe({
      next: () => { this.busyId.set(null); this.load(); },
      error: e => { alert(e.error?.error || 'Erreur'); this.busyId.set(null); }
    });
  }

  private parse(json: string | undefined): any[] { try { return JSON.parse(json || '[]'); } catch { return []; } }
  optionsText(json: string | undefined): string {
    return this.parse(json).map(o => `${o.group || ''} ${o.value || ''}`.trim()).filter(Boolean).join(', ');
  }
  supplementsText(json: string | undefined): string {
    const s = this.parse(json).map(x => x.name).filter(Boolean).join(', ');
    return s ? ` + ${s}` : '';
  }
  statusLabel(s: string): string {
    return ({ NOUVELLE: 'Nouvelle', EN_PREPARATION: 'En préparation', PRETE: 'Prête',
      LIVREE_PAYEE: 'Livrée / Payée', ANNULEE: 'Annulée' } as any)[s] || s;
  }
  modeLabel(m: string): string {
    return ({ SUR_PLACE: 'Sur place', A_EMPORTER: 'À emporter', LIVRAISON: 'Livraison' } as any)[m] || m;
  }
  paymentLabel(m: string): string {
    return ({ CAISSE: 'À la caisse', LIVRAISON: 'À la livraison', EN_LIGNE: 'En ligne' } as any)[m] || m;
  }
  time(iso: string): string { return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }
}
