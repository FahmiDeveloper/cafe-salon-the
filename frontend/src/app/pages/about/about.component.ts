import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SeoService } from '../../core/services/seo.service';
import { CafeSettings, GalleryImage } from '../../core/models';
import { APP_CONFIG, whatsappUrl } from '../../core/config';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="banner">
      <div class="container">
        <span class="eyebrow">Notre histoire</span>
        <h1>Un lieu pour prendre le temps</h1>
        <p class="lead muted">{{ settings()?.tagline || config.tagline }}</p>
      </div>
    </section>
    <section class="section container">
      <div class="grid-2 story">
        <div class="photo" [style.background-image]="'url(' + (settings()?.heroImage || fallback) + ')'"></div>
        <div>
          <h2>Le Jasmin, Café &amp; Salon de Thé</h2>
          <p class="lead">{{ settings()?.aboutText }}</p>
          <ul class="points">
            <li>☕ Cafés de spécialité torréfiés avec soin</li>
            <li>🍵 Large sélection de thés et infusions</li>
            <li>🥐 Viennoiseries et pâtisseries faites maison chaque matin</li>
            <li>🌿 Terrasse ombragée et salon calme</li>
          </ul>
          <div class="flex wrap">
            <a class="btn btn-primary" routerLink="/carte">Découvrir la carte</a>
            <a class="btn btn-outline" [href]="wa" target="_blank" rel="noopener">Réserver une table</a>
          </div>
        </div>
      </div>
    </section>
    <section class="section gallery">
      <div class="container">
        <div class="section-head center"><span class="eyebrow">Galerie</span><h2>Le lieu en images</h2></div>
        <div class="grid-3">
          @for (g of gallery(); track g.id) {
            <div class="card shot">
              <div class="img" [style.background-image]="'url(' + g.imageUrl + ')'"></div>
              <div class="card-body small muted">{{ g.caption }}</div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .banner { padding: 38px 0 22px; background: var(--cream-2); border-bottom: 1px solid var(--border); }
    .story { align-items: center; gap: 36px; }
    .photo { min-height: 360px; border-radius: 16px; background-size: cover; background-position: center; }
    .points { list-style: none; padding: 0; margin: 20px 0 26px; }
    .points li { padding: 7px 0; border-bottom: 1px solid var(--border); }
    .gallery { background: var(--cream-2); }
    .shot .img { height: 220px; background-size: cover; background-position: center; }
    @media (max-width: 760px) { .photo { min-height: 240px; } }
  `]
})
export class AboutComponent implements OnInit {
  private api = inject(ApiService);
  private seo = inject(SeoService);
  config = APP_CONFIG;
  settings = signal<CafeSettings | null>(null);
  gallery = signal<GalleryImage[]>([]);
  fallback = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1400&q=80';

  get wa() { return whatsappUrl(); }

  ngOnInit() {
    this.seo.set('À propos', 'Découvrez Le Jasmin, Café & Salon de Thé à La Marsa : ambiance, terrasse, espace calme et pâtisseries maison.');
    this.api.get<CafeSettings>('/public/settings').subscribe(s => this.settings.set(s));
    this.api.get<GalleryImage[]>('/public/gallery').subscribe(g => this.gallery.set(g));
  }
}
