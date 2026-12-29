import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { CafeTable } from '../../../core/models';

@Component({
  selector: 'app-admin-qr',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex-between wrap mb-3">
      <div><span class="eyebrow">Commande sur place</span><h1>QR Codes des tables</h1>
        <p class="muted small">Chaque client scanne le QR de sa table pour ouvrir la carte et commander sans attendre.</p></div>
      <button class="btn btn-primary" (click)="downloadAll()">⬇ Télécharger tous les QR (ZIP)</button>
    </div>

    <div class="grid-2 top">
      <div class="card card-body">
        <h3>Aperçu du QR</h3>
        @if (previewUrl()) {
          <div class="preview"><img [src]="previewUrl()!" alt="QR Code de la table"></div>
          <div class="text-center mt-2">
            <strong>Table {{ selected()?.label || selected()?.number }}</strong>
            <div><button class="btn btn-outline btn-sm mt-2" (click)="downloadOne(selected()!.number)">⬇ Télécharger ce PNG</button></div>
          </div>
        } @else {
          <div class="empty">Sélectionnez une table pour afficher son QR Code.</div>
        }
      </div>

      <div>
        @if (auth.isGerant()) {
          <div class="card card-body mb-3">
            <h3>Ajouter une table</h3>
            <div class="form-row">
              <div class="form-group"><label>Numéro</label><input type="number" [(ngModel)]="number" min="1"></div>
              <div class="form-group"><label>Places</label><input type="number" [(ngModel)]="seats" min="1"></div>
            </div>
            <div class="form-group"><label>Libellé (optionnel)</label><input type="text" [(ngModel)]="label" placeholder="Ex. : Terrasse 1"></div>
            @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
            <button class="btn btn-primary" (click)="addTable()">Ajouter la table</button>
          </div>
        }
        <div class="card card-body">
          <h3>Tables ({{ tables().length }})</h3>
          <div class="table-list">
            @for (t of tables(); track t.id) {
              <div class="table-row" [class.chosen]="selected()?.id === t.id">
                <button class="select-btn" (click)="select(t)">
                  <strong>Table {{ t.number }}</strong>
                  <small class="muted">{{ t.label || (t.seats + ' places') }}</small>
                </button>
                <button class="btn btn-ghost btn-sm" title="Télécharger le QR" (click)="downloadOne(t.number)">⬇</button>
                @if (auth.isGerant()) {
                  <button class="btn btn-danger btn-sm" title="Supprimer" (click)="remove(t)">✕</button>
                }
              </div>
            } @empty { <p class="muted">Aucune table configurée.</p> }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .top { align-items: start; }
    .preview { display: flex; justify-content: center; padding: 18px; background: #fff; border: 1px dashed var(--border); border-radius: 12px; }
    .preview img { width: min(280px, 70vw); height: auto; }
    .table-list { max-height: 340px; overflow-y: auto; }
    .table-row { display: flex; align-items: center; gap: 8px; padding: 8px 6px; border-bottom: 1px solid var(--border); }
    .table-row.chosen { background: var(--cream); border-radius: 8px; }
    .select-btn { flex: 1; text-align: left; border: 0; background: transparent; font: inherit; cursor: pointer; display: flex; flex-direction: column; }
    .select-btn small { font-size: .78rem; }
  `]
})
export class AdminQrComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  auth = inject(AuthService);
  tables = signal<CafeTable[]>([]);
  selected = signal<CafeTable | null>(null);
  previewUrl = signal<string | null>(null);
  error = signal('');
  number = 1;
  seats = 4;
  label = '';
  private objectUrl?: string;

  ngOnInit() { this.load(); }
  ngOnDestroy() { this.revoke(); }

  private revoke() {
    if (this.objectUrl) { URL.revokeObjectURL(this.objectUrl); this.objectUrl = undefined; }
    this.previewUrl.set(null);
  }

  load() {
    this.api.get<CafeTable[]>('/admin/tables').subscribe(list => {
      this.tables.set(list);
      const current = this.selected();
      const next = current ? list.find(t => t.id === current.id) : list[0];
      if (next) this.select(next);
      else this.revoke();
    });
  }

  select(t: CafeTable) {
    this.selected.set(t);
    this.revoke();
    this.api.getBlob(`/admin/tables/${t.number}/qr`).subscribe({
      next: blob => {
        this.objectUrl = URL.createObjectURL(blob);
        this.previewUrl.set(this.objectUrl);
      },
      error: () => this.error.set('Impossible de générer le QR Code de cette table.')
    });
  }

  downloadOne(number: number) {
    this.api.download(`/admin/tables/${number}/qr`, `QR-Table-${number}.png`);
  }

  downloadAll() {
    this.api.download('/admin/tables/qr/all', 'QR-Codes-Tables.zip');
  }

  addTable() {
    this.error.set('');
    if (!this.number || this.number < 1) { this.error.set('Numéro invalide.'); return; }
    this.api.post<CafeTable>('/admin/tables', {
      number: this.number, seats: this.seats || 4, label: this.label || null, active: true
    }).subscribe({
      next: t => {
        this.number = (this.tables().reduce((m, x) => Math.max(m, x.number), 0) || 0) + 1;
        this.label = '';
        this.load();
      },
      error: e => this.error.set(e.error?.error || "Impossible d'ajouter la table (numéro déjà utilisé ?)")
    });
  }

  remove(t: CafeTable) {
    if (!confirm(`Supprimer la table ${t.number} ?`)) return;
    this.api.delete(`/admin/tables/${t.id}`).subscribe(() => this.load());
  }
}
