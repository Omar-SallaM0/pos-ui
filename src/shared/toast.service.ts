import { Component, Injectable, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  items = signal<{ id: number; text: string; type: 'success' | 'error' }[]>([]);
  private n = 0;

  success(text: string) { this.add(text, 'success'); }
  error(text: string) { this.add(text, 'error'); }

  private add(text: string, type: 'success' | 'error') {
    const id = ++this.n;
    this.items.update(l => [...l, { id, text, type }]);
    setTimeout(() => this.items.update(l => l.filter(t => t.id !== id)), 3500);
  }
}

@Component({
  selector: 'app-toasts',
  standalone: true,
  template: `
    <div class="toasts">
      @for (t of toast.items(); track t.id) {
        <div class="toast" [class.success]="t.type === 'success'" [class.error]="t.type === 'error'">{{ t.text }}</div>
      }
    </div>
  `,
})
export class ToastsComponent {
  toast = inject(ToastService);
}
