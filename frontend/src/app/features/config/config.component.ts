import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ApiService } from '../../core/services/api.service';
import { ModelsStore } from '../../core/stores/models.store';
import { RoutingConfig } from '../../core/services/models';
import { BadgeComponent } from '../../shared/components/badge.component';
import { CardComponent } from '../../shared/components/card.component';
import { AgentCreatureComponent } from '../../shared/components/agent-creature.component';
import { providerMeta } from '../../shared/providers';

@Component({
  selector: 'app-config',
  standalone: true,
  imports: [CommonModule, FormsModule, CardComponent, BadgeComponent, AgentCreatureComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-4xl space-y-6">
      <div class="py-2 text-center">
        <div class="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1 mb-2">
          <span class="text-xs font-bold uppercase tracking-wider text-accent-glow">
            Neural Architecture Controls
          </span>
        </div>
        <h1 class="gradient-text text-4xl font-black tracking-tight sm:text-5xl">
          Dynamic Routing Matrix
        </h1>
        <p class="mx-auto mt-2 max-w-xl text-sm text-white/50">
          Reassign tiers to any model or creature in real time. Changes take effect on the next incoming prompt.
        </p>
      </div>

      <app-card title="Tier → Model & Creature Mapping">
        <div class="space-y-3.5">
          @for (tier of tierNames(); track tier) {
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-surface-950/60 p-3.5 transition hover:border-white/20">
              <div class="flex items-center gap-3">
                <!-- Miniature Creature Avatar -->
                <div class="h-9 w-9 flex-shrink-0">
                  <app-agent-creature [provider]="draft()[tier].provider" [size]="36" />
                </div>
                <div>
                  <span class="text-sm font-bold text-white tracking-wide block capitalize">{{ tier }}</span>
                  <span class="text-[11px] text-white/40">
                    Handled by <strong [style.color]="getMeta(draft()[tier].provider).accent">{{ getMeta(draft()[tier].provider).creatureName }}</strong>
                  </span>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2.5">
                <select
                  [ngModel]="draft()[tier].provider"
                  (ngModelChange)="setProvider(tier, $event)"
                  class="rounded-xl border border-white/10 bg-surface-900/90 px-3 py-1.5 text-xs font-medium text-white/80 focus:border-accent focus:outline-none"
                >
                  @for (provider of providers(); track provider) {
                    <option [ngValue]="provider">{{ provider }}</option>
                  }
                </select>

                <select
                  [ngModel]="draft()[tier].model"
                  (ngModelChange)="setModel(tier, $event)"
                  class="rounded-xl border border-white/10 bg-surface-900/90 px-3 py-1.5 text-xs font-medium text-white/80 focus:border-accent focus:outline-none"
                >
                  @for (model of modelsFor(draft()[tier].provider); track model) {
                    <option [ngValue]="model">{{ model }}</option>
                  }
                </select>

                <app-badge [provider]="draft()[tier].provider">
                  {{ draft()[tier].provider }}
                </app-badge>
              </div>
            </div>
          }
        </div>

        <div class="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
          <button
            (click)="save()"
            [disabled]="saving()"
            class="btn-cta rounded-full px-6 py-2.5 text-xs font-bold text-white transition disabled:opacity-40"
          >
            {{ saving() ? 'Saving Matrix…' : 'Save Routing Matrix ✦' }}
          </button>
          @if (saved()) {
            <span class="response-reveal text-xs font-semibold text-emerald-400">
              Routing matrix updated successfully ✓
            </span>
          }
        </div>
      </app-card>
    </div>
  `
})
export class ConfigComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly modelsStore = inject(ModelsStore);

  readonly draft = signal<RoutingConfig['tiers']>({});
  readonly saving = signal(false);
  readonly saved = signal(false);

  readonly tierNames = computed(() => Object.keys(this.draft()));
  readonly providers = computed(() => [...new Set(this.modelsStore.models().map((m) => m.provider))]);

  ngOnInit(): void {
    this.modelsStore.load();
    this.api.getRoutingConfig().subscribe((config) => this.draft.set(config.tiers));
  }

  getMeta(providerKey?: string) {
    return providerMeta(providerKey || 'anthropic');
  }

  modelsFor(provider: string): string[] {
    return this.modelsStore.models()
      .filter((m) => m.provider === provider)
      .map((m) => m.model);
  }

  setProvider(tier: string, provider: string): void {
    const models = this.modelsFor(provider);
    this.draft.update((current) => ({
      ...current,
      [tier]: { provider, model: models[0] ?? '' }
    }));
  }

  setModel(tier: string, model: string): void {
    this.draft.update((current) => ({
      ...current,
      [tier]: { ...current[tier], model }
    }));
  }

  save(): void {
    this.saving.set(true);
    this.saved.set(false);
    this.api.updateRoutingConfig({ tiers: this.draft() }).subscribe({
      next: () => {
        this.saving.set(false);
        this.saved.set(true);
      },
      error: () => this.saving.set(false)
    });
  }
}
