import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { providerMeta } from '../providers';

@Component({
  selector: 'app-model-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="model-icon relative flex items-center justify-center rounded-full"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [class.model-icon--active]="active()"
      [style.--glow]="meta().glow"
      [style.--accent]="meta().accent"
    >
      <div class="model-icon__ring" [class.model-icon__ring--spin]="active()"></div>

      <svg viewBox="0 0 48 48" [style.width.px]="size() * 0.56" [style.height.px]="size() * 0.56" class="relative z-10">
        @switch (provider()) {
          @case ('openai') {
            <g [attr.fill]="meta().accent">
              @for (i of petals; track i) {
                <ellipse
                  cx="24"
                  cy="12"
                  rx="5.5"
                  ry="10"
                  [attr.transform]="'rotate(' + i * 60 + ' 24 24)'"
                  opacity="0.88"
                />
              }
              <circle cx="24" cy="24" r="4.5" fill="#0a0d14" />
            </g>
          }
          @case ('anthropic') {
            <g [attr.stroke]="meta().accent" stroke-width="4" stroke-linecap="round">
              @for (i of rays; track i) {
                <line x1="24" y1="24" x2="24" y2="6" [attr.transform]="'rotate(' + i * 45 + ' 24 24)'" />
              }
              <circle cx="24" cy="24" r="6" [attr.fill]="meta().accent" stroke="none" />
            </g>
          }
          @case ('google') {
            <path
              d="M24 4 C24 15 15 24 4 24 C15 24 24 33 24 44 C24 33 33 24 44 24 C33 24 24 15 24 4 Z"
              [attr.fill]="meta().accent"
            />
          }
          @case ('ollama') {
            <g>
              <polygon
                points="24,4 42,15 42,33 24,44 6,33 6,15"
                fill="none"
                [attr.stroke]="meta().accent"
                stroke-width="3"
              />
              <circle cx="24" cy="24" r="5" [attr.fill]="meta().accent" />
            </g>
          }
          @default {
            <circle cx="24" cy="24" r="16" [attr.fill]="meta().accent" />
          }
        }
      </svg>
    </div>
  `,
  styles: [
    `
      .model-icon__ring {
        position: absolute;
        inset: 0;
        border-radius: 9999px;
        border: 1.5px solid color-mix(in srgb, var(--accent) 45%, transparent);
        box-shadow: 0 0 0 0 var(--glow);
        animation: model-breathe 3.2s ease-in-out infinite;
      }
      .model-icon--active .model-icon__ring {
        border-color: var(--accent);
        box-shadow: 0 0 18px 2px var(--glow);
      }
      .model-icon__ring--spin {
        animation: model-breathe 1.4s ease-in-out infinite, model-spin 2.4s linear infinite;
        border-style: dashed;
      }
      @keyframes model-breathe {
        0%,
        100% {
          box-shadow: 0 0 0 0 var(--glow);
        }
        50% {
          box-shadow: 0 0 14px 2px var(--glow);
        }
      }
      @keyframes model-spin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }
    `
  ]
})
export class ModelIconComponent {
  readonly provider = input<string>('');
  readonly size = input<number>(40);
  readonly active = input<boolean>(false);

  readonly petals = [0, 1, 2, 3, 4, 5];
  readonly rays = [0, 1, 2, 3, 4, 5, 6, 7];

  readonly meta = computed(() => providerMeta(this.provider()));
}
