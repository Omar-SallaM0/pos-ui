import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <form dir="rtl" (ngSubmit)="save()" style="max-width:320px;margin:40px auto;display:grid;gap:12px">
      <h3>تغيير كلمة المرور</h3>
      <input type="password" name="cur" [(ngModel)]="current" placeholder="الباسورد الحالي" required />
      <input type="password" name="new" [(ngModel)]="next" placeholder="الباسورد الجديد" required />
      <button type="submit">حفظ</button>
      @if (msg()) { <p>{{ msg() }}</p> }
      <a routerLink="/">رجوع</a>
    </form>
  `,
})
export class ChangePasswordComponent {
  private auth = inject(AuthService);
  current = '';
  next = '';
  msg = signal('');

  async save() {
    try {
      await this.auth.changePassword(this.current, this.next);
      this.msg.set('تم تغيير الباسورد');
      this.current = this.next = '';
    } catch (e: any) {
      this.msg.set(e.message);
    }
  }
}
