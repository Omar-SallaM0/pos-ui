import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { IconComponent } from '../../shared/icon.component';

export const NAV = [
  { path: '/dashboard', label: 'لوحة التحكم', icon: 'dashboard' },
  { path: '/products', label: 'المنتجات', icon: 'products' },
  { path: '/categories', label: 'التصنيفات', icon: 'categories' },
  { path: '/sales', label: 'نقطة البيع', icon: 'sales' },
  { path: '/inventory', label: 'المخزون', icon: 'inventory' },
  { path: '/invoices', label: 'الفواتير', icon: 'invoices' },
  { path: '/customers', label: 'العملاء', icon: 'customers' },
  { path: '/settings', label: 'الإعدادات', icon: 'settings' },
  { path: '/reports', label: 'التقارير', icon: 'reports' },
  { path: '/backup', label: 'النسخ الاحتياطي', icon: 'backup' },
];

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  nav = NAV;
  title = signal('');
  today = new Date().toLocaleDateString('ar-EG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  constructor() {
    this.updateTitle();
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.updateTitle());
  }

  private updateTitle() {
    const url = this.router.url.replace('#', '');
    this.title.set(this.nav.find(n => url.startsWith(n.path))?.label ?? '');
  }

  async logout() {
    await this.auth.logout();
    this.router.navigate(['/login']);
  }
}
