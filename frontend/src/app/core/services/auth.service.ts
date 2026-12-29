import { Injectable } from '@angular/core';

const KEY = 'cafe_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  get user(): any {
    const v = localStorage.getItem(KEY);
    return v ? JSON.parse(v) : null;
  }
  get token(): string | null { return this.user?.token || null; }
  get isLoggedIn(): boolean { return !!this.token; }
  get role(): string | null { return this.user?.role || null; }
  isStaff(): boolean { return ['GERANT', 'SERVEUR'].includes(this.role || ''); }
  isGerant(): boolean { return this.role === 'GERANT'; }
  hasRole(...roles: string[]): boolean { return roles.includes(this.role || ''); }

  saveSession(data: any) { localStorage.setItem(KEY, JSON.stringify(data)); }
  logout() { localStorage.removeItem(KEY); }
}
