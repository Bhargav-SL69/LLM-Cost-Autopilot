import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { providerMeta } from '../providers';
import { ModelIconComponent } from './model-icon.component';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [ModelIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm"
      [class]="meta().border + ' ' + meta().text + ' ' + meta().bg"
    >
      @if (dot() && provider()) {
        <app-model-icon [provider]="provider()" [size]="14" />
      }
      <ng-content />
    </span>
  `
})
export class BadgeComponent {
  readonly provider = input<string>('');
  readonly dot = input<boolean>(true);

  readonly meta = computed(() => providerMeta(this.provider()));
}
