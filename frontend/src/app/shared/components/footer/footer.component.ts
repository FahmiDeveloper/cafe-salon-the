import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { APP_CONFIG, whatsappUrl } from '../../../core/config';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer>
      <div class="container grid">
        <div>
          <h3>Le Jasmin</h3>
          <p class="muted">{{ config.tagline }}. Café de spécialité, salon de thé et pâtisseries maison à La Marsa.</p>
          <div class="socials">
            <a [href]="config.instagram" target="_blank" rel="noopener" aria-label="Instagram">Instagram</a>
            <a [href]="config.facebook" target="_blank" rel="noopener" aria-label="Facebook">Facebook</a>
            <a [href]="wa" target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a>
          </div>
        </div>
        <div>
          <h4>Navigation</h4>
          <a routerLink="/carte">La carte</a>
          <a routerLink="/commander">Commander</a>
          <a routerLink="/fidelite">Fidélité</a>
          <a routerLink="/a-propos">À propos</a>
          <a routerLink="/contact">Contact &amp; horaires</a>
          <a routerLink="/admin/connexion">Espace équipe</a>
        </div>
        <div>
          <h4>Nous trouver</h4>
          <p class="muted">{{ config.address }}</p>
          <p><a [href]="'tel:' + config.phone">{{ config.phone }}</a></p>
          <a [href]="wa" target="_blank" rel="noopener">Réserver par WhatsApp →</a>
        </div>
      </div>
      <div class="container bottom">© {{ year }} {{ config.cafeName }} · Tous droits réservés · Prix en {{ config.currency }}</div>
    </footer>
  `,
  styles: [`
    footer { background: var(--espresso-dark); color: #f3e7d8; padding: 48px 0 22px; margin-top: 56px; }
    .grid { display: grid; grid-template-columns: 1.6fr 1fr 1.2fr; gap: 36px; }
    h3, h4 { color: #fff; font-size: 1.25rem; margin-bottom: 14px; }
    h4 { font-family: 'DM Sans', sans-serif; font-size: .9rem; text-transform: uppercase; letter-spacing: .1em; color: #d9b48a; }
    p, a { color: #e2d2c0; font-size: .92rem; display: block; margin-bottom: 8px; }
    a:hover { color: #fff; }
    .socials { display: flex; gap: 14px; margin-top: 14px; }
    .socials a { border: 1px solid rgba(255,255,255,.25); border-radius: 999px; padding: 5px 13px; }
    .bottom { border-top: 1px solid rgba(255,255,255,.14); margin-top: 32px; padding-top: 18px; text-align: center; font-size: .82rem; color: #bfa994; }
    @media (max-width: 760px) { .grid { grid-template-columns: 1fr; gap: 24px; } }
  `]
})
export class FooterComponent {
  config = APP_CONFIG;
  year = new Date().getFullYear();
  instagram = 'https://instagram.com';
  facebook = 'https://facebook.com';
  get wa() { return whatsappUrl(); }
}
