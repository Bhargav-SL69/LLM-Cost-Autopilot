import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-radial-gauge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="'0 0 ' + size() + ' ' + size()" [style.width.px]="size()" [style.height.px]="size()">
      <circle
        [attr.cx]="size() / 2"
        [attr.cy]="size() / 2"
        [attr.r]="radius()"
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        [attr.stroke-width]="stroke()"
      />
      <circle
        class="gauge-arc"
        [attr.cx]="size() / 2"
        [attr.cy]="size() / 2"
        [attr.r]="radius()"
        fill="none"
        [attr.stroke]="color()"
        [attr.stroke-width]="stroke()"
        stroke-linecap="round"
        [attr.stroke-dasharray]="circumference()"
        [attr.stroke-dashoffset]="dashOffset()"
        [attr.transform]="'rotate(-90 ' + size() / 2 + ' ' + size() / 2 + ')'"
      />
    </svg>
  `,
  styles: [
    `
      .gauge-arc {
        transition: stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        filter: drop-shadow(0 0 6px currentColor);
      }
    `
  ]
})
export class RadialGaugeComponent {
  readonly value = input<number>(0);
  readonly size = input<number>(72);
  readonly stroke = input<number>(6);
  readonly color = input<string>('#7c5cff');

  readonly radius = computed(() => (this.size() - this.stroke()) / 2);
  readonly circumference = computed(() => 2 * Math.PI * this.radius());
  readonly dashOffset = computed(() => this.circumference() * (1 - Math.min(Math.max(this.value(), 0), 1)));
}
