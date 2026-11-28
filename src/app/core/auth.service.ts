import { Injectable, inject, signal } from '@angular/core';
import { BridgeService } from './bridge.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private bridge = inject(BridgeService);
  isLoggedIn = signal(false);

  status() {
    return this.bridge.call<{ isPasswordSet: boolean; isLoggedIn: boolean }>('auth.status');
  }
  async setup(password: string) {
    await this.bridge.call('auth.setup', password);
    this.isLoggedIn.set(true);
  }
  async login(password: string) {
    await this.bridge.call('auth.login', password);
    this.isLoggedIn.set(true);
  }
  changePassword(current: string, next: string) {
    return this.bridge.call('auth.changePassword', current, next);
  }
  async logout() {
    await this.bridge.call('auth.logout');
    this.isLoggedIn.set(false);
  }
}
