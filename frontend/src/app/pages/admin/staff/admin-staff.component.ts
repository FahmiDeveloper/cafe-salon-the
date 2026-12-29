import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

interface StaffMember {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  active: boolean;
  createdAt: string;
}

@Component({
  selector: 'app-admin-staff',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex-between wrap mb-3">
      <div><span class="eyebrow">Équipe</span><h1>Comptes employés</h1>
        <p class="muted small">Créez les accès Serveur / Barista pour la tablette et le comptoir (rôle Gérant requis).</p></div>
    </div>

    <div class="grid-2">
      <div class="card card-body">
        <h3>Nouveau compte serveur / barista</h3>
        <div class="form-row">
          <div class="form-group"><label>Prénom</label><input type="text" [(ngModel)]="form.firstName"></div>
          <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="form.lastName"></div>
        </div>
        <div class="form-group"><label>E-mail (identifiant)</label><input type="email" [(ngModel)]="form.email" placeholder="prenom@lejasmin.tn"></div>
        <div class="form-group"><label>Téléphone</label><input type="tel" [(ngModel)]="form.phone"></div>
        <div class="form-group"><label>Mot de passe</label><input type="password" [(ngModel)]="form.password" placeholder="8 caractères minimum"></div>
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        @if (success()) { <div class="alert alert-success">{{ success() }}</div> }
        <button class="btn btn-primary" (click)="create()">Créer le compte</button>
      </div>

      <div class="card card-body">
        <h3>Comptes actifs ({{ staff().length }})</h3>
        @for (u of staff(); track u.id) {
          <div class="flex-between row" [class.off]="!u.active">
            <div>
              <strong>{{ u.firstName }} {{ u.lastName }}</strong>
              <div class="small muted">{{ u.email }} @if (u.phone) { · {{ u.phone }} }</div>
            </div>
            @if (u.active) {
              <button class="btn btn-danger btn-sm" (click)="disable(u)">Désactiver</button>
            } @else {
              <span class="badge badge-danger">Désactivé</span>
            }
          </div>
        } @empty { <p class="muted">Aucun compte employé créé pour le moment.</p> }
      </div>
    </div>
  `,
  styles: [`
    .row { padding: 12px 0; border-bottom: 1px solid var(--border); gap: 10px; }
    .row.off { opacity: .55; }
  `]
})
export class AdminStaffComponent implements OnInit {
  private api = inject(ApiService);
  staff = signal<StaffMember[]>([]);
  error = signal('');
  success = signal('');
  form = { firstName: '', lastName: '', email: '', phone: '', password: '' };

  ngOnInit() { this.load(); }

  load() {
    this.api.get<StaffMember[]>('/admin/staff').subscribe(s => this.staff.set(s));
  }

  create() {
    this.error.set(''); this.success.set('');
    if (!this.form.firstName || !this.form.lastName || !this.form.email || this.form.password.length < 8) {
      this.error.set('Prénom, nom, e-mail et mot de passe (8 caractères min.) sont obligatoires.');
      return;
    }
    this.api.post<any>('/admin/staff', { ...this.form }).subscribe({
      next: r => {
        this.success.set(`Compte créé pour ${r.firstName} ${r.lastName} (${r.email}).`);
        this.form = { firstName: '', lastName: '', email: '', phone: '', password: '' };
        this.load();
      },
      error: e => this.error.set(e.error?.error || 'Impossible de créer le compte (e-mail déjà utilisé ?)')
    });
  }

  disable(u: StaffMember) {
    if (!confirm(`Désactiver le compte de ${u.firstName} ${u.lastName} ?`)) return;
    this.api.delete(`/admin/staff/${u.id}`).subscribe(() => this.load());
  }
}
