import {
  ChangeDetectionStrategy,
  Component,
  NgZone,
  ViewChild,
  inject,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import gsap from 'gsap';

import { ApiService, StreamEvent } from '../../core/services/api.service';
import { CardComponent } from '../../shared/components/card.component';
import { BadgeComponent } from '../../shared/components/badge.component';
import { AgentCreatureComponent } from '../../shared/components/agent-creature.component';
import { RoutingVisualizerComponent } from './routing-visualizer.component';
import { providerMeta } from '../../shared/providers';

const FORCE_TIERS = [
  'simple',
  'simple_plus',
  'medium',
  'medium_premium',
  'local_reasoning',
  'complex',
  'complex_premium'
];

interface PromptPreset {
  title: string;
  badge: string;
  text: string;
  gradient: string;
}

const PRESETS: PromptPreset[] = [
  {
    title: 'Local Privacy',
    badge: '🦙 Zero Cost',
    text: "What's the capital of France?",
    gradient: 'from-emerald-500/20 to-teal-500/10'
  },
  {
    title: 'Fast Synthesis',
    badge: '⚡ Mini Tier',
    text: 'Summarize this changelog in two sentences.',
    gradient: 'from-blue-500/20 to-cyan-500/10'
  },
  {
    title: 'SQL Database',
    badge: '🌌 Flash',
    text: 'Write an optimized SQL query that joins orders and customers.',
    gradient: 'from-violet-500/20 to-purple-500/10'
  },
  {
    title: 'Deep Reasoning',
    badge: '🧠 Claude',
    text: 'Derive the time complexity of quicksort and explain your reasoning step by step.',
    gradient: 'from-orange-500/20 to-rose-500/10'
  }
];

interface FinalMeta {
  id: number;
  tier: string;
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  latency_ms: number;
  savings_usd: number;
  savings_percent: number;
  classification_reasoning: string;
  status: string;
  complexity_score: number;
  detected_signals: string[];
}

@Component({
  selector: 'app-playground',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardComponent,
    BadgeComponent,
    AgentCreatureComponent,
    RoutingVisualizerComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl space-y-8">

      <!-- ═══════════════ HERO BANNER ═══════════════ -->
      <div class="py-4 text-center">
        <div class="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1 mb-3 backdrop-blur-md">
          <span class="relative flex h-2 w-2">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent"></span>
            <span class="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
          </span>
          <span class="text-xs font-bold uppercase tracking-widest text-accent-glow">
            Higgsfield-Grade Autonomous LLM Router
          </span>
        </div>
        <h1 class="gradient-text text-4xl font-black tracking-tight sm:text-6xl">
          Route. Animate. Arbitrage.
        </h1>
        <p class="mx-auto mt-3 max-w-2xl text-sm text-white/60">
          Your prompt transforms into an energy crystal, classified in real-time by the neural core,
          then routes across glowing particle highways to the optimal creature agent.
        </p>
      </div>

      <!-- ═══════════════ PROMPT CONSOLE ═══════════════ -->
      <app-card title="Autonomous Prompt Dispatcher">
        <!-- Preset Cards -->
        <div class="grid grid-cols-2 gap-2 mb-4 sm:grid-cols-4">
          @for (preset of presets; track preset.title) {
            <button
              (click)="prompt.set(preset.text)"
              class="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br p-3 text-left transition-all hover:border-accent/50 hover:scale-[1.02]"
              [class]="'bg-gradient-to-br ' + preset.gradient"
            >
              <span class="block text-[11px] font-bold text-accent-glow mb-0.5">{{ preset.badge }}</span>
              <span class="block text-xs font-semibold text-white/80">{{ preset.title }}</span>
            </button>
          }
        </div>

        <!-- Textarea -->
        <div class="relative">
          <textarea
            [ngModel]="prompt()"
            (ngModelChange)="prompt.set($event)"
            (keydown.control.enter)="submit()"
            (keydown.meta.enter)="submit()"
            rows="4"
            placeholder="Ask anything, enter code, or describe a problem. The neural classifier auto-routes to the most cost-effective agent…"
            class="w-full resize-none rounded-2xl border border-white/10 bg-surface-950/80 p-4 text-sm text-white placeholder:text-white/30 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition shadow-inner"
          ></textarea>

          <!-- Character count -->
          <span class="absolute bottom-3 right-3 text-[10px] text-white/20">
            {{ prompt().length }} chars
          </span>
        </div>

        <!-- Launch Bar -->
        <div class="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-4">
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-xs font-semibold text-white/60">Routing Mode:</span>
            <select
              [ngModel]="forceTier()"
              (ngModelChange)="forceTier.set($event)"
              class="rounded-xl border border-white/15 bg-surface-900/90 px-3 py-2 text-xs font-medium text-white/80 focus:border-accent focus:outline-none"
            >
              <option [ngValue]="null">✦ Auto-classify Complexity</option>
              @for (tier of forceTiers; track tier) {
                <option [ngValue]="tier">Force Tier: {{ tier }}</option>
              }
            </select>
          </div>

          <div class="flex items-center gap-3">
            @if (error()) {
              <span class="text-xs text-rose-400">{{ error() }}</span>
            }

            <button
              (click)="submit()"
              [disabled]="loading() || !prompt().trim()"
              class="btn-cta rounded-full px-8 py-3 text-sm font-black tracking-wide text-white transition disabled:opacity-40 disabled:shadow-none"
            >
              {{ loading() ? phaseLabel() : 'Launch Autopilot ✦' }}
            </button>
          </div>
        </div>
      </app-card>

      <!-- ═══════════════ LIVE ROUTING GRID ═══════════════ -->
      <app-card title="Neural Routing Highway &amp; Miniature Creature Agents">
        <p class="mb-4 text-xs text-white/50">
          The prompt shard travels to the neural core for classification, then routes along glowing laser highways to the optimal creature agent.
        </p>
        <app-routing-visualizer
          #visualizer
          (selectAgent)="onAgentSelected($event)"
        />
      </app-card>

      <!-- ═══════════════ PHASE STATUS INDICATOR ═══════════════ -->
      @if (loading()) {
        <div class="response-reveal rounded-3xl border border-accent/30 bg-surface-900/60 p-6 backdrop-blur-xl">
          <div class="flex items-center gap-4">
            <!-- Animated phase indicator -->
            <div class="flex-shrink-0 relative h-12 w-12">
              <div class="absolute inset-0 rounded-full border-2 border-accent/30 animate-spin-slow"></div>
              <div class="absolute inset-[3px] rounded-full border-2 border-t-accent border-r-transparent border-b-transparent border-l-transparent animate-spin" style="animation-duration:0.8s"></div>
              <div class="absolute inset-0 flex items-center justify-center text-lg">
                {{ phaseEmoji() }}
              </div>
            </div>
            <div>
              <p class="text-sm font-bold text-white">{{ phaseLabel() }}</p>
              <p class="text-xs text-white/40 mt-0.5">{{ phaseDetail() }}</p>
            </div>
            <!-- Live complexity score if classified -->
            @if (liveComplexity() > 0) {
              <div class="ml-auto flex flex-col items-end">
                <span class="text-[10px] uppercase tracking-wider text-white/40">Complexity</span>
                <span class="text-2xl font-black text-accent-glow">{{ liveComplexity().toFixed(1) }}</span>
                <span class="text-[10px] text-white/30">/10</span>
              </div>
            }
          </div>

          <!-- Live detected signals -->
          @if (detectedSignals().length > 0) {
            <div class="mt-4 flex flex-wrap gap-1.5">
              @for (sig of detectedSignals(); track sig) {
                <span class="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[10px] font-semibold text-accent-glow">
                  ✦ {{ sig }}
                </span>
              }
            </div>
          }
        </div>
      }

      <!-- ═══════════════ RESPONSE CHAMBER ═══════════════ -->
      @if (streamingText() || finalMeta()) {
        <app-card title="Response Chamber &amp; Cost Telemetry">
          <!-- Model Creature Header -->
          <div class="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div class="flex items-center gap-3">
              <!-- Animated Creature Avatar -->
              <div class="h-12 w-12 flex-shrink-0">
                <app-agent-creature
                  [provider]="activeProvider() || 'anthropic'"
                  state="celebrate"
                  [size]="48"
                />
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-bold text-white">
                    {{ getMeta(activeProvider()).creatureName }}
                  </span>
                  @if (finalMeta()) {
                    <app-badge [provider]="finalMeta()!.provider">
                      {{ finalMeta()!.provider }} / {{ finalMeta()!.model }}
                    </app-badge>
                    <app-badge [dot]="false">tier: {{ finalMeta()!.tier }}</app-badge>
                  }
                </div>
                @if (finalMeta()?.classification_reasoning) {
                  <p class="text-[11px] text-white/40 mt-0.5">
                    {{ finalMeta()!.classification_reasoning }}
                  </p>
                }
              </div>
            </div>

            <!-- Copy Button -->
            <button
              (click)="copyResponse()"
              class="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/80 transition hover:bg-white/10"
            >
              {{ copied() ? 'Copied ✓' : 'Copy 📋' }}
            </button>
          </div>

          <!-- Cost Arbitrage Banner -->
          @if (finalMeta() && finalMeta()!.savings_percent > 0) {
            <div class="mb-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="text-lg">💰</span>
                <div>
                  <span class="text-xs font-bold text-emerald-400">
                    Autonomous Cost Arbitrage: {{ finalMeta()!.savings_percent.toFixed(1) }}% Saved!
                  </span>
                  <p class="text-[11px] text-emerald-300/70">
                    Saved ${{ finalMeta()!.savings_usd.toFixed(6) }} vs standard GPT-4o routing.
                  </p>
                </div>
              </div>
              <div class="text-right">
                <span class="text-xs uppercase tracking-wider text-white/40">Saved</span>
                <p class="text-sm font-black text-emerald-400">+${{ finalMeta()!.savings_usd.toFixed(5) }}</p>
              </div>
            </div>
          }

          <!-- Response Content -->
          <div class="relative rounded-2xl border border-white/10 bg-surface-950/70 p-5 font-mono text-sm leading-relaxed text-white/90 shadow-inner min-h-[80px]">
            <div class="whitespace-pre-wrap font-sans text-sm response-text">
              {{ streamingText() }}
              @if (isStreaming()) {
                <span class="inline-block h-4 w-0.5 animate-pulse bg-accent align-middle ml-0.5"></span>
              }
            </div>
          </div>

          <!-- Telemetry Metrics -->
          @if (finalMeta()) {
            <div class="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div class="rounded-xl border border-white/5 bg-surface-900/60 p-3">
                <span class="text-[10px] uppercase tracking-wider text-white/40">Input Tokens</span>
                <p class="text-lg font-bold tabular-nums text-white">{{ animTokensIn() }}</p>
              </div>
              <div class="rounded-xl border border-white/5 bg-surface-900/60 p-3">
                <span class="text-[10px] uppercase tracking-wider text-white/40">Output Tokens</span>
                <p class="text-lg font-bold tabular-nums text-white">{{ animTokensOut() }}</p>
              </div>
              <div class="rounded-xl border border-white/5 bg-surface-900/60 p-3">
                <span class="text-[10px] uppercase tracking-wider text-white/40">Total Cost</span>
                <p class="text-lg font-bold tabular-nums text-accent-glow">${{ animCost().toFixed(6) }}</p>
              </div>
              <div class="rounded-xl border border-white/5 bg-surface-900/60 p-3">
                <span class="text-[10px] uppercase tracking-wider text-white/40">Latency</span>
                <p class="text-lg font-bold tabular-nums text-emerald-400">{{ animLatency().toFixed(0) }}ms</p>
              </div>
            </div>
          }
        </app-card>
      }
    </div>
  `
})
export class PlaygroundComponent {
  private readonly api = inject(ApiService);
  private readonly zone = inject(NgZone);

  readonly forceTiers = FORCE_TIERS;
  readonly presets = PRESETS;

  readonly prompt = signal('');
  readonly forceTier = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // Streaming state
  readonly streamingText = signal('');
  readonly isStreaming = signal(false);
  readonly finalMeta = signal<FinalMeta | null>(null);
  readonly activeProvider = signal<string>('anthropic');
  readonly copied = signal(false);

  // Phase display
  readonly phaseLabel = signal('Launching…');
  readonly phaseDetail = signal('');
  readonly phaseEmoji = signal('✦');

  // Live classification data
  readonly liveComplexity = signal(0);
  readonly detectedSignals = signal<string[]>([]);

  // Animated counters
  readonly animTokensIn = signal(0);
  readonly animTokensOut = signal(0);
  readonly animCost = signal(0);
  readonly animLatency = signal(0);

  @ViewChild('visualizer') visualizer!: RoutingVisualizerComponent;

  getMeta(providerKey?: string) {
    return providerMeta(providerKey || 'anthropic');
  }

  onAgentSelected(providerKey: string): void {
    const mapping: Record<string, string> = {
      anthropic: 'complex',
      openai: 'simple_plus',
      google: 'medium',
      ollama: 'simple'
    };
    this.forceTier.set(mapping[providerKey] || 'medium');
  }

  submit(): void {
    const promptText = this.prompt().trim();
    if (!promptText) return;

    this.loading.set(true);
    this.error.set(null);
    this.finalMeta.set(null);
    this.streamingText.set('');
    this.isStreaming.set(false);
    this.liveComplexity.set(0);
    this.detectedSignals.set([]);

    this.setPhase('launching', '🚀', 'Dispatching prompt to neural core…');
    this.visualizer.startThinking();

    this.api.streamCompletion({
      prompt: promptText,
      force_tier: this.forceTier()
    }).subscribe({
      next: (event: StreamEvent) => {
        this.zone.run(() => this.handleStreamEvent(event));
      },
      error: (err) => {
        this.zone.run(() => {
          this.error.set(err?.message ?? 'Stream failed.');
          this.loading.set(false);
          this.visualizer.reset();
        });
      },
      complete: () => {
        this.zone.run(() => {
          this.loading.set(false);
          this.isStreaming.set(false);
        });
      }
    });
  }

  private async handleStreamEvent(event: StreamEvent): Promise<void> {
    switch (event.event) {
      case 'classified':
        this.liveComplexity.set(event.complexity_score ?? 0);
        this.detectedSignals.set(event.detected_signals ?? []);
        this.setPhase('classifying', '🧠', `Complexity: ${event.complexity_score?.toFixed(1)}/10 — ${event.tier}`);
        break;

      case 'routing':
        this.activeProvider.set(event.provider ?? 'anthropic');
        this.setPhase('routing', '⚡', `Routing to ${event.provider} (${event.model})`);
        // Kick off the visualizer animation in parallel
        this.visualizer.play(event.tier ?? '', event.provider ?? '', event.complexity_score ?? 0);
        break;

      case 'computing':
        this.setPhase('computing', '⚙️', `${event.provider} generating response…`);
        break;

      case 'token':
        if (!this.isStreaming()) {
          this.isStreaming.set(true);
          this.setPhase('streaming', '📡', 'Streaming response tokens…');
        }
        this.streamingText.update(t => t + (event.text ?? ''));
        break;

      case 'done':
        this.isStreaming.set(false);
        this.loading.set(false);
        const meta: FinalMeta = {
          id: event.id ?? 0,
          tier: event.tier ?? '',
          provider: event.provider ?? '',
          model: event.model ?? '',
          input_tokens: event.input_tokens ?? 0,
          output_tokens: event.output_tokens ?? 0,
          cost_usd: event.cost_usd ?? 0,
          latency_ms: event.latency_ms ?? 0,
          savings_usd: event.savings_usd ?? 0,
          savings_percent: event.savings_percent ?? 0,
          classification_reasoning: event.classification_reasoning ?? '',
          status: event.status ?? '',
          complexity_score: event.complexity_score ?? 0,
          detected_signals: event.detected_signals ?? []
        };
        this.finalMeta.set(meta);
        this.animateCounters(meta);
        break;

      case 'error':
        this.error.set(event.detail ?? 'Unknown error');
        this.loading.set(false);
        this.visualizer.reset();
        break;
    }
  }

  private setPhase(phase: string, emoji: string, label: string): void {
    this.phaseEmoji.set(emoji);
    this.phaseLabel.set(label);
    this.phaseDetail.set(`Phase: ${phase}`);
  }

  copyResponse(): void {
    const text = this.streamingText();
    if (text) {
      navigator.clipboard.writeText(text);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    }
  }

  private animateCounters(meta: FinalMeta): void {
    const obj = { tokensIn: 0, tokensOut: 0, cost: 0, latency: 0 };
    gsap.to(obj, {
      tokensIn: meta.input_tokens,
      tokensOut: meta.output_tokens,
      cost: meta.cost_usd,
      latency: meta.latency_ms,
      duration: 1.2,
      ease: 'power3.out',
      onUpdate: () => {
        this.zone.run(() => {
          this.animTokensIn.set(Math.round(obj.tokensIn));
          this.animTokensOut.set(Math.round(obj.tokensOut));
          this.animCost.set(obj.cost);
          this.animLatency.set(obj.latency);
        });
      }
    });
  }
}
