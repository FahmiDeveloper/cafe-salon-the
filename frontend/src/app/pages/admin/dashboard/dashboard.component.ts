import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { formatPrice } from '../../../core/config';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="flex-between wrap mb-3">
      <div><span class="eyebrow">Pilotage</span><h1>Tableau de bord</h1></div>
      <button class="btn btn-ghost btn-sm" (click)="load()">↻ Actualiser</button>
    </div>
    @if (loading()) { <div class="empty"><span class="spinner"></span></div> }
    @else if (stats()) {
      <div class="grid-4">
        <div class="card card-body kpi"><span>CA du jour</span><strong>{{ formatPrice(stats()!['revenueToday']) }}</strong><small>{{ stats()!['ordersToday'] }} commande(s)</small></div>
        <div class="card card-body kpi"><span>CA de la semaine</span><strong>{{ formatPrice(stats()!['revenueWeek']) }}</strong><small>{{ stats()!['ordersWeek'] }} commande(s)</small></div>
        <div class="card card-body kpi"><span>CA du mois</span><strong>{{ formatPrice(stats()!['revenueMonth']) }}</strong><small>{{ stats()!['ordersMonth'] }} commande(s)</small></div>
        <div class="card card-body kpi"><span>Panier moyen</span><strong>{{ formatPrice(stats()!['averageBasket']) }}</strong><small>{{ stats()!['newOrders'] }} nouvelle(s) à traiter</small></div>
      </div>
      <div class="grid-2 mt-3">
        <div class="card card-body">
          <h3>Commandes du jour par mode</h3>
          @for (row of modeRows; track row[0]) {
            <div class="flex-between bar-row"><span>{{ row[0] }}</span>
              <div class="bar-track"><div class="bar" [style.width.%]="pct(row[1])"></div></div>
              <strong>{{ row[1] }}</strong>
            </div>
          }
        </div>
        <div class="card card-body">
          <h3>Top ventes (30 jours)</h3>
          @for (p of top(); track p['name']) {
            <div class="flex-between bar-row">
              <span>{{ p['name'] }}</span>
              <span class="muted">{{ p['quantity'] }}. vendus</span>
              <strong class="price">{{ formatPrice(p['revenue']) }}</strong>
            </div>
          } @empty { <p class="muted">Pas encore de ventes enregistrées.</p> }
        </div>
      </div>
      <div class="mt-3"><a class="btn btn-outline" routerLink="/admin/commandes">Voir les commandes →</a></div>
    }
  `,
  styles: [`
    .kpi { display: flex; flex-direction: column; gap: 4px; }
    .kpi span { font-size: .78rem; text-transform: uppercase; letter-spacing: .08em; color: var(--ink-soft); font-weight: 700; }
    .kpi strong { font-size: 1.7rem; font-family: 'Playfair Display', serif; color: var(--espresso-dark); }
    .kpi small { color: var(--caramel); font-weight: 600; }
    .bar-row { padding: 9px 0; border-bottom: 1px solid var(--border); gap: 12px; }
    .bar-track { flex: 1; height: 9px; background: var(--cream-2); border-radius: 999px; overflow: hidden; }
    .bar { height: 100%; background: var(--caramel); }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  formatPrice = formatPrice;
  stats = signal<any>(null);
  loading = signal(true);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.get<any>('/admin/dashboard').subscribe({
      next: d => this.stats.set(d), complete: () => this.loading.set(false)
    });
  }

  get modeRows(): [string, number][] {
    const m = this.stats()?.ordersByMode || {};
    return [
      ['Sur place (QR Code)', Number(m['SUR_PLACE'] || 0)],
      ['À emporter (Click & Collect)', Number(m['A_EMPORTER'] || 0)],
      ['Livraison locale', Number(m['LIVRAISON'] || 0)]
    ];
  }

  pct(v: number): number {
    const total = this.modeRows.reduce((s, r) => s + r[1], 0);
    return total ? Math.round(v / total * 100) : 0;
  }

  top(): any[] { return this.stats()?.topProducts || []; }
}
