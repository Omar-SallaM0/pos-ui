import { Injectable, NgZone, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BridgeService {
  private zone = inject(NgZone);
  private pending = new Map<string, { resolve: (v: any) => void; reject: (e: Error) => void }>();

  constructor() {
    (window as any).chrome?.webview?.addEventListener('message', (e: MessageEvent) => {
      const { id, ok, data, error } = e.data;
      const p = this.pending.get(id);
      if (!p) return;
      this.pending.delete(id);
      this.zone.run(() => (ok ? p.resolve(data) : p.reject(new Error(error))));
    });
  }

  call<T = void>(method: string, ...args: unknown[]): Promise<T> {
    const webview = (window as any).chrome?.webview;
    if (!webview) {
      return Promise.reject(new Error('لازم تفتح البرنامج من نافذة الـ WinForms مش من المتصفح'));
    }
    const id = crypto.randomUUID();
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      webview.postMessage({ id, method, args });
    });
  }
}
