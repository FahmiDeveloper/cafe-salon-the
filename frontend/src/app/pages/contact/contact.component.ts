import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { CafeSettings } from '../../core/models';
import { APP_CONFIG, whatsappUrl } from '../../core/config';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="banner">
      <div class="container">
        <span class="eyebrow">Contact &amp; accès</span>
        <h1>Passez nous voir</h1>
        <p class="lead muted">Horaires, itinéraire et contact direct par téléphone ou WhatsApp.</p>
      </div>
    </section>
    <section class="section container grid-2">
      <div>
        <div class="card card-body mb-3">
          <h3>Horaires d'ouverture</h3>
          @for (h of hours; track h.day) {
            <div class="flex-between hour-row"><span>{{ h.day }}</span><strong>{{ h.hours }}</strong></div>
          }
        </div>
        <div class="card card-body mb-3">
          <h3>Coordonnées</h3>
          <p>📍 {{ settings()?.address || config.address }}</p>
          <p>📞 <a [href]="'tel:' + (settings()?.phone || config.phone)">{{ settings()?.phone || config.phone }}</a></p>
          <p>💬 <a [href]="wa" target="_blank" rel="noopener">WhatsApp : {{ settings()?.whatsappNumber || config.whatsappNumber }}</a></p>
          <div class="flex wrap mt-3">
            <a class="btn btn-success btn-sm" [href]="wa" target="_blank" rel="noopener">Écrire sur WhatsApp</a>
            <a class="btn btn-outline btn-sm" [href]="maps" target="_blank" rel="noopener">Ouvrir Google Maps</a>
          </div>
        </div>
        <div class="card card-body">
          <h3>Partager le café</h3>
          <div class="flex wrap">
            <a class="btn btn-ghost btn-sm" [href]="fbShare" target="_blank" rel="noopener">Partager sur Facebook</a>
            <a class="btn btn-ghost btn-sm" [href]="waShare" target="_blank" rel="noopener">Partager sur WhatsApp</a>
            @if (settings()?.instagramUrl) { <a class="btn btn-ghost btn-sm" [href]="settings()!.instagramUrl" target="_blank" rel="noopener">Instagram</a> }
            @if (settings()?.facebookUrl) { <a class="btn btn-ghost btn-sm" [href]="settings()!.facebookUrl" target="_blank" rel="noopener">Facebook</a> }
          </div>
        </div>
      </div>
      <div class="map-card card">
        <iframe title="Localisation du café" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=La+Marsa+Tunisie&t=&z=14&ie=UTF8&iwloc=&output=embed"></iframe>
      </div>
    </section>
  `,
  styles: [`
    .banner { padding: 38px 0 22px; background: var(--cream-2); border-bottom: 1px solid var(--border); }
    .hour-row { padding: 9px 0; border-bottom: 1px solid var(--border); }
    .map-card iframe { width: 100%; height: 100%; min-height: 480px; border: 0; display: block; }
    @media (max-width: 760px) { .map-card iframe { min-height: 320px; } }
  `]
})
export class ContactComponent implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  config = APP_CONFIG;
  settings = signal<CafeSettings | null>(null);

  get wa() { return whatsappUrl(); }
  get maps() { return this.settings()?.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=La+Marsa+Tunisie'; }
  get shareText() { return encodeURIComponent('Découvrez Le Jasmin, Café & Salon de Thé à La Marsa : cafés, thés et pâtisseries maison !'); }
  get fbShare() { return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.origin)}&quote=${this.shareText}`; }
  get waShare() { return `https://wa.me/?text=${this.shareText}%20${encodeURIComponent(location.origin)}`; }

  get hours(): { day: string; hours: string }[] {
    try { return JSON.parse(this.settings()?.openingHours || '[]'); } catch { return []; }
  }

  ngOnInit() {
    this.seo.set('Contact & horaires', 'Horaires, adresse et itinéraire du Jasmin, Café & Salon de Thé à La Marsa, Tunis.');
    this.api.get<CafeSettings>('/public/settings').subscribe(s => this.settings.set(s));
  }
}
