import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { SeoService } from '../../../core/services/seo.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-page">
      <div class="card card-body box">
        <div class="mark">☕</div>
        <h1>Espace équipe</h1>
        <p class="muted text-center">Connectez-vous depuis la tablette du comptoir, un téléphone ou un ordinateur.</p>
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        <form (ngSubmit)="submit()">
          <div class="form-group"><label>Identifiant (e-mail ou téléphone)</label>
            <input type="text" [(ngModel)]="identifier" name="identifier" required autocomplete="username"></div>
          <div class="form-group"><label>Mot de passe</label>
            <input type="password" [(ngModel)]="password" name="password" required autocomplete="current-password"></div>
          <button class="btn btn-primary" style="width:100%" type="submit" [disabled]="busy()">
            {{ busy() ? 'Connexion…' : 'Se connecter' }}
          </button>
        </form>
        <div class="demo mt-3">
          <strong>Comptes de démonstration</strong>
          <div>Gérant : gerant@lejasmin.tn / Admin123!</div>
          <div>Serveur : serveur@lejasmin.tn / Serveur123!</div>
        </div>
        <p class="text-center mt-3"><a routerLink="/">← Retour au site public</a></p>
      </div>
    </div>
  `,
  styles: [`
    .login-page { min-height: calc(100vh - 140px); display: flex; align-items: center; justify-content: center; padding: 32px 16px; background: linear-gradient(135deg,var(--cream),var(--cream-2)); }
    .box { width: min(430px, 100%); padding: 32px 28px; }
    h1 { text-align: center; font-size: 1.9rem; }
    .mark { font-size: 2.6rem; text-align: center; }
    .demo { background: var(--cream); border-radius: 10px; padding: 12px 14px; font-size: .82rem; color: var(--ink-soft); line-height: 1.7; }
  `]
})
export class LoginComponent {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private seo = inject(SeoService);
  identifier = '';
  password = '';
  error = signal('');
  busy = signal(false);

  constructor() { this.seo.set('Connexion équipe', 'Espace d’administration du Jasmin, Café & Salon de Thé.'); }

  submit() {
    this.error.set('');
    this.busy.set(true);
    this.api.post<any>('/auth/login', { identifier: this.identifier, password: this.password }).subscribe({
      next: r => {
        if (!['GERANT', 'SERVEUR'].includes(r.role)) {
          this.error.set('Ce compte n\'a pas accès à l\'espace équipe.');
          this.busy.set(false);
          return;
        }
        this.auth.saveSession(r);
        this.router.navigate([r.role === 'GERANT' ? '/admin' : '/admin/commandes']);
      },
      error: e => { this.error.set(e.error?.error || 'Identifiant ou mot de passe incorrect'); this.busy.set(false); }
    });
  }
}
