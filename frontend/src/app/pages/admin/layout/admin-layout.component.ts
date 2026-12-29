import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="shell">
      <aside class="side" [class.open]="open()">
        <div class="brand">☕ <div><strong>Le Jasmin</strong><small>Comptoir · Back-Office</small></div></div>
        <nav>
          @if (auth.isGerant()) {
            <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">📊 Tableau de bord</a>
          }
          <a routerLink="/admin/commandes" routerLinkActive="active">🔔 Commandes
            @if (newCount() > 0) { <span class="pill">{{ newCount() }}</span> }
          </a>
          <a routerLink="/admin/carte" routerLinkActive="active">📖 Gestion de la carte</a>
          <a routerLink="/admin/qr-codes" routerLinkActive="active">📱 QR Codes des tables</a>
          @if (auth.isGerant()) {
            <a routerLink="/admin/parametres" routerLinkActive="active">⚙️ Informations du café</a>
            <a routerLink="/admin/equipe" routerLinkActive="active">👥 Comptes employés</a>
          }
        </nav>
        <div class="side-foot">
          <div class="who">{{ auth.user?.firstName }} {{ auth.user?.lastName }}<small>{{ roleLabel }}</small></div>
          <a routerLink="/" class="site-link">↗ Voir le site public</a>
          <button class="btn btn-ghost btn-sm" (click)="logout()">Déconnexion</button>
        </div>
      </aside>
      <div class="content">
        <div class="topbar">
          <button class="burger" (click)="open.set(!open())" aria-label="Menu">☰</button>
          <strong>Espace d'administration</strong>
          <span class="badge">{{ roleLabel }}</span>
        </div>
        <div class="inner"><router-outlet></router-outlet></div>
      </div>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; }
    .side { width: 246px; background: var(--espresso-dark); color: #f3e7d8; display: flex; flex-direction: column; flex-shrink: 0; position: sticky; top: 0; height: 100vh; }
    .brand { display: flex; align-items: center; gap: 10px; padding: 20px 18px; font-size: 1.5rem; border-bottom: 1px solid rgba(255,255,255,.12); }
    .brand strong { display: block; font-family: 'Playfair Display', serif; font-size: 1.15rem; color: #fff; }
    .brand small { display: block; font-size: .66rem; letter-spacing: .1em; text-transform: uppercase; color: #d9b48a; }
    nav { display: flex; flex-direction: column; padding: 14px 10px; gap: 3px; flex: 1; overflow-y: auto; }
    nav a { padding: 11px 13px; border-radius: 9px; color: #e8d8c6; font-weight: 600; font-size: .9rem; display: flex; align-items: center; gap: 8px; }
    nav a:hover, nav a.active { background: rgba(255,255,255,.12); color: #fff; }
    .pill { margin-left: auto; background: #25D366; color: #fff; border-radius: 999px; padding: 1px 7px; font-size: .75rem; }
    .side-foot { padding: 16px; border-top: 1px solid rgba(255,255,255,.12); display: flex; flex-direction: column; gap: 8px; }
    .who { font-weight: 700; font-size: .9rem; }
    .who small { display: block; font-weight: 400; color: #d9b48a; }
    .site-link { color: #f2c591; font-size: .84rem; }
    .side-foot .btn { color: #fff; border-color: rgba(255,255,255,.25); }
    .content { flex: 1; min-width: 0; }
    .topbar { background: #fff; border-bottom: 1px solid var(--border); padding: 13px 24px; display: flex; align-items: center; gap: 12px; }
    .topbar .badge { margin-left: auto; }
    .burger { display: none; border: 1px solid var(--border); background: #fff; border-radius: 8px; padding: 6px 10px; cursor: pointer; }
    .inner { padding: 26px 28px 60px; }
    @media (max-width: 880px) {
      .side { position: fixed; left: -260px; z-index: 1000; transition: left .2s; }
      .side.open { left: 0; }
      .burger { display: inline-block; }
      .inner { padding: 18px 14px 50px; }
    }
  `]
})
export class AdminLayoutComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);
  open = signal(false);
  newCount = signal(0);
  private timer?: any;

  get roleLabel() { return this.auth.isGerant() ? 'Gérant' : 'Serveur / Barista'; }

  ngOnInit() {
    this.poll();
    this.timer = setInterval(() => this.poll(), 6000);
  }

  private poll() {
    this.api.get<any[]>('/admin/orders', { status: 'NOUVELLE' }).subscribe({
      next: o => this.newCount.set(o.length), error: () => {}
    });
  }

  logout() {
    clearInterval(this.timer);
    this.auth.logout();
    this.router.navigate(['/admin/connexion']);
  }
}
