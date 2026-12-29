import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Category, Product, Supplement } from '../../../core/models';
import { formatPrice } from '../../../core/config';

const emptyProduct = () => ({
  id: 0, name: '', slug: '', description: '', price: 0, categoryId: 0, imageUrl: '', allergens: '',
  formula: false, featured: false, customizable: false, available: true, visible: true, sortOrder: 0
});

@Component({
  selector: 'app-admin-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex-between wrap mb-3">
      <div><span class="eyebrow">Carte &amp; disponibilités</span><h1>Gestion de la carte</h1>
        <p class="muted small">Ajoutez, modifiez ou masquez un article en un clic dès qu'un ingrédient manque.</p></div>
      <div class="tabs">
        <button class="tab" [class.active]="tab === 'products'" (click)="tab = 'products'">Produits</button>
        <button class="tab" [class.active]="tab === 'categories'" (click)="tab = 'categories'">Catégories</button>
        <button class="tab" [class.active]="tab === 'supplements'" (click)="tab = 'supplements'">Suppléments</button>
      </div>
    </div>

    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }

    <!-- PRODUITS -->
    @if (tab === 'products') {
      <div class="card card-body mb-3">
        <div class="flex-between"><h3>{{ form.id ? 'Modifier' : 'Nouveau produit' }}</h3>
          @if (form.id) { <button class="btn btn-ghost btn-sm" (click)="resetProduct()">Annuler</button> }</div>
        <div class="form-row">
          <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="form.name" placeholder="Ex. : Cappuccino"></div>
          <div class="form-group"><label>Catégorie</label>
            <select [(ngModel)]="form.categoryId">
              @for (c of categories(); track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Prix (DT)</label><input type="number" step="0.1" [(ngModel)]="form.price"></div>
          <div class="form-group"><label>Allergènes</label><input type="text" [(ngModel)]="form.allergens" placeholder="Lait, Gluten…"></div>
        </div>
        <div class="form-group"><label>Description</label><textarea [(ngModel)]="form.description"></textarea></div>
        <div class="form-group"><label>URL de la photo</label><input type="text" [(ngModel)]="form.imageUrl" placeholder="https://…"></div>
        <div class="flex wrap flags">
          <label><input type="checkbox" [(ngModel)]="form.featured"> Suggestion du barista</label>
          <label><input type="checkbox" [(ngModel)]="form.formula"> Formule</label>
          <label><input type="checkbox" [(ngModel)]="form.customizable"> Personnalisable (taille/lait/sucre)</label>
          <label><input type="checkbox" [(ngModel)]="form.visible"> Visible sur le site</label>
          <label><input type="checkbox" [(ngModel)]="form.available"> Disponible</label>
        </div>
        <button class="btn btn-primary mt-3" (click)="saveProduct()">{{ form.id ? 'Enregistrer' : 'Ajouter le produit' }}</button>
      </div>

      <div class="card table-wrap">
        <table>
          <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Disponibilité</th><th>Actions</th></tr></thead>
          <tbody>
            @for (p of products(); track p.id) {
              <tr [class.off]="!p.available">
                <td><strong>{{ p.name }}</strong> @if (p.featured) { <span class="badge badge-caramel">★</span> }</td>
                <td>{{ p.category.name }}</td>
                <td class="price">{{ formatPrice(p.price) }}</td>
                <td><button class="btn btn-sm" [class.btn-success]="p.available" [class.btn-danger]="!p.available"
                      (click)="toggleProduct(p)">{{ p.available ? '✓ Disponible' : 'Épuisé' }}</button></td>
                <td><button class="btn btn-ghost btn-sm" (click)="editProduct(p)">Modifier</button>
                    <button class="btn btn-danger btn-sm ml" (click)="deleteProduct(p)">Supprimer</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <!-- CATÉGORIES -->
    @if (tab === 'categories') {
      <div class="card card-body mb-3">
        <h3>{{ catForm.id ? 'Modifier la catégorie' : 'Nouvelle catégorie' }}</h3>
        <div class="form-row">
          <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="catForm.name"></div>
          <div class="form-group"><label>Slug (URL)</label><input type="text" [(ngModel)]="catForm.slug" placeholder="cafes-chauds-glaces"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Icône</label><input type="text" [(ngModel)]="catForm.icon" placeholder="☕"></div>
          <div class="form-group"><label>Ordre</label><input type="number" [(ngModel)]="catForm.sortOrder"></div>
        </div>
        <div class="form-group"><label>Description</label><input type="text" [(ngModel)]="catForm.description"></div>
        <label><input type="checkbox" [(ngModel)]="catForm.active"> Active</label>
        <button class="btn btn-primary mt-3" (click)="saveCategory()">Enregistrer</button>
      </div>
      <div class="card table-wrap"><table>
        <thead><tr><th>Icône</th><th>Nom</th><th>Slug</th><th>Ordre</th><th>Actions</th></tr></thead>
        <tbody>@for (c of categories(); track c.id) {
          <tr><td>{{ c.icon }}</td><td>{{ c.name }}</td><td>{{ c.slug }}</td><td>{{ c.sortOrder }}</td>
            <td><button class="btn btn-ghost btn-sm" (click)="editCategory(c)">Modifier</button>
                <button class="btn btn-danger btn-sm ml" (click)="deleteCategory(c)">Supprimer</button></td></tr>
        }</tbody>
      </table></div>
    }

    <!-- SUPPLÉMENTS -->
    @if (tab === 'supplements') {
      <div class="card card-body mb-3">
        <h3>{{ suppForm.id ? 'Modifier le supplément' : 'Nouveau supplément' }}</h3>
        <div class="form-row">
          <div class="form-group"><label>Nom</label><input type="text" [(ngModel)]="suppForm.name" placeholder="Chantilly, sirop, caramel…"></div>
          <div class="form-group"><label>Prix (DT)</label><input type="number" step="0.1" [(ngModel)]="suppForm.price"></div>
        </div>
        <button class="btn btn-primary" (click)="saveSupplement()">Enregistrer</button>
      </div>
      <div class="card table-wrap"><table>
        <thead><tr><th>Nom</th><th>Prix</th><th>Disponibilité</th><th>Actions</th></tr></thead>
        <tbody>@for (s of supplements(); track s.id) {
          <tr><td>{{ s.name }}</td><td class="price">{{ formatPrice(s.price) }}</td>
            <td><button class="btn btn-sm" [class.btn-success]="s.available" [class.btn-danger]="!s.available" (click)="toggleSupplement(s)">
              {{ s.available ? '✓ Disponible' : 'Épuisé' }}</button></td>
            <td><button class="btn btn-ghost btn-sm" (click)="editSupplement(s)">Modifier</button>
                <button class="btn btn-danger btn-sm ml" (click)="deleteSupplement(s)">Supprimer</button></td></tr>
        }</tbody>
      </table></div>
    }
  `,
  styles: [`
    .tabs { display: flex; gap: 8px; }
    .tab { border: 1px solid var(--border); background: #fff; border-radius: 999px; padding: 8px 15px; font: inherit; font-size: .85rem; font-weight: 600; cursor: pointer; }
    .tab.active { background: var(--espresso); color: #fff; border-color: var(--espresso); }
    .flags { gap: 16px; font-size: .9rem; }
    .flags label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
    .flags input { accent-color: var(--espresso); }
    tr.off { opacity: .6; }
    .ml { margin-left: 6px; }
  `]
})
export class AdminMenuComponent implements OnInit {
  private api = inject(ApiService);
  formatPrice = formatPrice;
  tab: 'products' | 'categories' | 'supplements' = 'products';
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  supplements = signal<Supplement[]>([]);
  error = signal('');
  form: any = emptyProduct();
  catForm: any = { id: 0, name: '', slug: '', icon: '☕', description: '', sortOrder: 0, active: true };
  suppForm: any = { id: 0, name: '', price: 0, sortOrder: 0 };

  ngOnInit() { this.load(); }

  load() {
    this.api.get<Product[]>('/admin/products').subscribe(p => this.products.set(p));
    this.api.get<Category[]>('/admin/categories').subscribe(c => {
      this.categories.set(c);
      if (!this.form.categoryId && c.length) this.form.categoryId = c[0].id;
    });
    this.api.get<Supplement[]>('/admin/supplements').subscribe(s => this.supplements.set(s));
  }

  slugify(s: string): string {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  saveProduct() {
    this.error.set('');
    if (!this.form.name || !this.form.categoryId) { this.error.set('Nom et catégorie obligatoires.'); return; }
    if (!this.form.slug) this.form.slug = this.slugify(this.form.name);
    const body = { ...this.form };
    delete body.id;
    const req = this.form.id
      ? this.api.put(`/admin/products/${this.form.id}`, body)
      : this.api.post('/admin/products', body);
    req.subscribe({ next: () => { this.resetProduct(); this.load(); },
      error: e => this.error.set(e.error?.error || 'Erreur d\'enregistrement') });
  }

  editProduct(p: Product) {
    this.form = { id: p.id, name: p.name, slug: p.slug, description: p.description, price: p.price,
      categoryId: p.category.id, imageUrl: p.imageUrl, allergens: p.allergens || '', formula: p.formula,
      featured: p.featured, customizable: p.customizable, available: p.available, visible: p.visible, sortOrder: p.sortOrder };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  resetProduct() { this.form = emptyProduct(); this.form.categoryId = this.categories()[0]?.id || 0; }

  toggleProduct(p: Product) {
    this.api.patch(`/admin/products/${p.id}/availability`, { available: !p.available }).subscribe(() => this.load());
  }
  deleteProduct(p: Product) {
    if (confirm(`Supprimer « ${p.name} » ?`)) this.api.delete(`/admin/products/${p.id}`).subscribe(() => this.load());
  }

  saveCategory() {
    this.error.set('');
    if (!this.catForm.name) { this.error.set('Nom obligatoire.'); return; }
    if (!this.catForm.slug) this.catForm.slug = this.slugify(this.catForm.name);
    const body = { ...this.catForm }; delete body.id;
    const req = this.catForm.id ? this.api.put(`/admin/categories/${this.catForm.id}`, body)
      : this.api.post('/admin/categories', body);
    req.subscribe({ next: () => { this.catForm = { id: 0, name: '', slug: '', icon: '☕', description: '', sortOrder: 0, active: true }; this.load(); },
      error: e => this.error.set(e.error?.error || 'Erreur') });
  }
  editCategory(c: Category) { this.catForm = { ...c }; }
  deleteCategory(c: Category) {
    if (confirm(`Supprimer la catégorie « ${c.name} » et ses produits ?`))
      this.api.delete(`/admin/categories/${c.id}`).subscribe(() => this.load());
  }

  saveSupplement() {
    this.error.set('');
    if (!this.suppForm.name) { this.error.set('Nom obligatoire.'); return; }
    const body = { ...this.suppForm }; delete body.id;
    const req = this.suppForm.id ? this.api.put(`/admin/supplements/${this.suppForm.id}`, body)
      : this.api.post('/admin/supplements', body);
    req.subscribe({ next: () => { this.suppForm = { id: 0, name: '', price: 0, sortOrder: 0 }; this.load(); },
      error: e => this.error.set(e.error?.error || 'Erreur') });
  }
  editSupplement(s: Supplement) { this.suppForm = { ...s }; }
  toggleSupplement(s: Supplement) {
    this.api.patch(`/admin/supplements/${s.id}/availability`, { available: !s.available }).subscribe(() => this.load());
  }
  deleteSupplement(s: Supplement) {
    if (confirm(`Supprimer « ${s.name} » ?`)) this.api.delete(`/admin/supplements/${s.id}`).subscribe(() => this.load());
  }
}
