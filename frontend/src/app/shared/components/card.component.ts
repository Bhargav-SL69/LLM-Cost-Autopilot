import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { TiltDirective } from '../directives/tilt.directive';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [TiltDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      appTilt
      class="glass-panel card-sheen group rounded-2xl p-5 shadow-glass transition-shadow duration-300 [transform-style:preserve-3d] hover:border-white/15 hover:shadow-[0_8px_40px_rgba(124,92,255,0.15)]"
    >
      @if (title()) {
        <p class="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">{{ title() }}</p>
      }
      <ng-content />
    </div>
  `
})
export class CardComponent {
  readonly title = input<string>('');
}
