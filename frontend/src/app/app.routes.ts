import { Routes } from '@angular/router';
import { adminGuard, gerantGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'carte', loadComponent: () => import('./pages/menu/menu.component').then(m => m.MenuComponent) },
  { path: 'commander', loadComponent: () => import('./pages/checkout/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'a-propos', loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent) },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent) },
  { path: 'fidelite', loadComponent: () => import('./pages/loyalty/loyalty.component').then(m => m.LoyaltyComponent) },
  { path: 'admin/connexion', loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent) },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [adminGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/admin/dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [gerantGuard] },
      { path: 'commandes', loadComponent: () => import('./pages/admin/orders/admin-orders.component').then(m => m.AdminOrdersComponent) },
      { path: 'carte', loadComponent: () => import('./pages/admin/menu/admin-menu.component').then(m => m.AdminMenuComponent) },
      { path: 'qr-codes', loadComponent: () => import('./pages/admin/qr/admin-qr.component').then(m => m.AdminQrComponent) },
      { path: 'parametres', loadComponent: () => import('./pages/admin/settings/admin-settings.component').then(m => m.AdminSettingsComponent), canActivate: [gerantGuard] },
      { path: 'equipe', loadComponent: () => import('./pages/admin/staff/admin-staff.component').then(m => m.AdminStaffComponent), canActivate: [gerantGuard] }
    ]
  },
  { path: '**', redirectTo: '' }
];
