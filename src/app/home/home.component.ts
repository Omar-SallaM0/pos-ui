import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div dir="rtl" style="padding:24px;display:grid;gap:12px;max-width:320px">
      <h2>الشاشة الرئيسية (مؤقتة)</h2>
      <a routerLink="/settings/password">تغيير كلمة المرور</a>
      <button (click)="logout()">تسجيل خروج</button>
    </div>
  `,
})
export class HomeComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  async logout() {
    await this.auth.logout();
    this.router.navigate(['/login']);
  }
}
