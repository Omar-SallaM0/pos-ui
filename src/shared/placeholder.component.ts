import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  template: `
    <div class="ph">
      <h2>{{ title }}</h2>
      <p>الشاشة دي هتتبني في الخطوة الجاية.</p>
    </div>
  `,
  styles: [`
    .ph { display: grid; place-content: center; text-align: center; height: 60vh; color: var(--muted); }
    h2 { color: var(--text); }
  `],
})
export class PlaceholderComponent {
  title = inject(ActivatedRoute).snapshot.data['title'];
}
