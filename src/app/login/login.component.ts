import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly username = 'admin';   // ثابت، بيظهر بس ومش بيتعدل
  isFirstRun = signal(false);
  error = signal('');
  password = '';
  confirm = '';

  async ngOnInit() {
    try {
      const s = await this.auth.status();
      this.isFirstRun.set(!s.isPasswordSet);
    } catch (e: any) {
      this.error.set(e.message);
    }
  }

  async submit() {
    this.error.set('');
    if (this.isFirstRun() && this.password !== this.confirm) {
      this.error.set('الباسورد وتأكيده غير متطابقين');
      return;
    }
    try {
      if (this.isFirstRun()) await this.auth.setup(this.password);
      else await this.auth.login(this.password);
      this.router.navigate(['/']);
    } catch (e: any) {
      this.error.set(e.message);
    }
  }
}
