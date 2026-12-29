import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { APP_CONFIG } from '../../../core/config';
import { CafeSettings, DeliveryZone, GalleryImage } from '../../../core/models';
import { formatPrice } from '../../../core/config';

const DEFAULT_HOURS = [
  { day: 'Lundi', hours: 'Fermé' },
  { day: 'Mardi', hours: '08h00 – 19h00' },
  { day: 'Mercredi', hours: '08h00 – 19h00' },
  { day: 'Jeudi', hours: '08h00 – 19h00' },
  { day: 'Vendredi', hours: '08h00 – 20h00' },
  { day: 'Samedi', hours: '08h00 – 20h00' },
  { day: 'Dimanche', hours: '09h00 – 18h00' }
];

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex-between wrap mb-3">
      <div><span class="eyebrow">Configuration</span><h1>Informations du café</h1>
        <p class="muted small">Nom, coordonnées, horaires, fidélité, zones de livraison et galerie photo.</p></div>
      <button class="btn btn-ghost btn-sm" (click)="load()">↻ Actualiser</button>
    </div>

    @if (message()) { <div class="alert alert-success">{{ message() }}</div> }
    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }

    <div class="card card-body mb-3">
      <h3>Identité &amp; coordonnées</h3>
      <div class="form-row">
        <div class="form-group"><label>Nom du café</label><input type="text" [(ngModel)]="form.name"></div>
        <div class="form-group"><label>Slogan</label><input type="text" [(ngModel)]="form.tagline"></div>
      </div>
      <div class="form-group"><label>Présentation (page À propos)</label><textarea rows="4" [(ngModel)]="form.aboutText"></textarea></div>
      <div class="form-row">
        <div class="form-group"><label>Téléphone</label><input type="text" [(ngModel)]="form.phone"></div>
        <div class="form-group"><label>WhatsApp (format international sans +)</label><input type="text" [(ngModel)]="form.whatsappNumber" placeholder="21671234567"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Adresse</label><input type="text" [(ngModel)]="form.address"></div>
        <div class="form-group"><label>Ville</label><input type="text" [(ngModel)]="form.city"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Lien Google Maps</label><input type="text" [(ngModel)]="form.mapsUrl"></div>
        <div class="form-group"><label>Instagram</label><input type="text" [(ngModel)]="form.instagramUrl"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Facebook</label><input type="text" [(ngModel)]="form.facebookUrl"></div>
        <div class="form-group"><label>URL de base des QR Codes</label><input type="text" [(ngModel)]="form.qrBaseUrl" placeholder="http://localhost:4200"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Photo principale (URL)</label><input type="text" [(ngModel)]="form.heroImage"></div>
        <div class="form-group"><label>Logo (URL)</label><input type="text" [(ngModel)]="form.logoUrl"></div>
      </div>

      <h3 class="mt-3">Horaires d'ouverture</h3>
      <div class="hours">
        @for (h of hours; track h.day; let i = $index) {
          <div class="form-row compact">
            <div class="form-group"><label>{{ h.day }}</label><input type="text" [(ngModel)]="hours[i].hours"></div>
          </div>
        }
      </div>

      <h3 class="mt-3">Options</h3>
      <div class="flags">
        <label><input type="checkbox" [(ngModel)]="form.loyaltyEnabled"> Programme fidélité actif</label>
        <label>Seuil (nombre de boissons) <input type="number" min="2" [(ngModel)]="form.loyaltyThreshold" style="width:80px"></label>
        <label><input type="checkbox" [(ngModel)]="form.deliveryEnabled"> Livraison locale activée</label>
        <label><input type="checkbox" [(ngModel)]="form.onlinePaymentEnabled"> Paiement en ligne activé</label>
      </div>
      <button class="btn btn-primary mt-3" (click)="save()">Enregistrer les paramètres</button>
    </div>

    <div class="grid-2">
      <div class="card card-body">
        <h3>Zones de livraison</h3>
        <div class="form-row">
          <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="zoneForm.name" placeholder="La Marsa centre"></div>
          <div class="form-group"><label>Frais (DT)</label><input type="number" step="0.5" [(ngModel)]="zoneForm.fee"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Délai estimé (min)</label><input type="number" [(ngModel)]="zoneForm.estimatedMinutes"></div>
          <div class="form-group">&nbsp;</div>
        </div>
        <button class="btn btn-outline btn-sm" (click)="saveZone()">{{ zoneForm.id ? 'Enregistrer' : 'Ajouter la zone' }}</button>
        <div class="list mt-3">
          @for (z of zones(); track z.id) {
            <div class="flex-between row">
              <span>{{ z.name }} · <strong>{{ formatPrice(z.fee) }}</strong> · {{ z.estimatedMinutes }} min</span>
              <span class="flex">
                <button class="btn btn-ghost btn-sm" (click)="editZone(z)">Modifier</button>
                <button class="btn btn-danger btn-sm" (click)="deleteZone(z)">✕</button>
              </span>
            </div>
          } @empty { <p class="muted">Aucune zone de livraison.</p> }
        </div>
      </div>

      <div class="card card-body">
        <h3>Galerie photo</h3>
        <div class="form-group"><label>URL de la photo</label><input type="text" [(ngModel)]="galleryForm.imageUrl" placeholder="https://…"></div>
        <div class="form-group"><label>Légende</label><input type="text" [(ngModel)]="galleryForm.caption" placeholder="Terrasse ensoleillée"></div>
        <button class="btn btn-outline btn-sm" (click)="saveGallery()">Ajouter la photo</button>
        <div class="list mt-3">
          @for (g of gallery(); track g.id) {
            <div class="flex-between row">
              <span class="flex"><span class="thumb" [style.background-image]="'url(' + g.imageUrl + ')'"></span>{{ g.caption || 'Photo' }}</span>
              <button class="btn btn-danger btn-sm" (click)="deleteGallery(g)">✕</button>
            </div>
          } @empty { <p class="muted">Aucune photo dans la galerie.</p> }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hours { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 8px 18px; }
    .form-row.compact .form-group { margin-bottom: 4px; }
    .flags { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; }
    .flags label { display: flex; align-items: center; gap: 7px; cursor: pointer; }
    .flags input[type="checkbox"] { accent-color: var(--espresso); }
    .row { padding: 9px 0; border-bottom: 1px solid var(--border); gap: 10px; font-size: .9rem; }
    .thumb { width: 44px; height: 34px; border-radius: 6px; background-size: cover; background-position: center; display: inline-block; margin-right: 8px; }
  `]
})
export class AdminSettingsComponent implements OnInit {
  private api = inject(ApiService);
  formatPrice = formatPrice;
  form: any = {};
  hours: { day: string; hours: string }[] = DEFAULT_HOURS.map(h => ({ ...h }));
  zones = signal<DeliveryZone[]>([]);
  gallery = signal<GalleryImage[]>([]);
  message = signal('');
  error = signal('');
  zoneForm: any = { id: 0, name: '', fee: 0, estimatedMinutes: 25, active: true };
  galleryForm = { imageUrl: '', caption: '' };

  ngOnInit() { this.load(); }

  load() {
    this.api.get<CafeSettings>('/admin/settings').subscribe(s => {
      this.form = { ...s };
      try {
        const parsed = JSON.parse(s.openingHours || '[]');
        if (Array.isArray(parsed) && parsed.length) this.hours = parsed;
      } catch { /* valeurs par défaut */ }
    });
    this.api.get<DeliveryZone[]>('/admin/delivery-zones').subscribe(z => this.zones.set(z));
    this.api.get<GalleryImage[]>('/admin/gallery').subscribe(g => this.gallery.set(g));
  }

  save() {
    this.message.set(''); this.error.set('');
    const payload = { ...this.form, openingHours: JSON.stringify(this.hours) };
    this.api.put<CafeSettings>('/admin/settings', payload).subscribe({
      next: s => {
        this.form = { ...s };
        APP_CONFIG.phone = s.phone || APP_CONFIG.phone;
        APP_CONFIG.address = s.address || APP_CONFIG.address;
        if (s.whatsappNumber) APP_CONFIG.whatsappNumber = s.whatsappNumber;
        if (s.instagramUrl) APP_CONFIG.instagram = s.instagramUrl;
        if (s.facebookUrl) APP_CONFIG.facebook = s.facebookUrl;
        if (s.tagline) APP_CONFIG.tagline = s.tagline;
        this.message.set('Paramètres enregistrés avec succès.');
      },
      error: e => this.error.set(e.error?.error || "Erreur lors de l'enregistrement")
    });
  }

  saveZone() {
    if (!this.zoneForm.name) { this.error.set('Nom de zone obligatoire.'); return; }
    const body = { ...this.zoneForm }; delete body.id;
    const req = this.zoneForm.id ? this.api.put(`/admin/delivery-zones/${this.zoneForm.id}`, body)
      : this.api.post('/admin/delivery-zones', body);
    req.subscribe({ next: () => { this.resetZone(); this.load(); },
      error: e => this.error.set(e.error?.error || 'Erreur') });
  }
  editZone(z: DeliveryZone) { this.zoneForm = { ...z }; }
  resetZone() { this.zoneForm = { id: 0, name: '', fee: 0, estimatedMinutes: 25, active: true }; }
  deleteZone(z: DeliveryZone) {
    if (confirm(`Supprimer la zone « ${z.name} » ?`)) this.api.delete(`/admin/delivery-zones/${z.id}`).subscribe(() => this.load());
  }

  saveGallery() {
    if (!this.galleryForm.imageUrl.trim()) { this.error.set('URL de photo obligatoire.'); return; }
    this.api.post('/admin/gallery', { ...this.galleryForm, sortOrder: this.gallery().length })
      .subscribe({ next: () => { this.galleryForm = { imageUrl: '', caption: '' }; this.load(); },
        error: e => this.error.set(e.error?.error || 'Erreur') });
  }
  deleteGallery(g: GalleryImage) {
    if (confirm('Supprimer cette photo ?')) this.api.delete(`/admin/gallery/${g.id}`).subscribe(() => this.load());
  }
}
