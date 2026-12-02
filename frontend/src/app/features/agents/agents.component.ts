import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { ApiService } from '../../core/services/api.service';
import { AgentInfo } from '../../core/services/models';
import { CardComponent } from '../../shared/components/card.component';
import { BadgeComponent } from '../../shared/components/badge.component';
import { AgentCreatureComponent, CreatureState } from '../../shared/components/agent-creature.component';
import { PROVIDER_LIST, ProviderMeta, providerMeta } from '../../shared/providers';

@Component({
  selector: 'app-agents',
  standalone: true,
  imports: [CommonModule, CardComponent, BadgeComponent, AgentCreatureComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl space-y-8">
      <!-- Header -->
      <div class="py-2 text-center">
        <div class="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1 mb-2">
          <span class="text-sm">🐾</span>
          <span class="text-xs font-bold uppercase tracking-wider text-accent-glow">
            Miniature AI Creature Collective
          </span>
        </div>
        <h1 class="gradient-text text-4xl font-black tracking-tight sm:text-5xl">
          Meet Your Autonomous Agents
        </h1>
        <p class="mx-auto mt-2 max-w-xl text-sm text-white/50">
          Each provider is represented by a unique, animated miniature creature mascot. Play with their states, test animations, and learn their cost profiles.
        </p>
      </div>

      <!-- State Control Bar -->
      <div class="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-surface-900/60 p-3 backdrop-blur-xl">
        <span class="text-xs font-semibold uppercase tracking-wider text-white/40 mr-2">Preview Animation State:</span>
        @for (s of states; track s) {
          <button
            (click)="globalState.set(s)"
            class="rounded-full px-4 py-1.5 text-xs font-bold transition capitalize"
            [class.bg-accent]="globalState() === s"
            [class.text-white]="globalState() === s"
            [class.bg-white_5]="globalState() !== s"
            [class.text-white_60]="globalState() !== s"
            [class.hover:text-white]="globalState() !== s"
          >
            {{ s }}
          </button>
        }
      </div>

      <!-- 4 Miniature Creatures Showcase Grid -->
      <div class="grid gap-6 sm:grid-cols-2">
        @for (p of providers; track p.key) {
          <app-card [title]="p.creatureName + ' — ' + p.label">
            <div class="flex flex-col items-center text-center">
              <!-- Big Miniature Creature with dynamic animation state -->
              <div class="my-4 relative">
                <app-agent-creature
                  [provider]="p.key"
                  [state]="globalState()"
                  [size]="100"
                />
              </div>

              <!-- Creature Identity & Persona -->
              <h3 class="text-lg font-black text-white" [style.color]="p.accent">
                {{ p.creatureName }}
              </h3>
              <p class="text-xs font-semibold uppercase tracking-widest text-white/50">
                {{ p.creatureTitle }}
              </p>

              <!-- Mascot Quote -->
              <div class="my-3 rounded-2xl border border-white/10 bg-surface-950/80 px-4 py-2.5 text-xs italic text-white/80 shadow-inner">
                “{{ p.mascotQuote }}”
              </div>

              <!-- Traits & Badges -->
              <div class="flex flex-wrap items-center justify-center gap-2 mb-4">
                <app-badge [provider]="p.key">{{ p.label }}</app-badge>
                @if (p.key === 'anthropic') {
                  <span class="rounded-full bg-orange-500/15 border border-orange-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-orange-400">
                    🧠 Deep Reasoning
                  </span>
                } @else if (p.key === 'openai') {
                  <span class="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400">
                    ⚡ Micro-Latency
                  </span>
                } @else if (p.key === 'google') {
                  <span class="rounded-full bg-blue-500/15 border border-blue-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-blue-400">
                    🌌 1M Token Horizon
                  </span>
                } @else {
                  <span class="rounded-full bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-purple-400">
                    🔒 Zero Egress / Free
                  </span>
                }
              </div>

              <!-- Launch in Playground Button -->
              <button
                (click)="testInPlayground(p.key)"
                class="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-white transition hover:border-accent hover:bg-accent/20"
              >
                Dispatch to {{ p.creatureName }} in Playground ➔
              </button>
            </div>
          </app-card>
        }
      </div>
    </div>
  `
})
export class AgentsComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);

  readonly providers = PROVIDER_LIST;
  readonly states: CreatureState[] = ['idle', 'targeted', 'computing', 'returning', 'celebrate'];
  readonly globalState = signal<CreatureState>('idle');

  ngOnInit(): void {
    // Optionally fetch live agent statuses
    this.api.listAgents().subscribe();
  }

  testInPlayground(providerKey: string): void {
    this.router.navigate(['/playground']);
  }
}
