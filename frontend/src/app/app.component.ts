import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { WhatsappButtonComponent } from './shared/components/whatsapp-button/whatsapp-button.component';
import { ApiService } from './core/services/api.service';
import { CafeSettings } from './core/models';
import { APP_CONFIG } from './core/config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, WhatsappButtonComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="main-content"><router-outlet></router-outlet></main>
    <app-footer></app-footer>
    <app-whatsapp-button></app-whatsapp-button>
  `,
  styles: [`.main-content { min-height: calc(100vh - 140px); }`]
})
export class AppComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  ngOnInit() {
    // Charge les coordonnées du café ( WhatsApp, fidélité, livraison ) depuis la base
    this.api.get<CafeSettings>('/public/settings').subscribe({
      next: s => {
        if (s.whatsappNumber) {
          if (s.whatsappNumber) APP_CONFIG.whatsappNumber = s.whatsappNumber;
          if (s.phone) APP_CONFIG.phone = s.phone;
          if (s.address) APP_CONFIG.address = s.address;
          if (s.instagramUrl) APP_CONFIG.instagram = s.instagramUrl;
          if (s.facebookUrl) APP_CONFIG.facebook = s.facebookUrl;
          if (s.tagline) APP_CONFIG.tagline = s.tagline;
        }
      },
      error: () => { /* valeur par défaut conservée si l'API n'est pas encore démarrée */ }
    });
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => window.scrollTo(0, 0));
  }
}
