import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { APP_CONFIG } from '../../../core/config';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="nav-wrap">
      <div class="container nav">
        <a class="brand" routerLink="/">
          <span class="brand-mark">☕</span>
          <span class="brand-text"><strong>Le Jasmin</strong><small>Café &amp; Salon de Thé</small></span>
        </a>
        <nav class="links" [class.open]="menu()">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Accueil</a>
          <a routerLink="/carte" routerLinkActive="active">La carte</a>
          <a routerLink="/fidelite" routerLinkActive="active">Fidélité</a>
          <a routerLink="/a-propos" routerLinkActive="active">À propos</a>
          <a routerLink="/contact" routerLinkActive="active">Contact</a>
          @if (auth.isStaff()) {
            <a routerLink="/admin" class="admin-link">Espace équipe</a>
          } @else {
            <a routerLink="/admin/connexion" class="admin-link">Connexion équipe</a>
          }
        </nav>
        <div class="actions">
          <a class="cart-btn" routerLink="/commander" aria-label="Voir le panier">
            🛒 <span class="count">{{ cart.count() }}</span>
          </a>
          <button class="burger" (click)="menu.set(!menu())" aria-label="Menu">☰</button>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .nav-wrap { position: sticky; top: 0; z-index: 900; background: rgba(251,247,241,.96); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); }
    .nav { display: flex; align-items: center; justify-content: space-between; min-height: 68px; gap: 14px; }
    .brand { display: flex; align-items: center; gap: 10px; color: var(--espresso-dark); }
    .brand-mark { font-size: 1.6rem; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.1; }
    .brand-text strong { font-family: 'Playfair Display', Georgia, serif; font-size: 1.32rem; }
    .brand-text small { font-size: .68rem; letter-spacing: .1em; text-transform: uppercase; color: var(--caramel); font-weight: 700; }
    .links { display: flex; align-items: center; gap: 22px; }
    .links a { font-weight: 600; font-size: .92rem; color: var(--ink); padding: 6px 0; border-bottom: 2px solid transparent; }
    .links a:hover, .links a.active { color: var(--espresso); border-bottom-color: var(--caramel); }
    .links .admin-link { color: var(--caramel); }
    .actions { display: flex; align-items: center; gap: 10px; }
    .cart-btn { display: inline-flex; align-items: center; gap: 6px; background: var(--espresso); color: #fff; border-radius: 999px; padding: 7px 13px; font-weight: 700; font-size: .9rem; }
    .cart-btn:hover { color: #fff; background: var(--espresso-dark); }
    .count { background: var(--caramel); border-radius: 999px; min-width: 21px; height: 21px; display: inline-flex; align-items: center; justify-content: center; font-size: .75rem; padding: 0 5px; }
    .burger { display: none; background: transparent; border: 1px solid var(--border); border-radius: 9px; padding: 7px 11px; font-size: 1.2rem; cursor: pointer; color: var(--ink); }
    @media (max-width: 860px) {
      .burger { display: inline-block; }
      .links { display: none; position: absolute; top: 68px; left: 0; right: 0; background: var(--cream); border-bottom: 1px solid var(--border); flex-direction: column; align-items: stretch; gap: 0; padding: 10px 20px 18px; box-shadow: var(--shadow); }
      .links.open { display: flex; }
      .links a { padding: 11px 4px; border-bottom: 1px solid var(--border); }
      .links a.active { border-bottom-color: var(--caramel); }
    }
  `]
})
export class NavbarComponent {
  cart = inject(CartService);
  auth = inject(AuthService);
  cafe = APP_CONFIG;
  menu = signal(false);
}
