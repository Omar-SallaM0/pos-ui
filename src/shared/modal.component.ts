import { Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [IconComponent],
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="modal-backdrop">
      <div class="modal" role="dialog">
        <div class="modal-head">
          <h3>{{ title() }}</h3>
          <button type="button" class="icon-btn" (click)="closed.emit()"><app-icon name="x" /></button>
        </div>
        <ng-content />
      </div>
    </div>
  `,
})
export class ModalComponent {
  title = input('');
  closed = output<void>();
}
