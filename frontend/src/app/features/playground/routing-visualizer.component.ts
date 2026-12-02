import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  QueryList,
  ViewChild,
  ViewChildren,
  output,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import gsap from 'gsap';

import { AgentCreatureComponent, CreatureState } from '../../shared/components/agent-creature.component';
import { PROVIDER_LIST, ProviderMeta, providerMeta } from '../../shared/providers';

export type VisualizerPhase =
  | 'idle'
  | 'launching'
  | 'classifying'
  | 'routing'
  | 'computing'
  | 'returning'
  | 'done';

interface PedestalPos {
  x: number;
  y: number;
}

const PEDESTAL_POSITIONS: PedestalPos[] = [
  { x: 80, y: 20 }, // Top-Right: Anthropic (Clawdy)
  { x: 80, y: 80 }, // Bottom-Right: OpenAI (Sparks)
  { x: 20, y: 80 }, // Bottom-Left: Google (Astra)
  { x: 20, y: 20 }  // Top-Left: Ollama (Paca)
];

@Component({
  selector: 'app-routing-visualizer',
  standalone: true,
  imports: [CommonModule, AgentCreatureComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #stage class="visualizer-stage relative flex flex-col items-center gap-2 py-4 select-none">
      <!-- SVG Highway Energy Canvases -->
      <svg class="pointer-events-none absolute inset-0 h-full w-full overflow-visible z-0">
        <defs>
          <!-- Chromatic Beam Glow Filter -->
          <filter id="higgsBeamGlow" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="5" result="blur1" />
            <feGaussianBlur stdDeviation="2" result="blur2" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="blur2" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <!-- Core Radial Glow -->
          <radialGradient id="coreGlowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#7c5cff" stop-opacity="0.4" />
            <stop offset="70%" stop-color="#3b82f6" stop-opacity="0.1" />
            <stop offset="100%" stop-color="transparent" />
          </radialGradient>
        </defs>

        <!-- Ambient Idle Energy Highways connecting Core to Agents -->
        @for (line of idleLines(); track line.key) {
          <!-- Base Track -->
          <path
            [attr.d]="line.d"
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            stroke-width="1.5"
          />
          <!-- Flowing Particle Track -->
          <path
            [attr.d]="line.d"
            fill="none"
            [attr.stroke]="line.color"
            stroke-width="1.5"
            stroke-dasharray="6 12"
            class="ambient-beam-pulse"
            opacity="0.35"
          />
        }

        <!-- Prompt to Core Idle Track -->
        <path
          #promptToCorePath
          fill="none"
          stroke="rgba(124, 92, 255, 0.25)"
          stroke-width="1.5"
          stroke-dasharray="6 8"
          class="ambient-beam-pulse"
        />

        <!-- Forward Routing Laser Beam (Prompt -> Core -> Creature) -->
        <path
          #forwardBeam
          fill="none"
          stroke-width="3.5"
          opacity="0"
          filter="url(#higgsBeamGlow)"
          [attr.stroke]="activeColor()"
          stroke-linecap="round"
        />

        <!-- Return Highway Laser Beam (Creature -> Response Chamber) -->
        <path
          #returnBeam
          fill="none"
          stroke-width="3.5"
          opacity="0"
          filter="url(#higgsBeamGlow)"
          [attr.stroke]="activeColor()"
          stroke-linecap="round"
        />

        <!-- Traveling Thought Crystal (Forward Packet) -->
        <g #packetGroup opacity="0" filter="url(#higgsBeamGlow)">
          <circle #packetOuter r="8" [attr.fill]="activeColor()" opacity="0.4" />
          <circle #packetCore r="4" fill="#ffffff" />
        </g>

        <!-- Returning Response Data Stream Packets -->
        @for (dot of returnPackets; track $index) {
          <circle
            #returnDot
            r="4.5"
            opacity="0"
            filter="url(#higgsBeamGlow)"
            [attr.fill]="activeColor()"
          />
        }
      </svg>

      <!-- TOP: Holographic Prompt Origin Shard -->
      <div
        #promptNode
        class="prompt-shard relative z-10 flex items-center gap-3 rounded-full border border-white/20 bg-surface-900/90 px-6 py-2.5 shadow-2xl backdrop-blur-xl transition-all"
        [class.prompt-shard--active]="phase() === 'launching' || phase() === 'classifying'"
      >
        <div class="relative flex h-3 w-3">
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/80"></span>
          <span class="relative inline-flex h-3 w-3 rounded-full bg-accent"></span>
        </div>
        <div class="flex flex-col">
          <span class="text-xs font-bold uppercase tracking-widest text-white/90">
            Prompt Origin Shard
          </span>
          <span class="text-[10px] text-white/40">
            {{ promptStatusText() }}
          </span>
        </div>
        <div class="rounded-full bg-accent/20 px-2.5 py-0.5 text-[10px] font-semibold text-accent-glow">
          ✦ Live Feed
        </div>
      </div>

      <!-- MIDDLE: The Higgsfield Holographic Neural Arena -->
      <div class="relative aspect-square w-full max-w-[480px] my-2">
        <!-- Ambient Radial Core Glow -->
        <div class="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.22)_0%,transparent_70%)] blur-2xl"></div>

        <!-- Higgsfield Concentric Holographic Radar Rings -->
        <div class="hologram-ring hologram-ring-outer absolute inset-[6%] rounded-full border border-dashed border-white/10"></div>
        <div class="hologram-ring hologram-ring-mid absolute inset-[18%] rounded-full border border-dashed border-accent/25"></div>
        <div class="hologram-ring hologram-ring-inner absolute inset-[28%] rounded-full border border-white/10"></div>

        <!-- Radar Sweeper Beam -->
        <div class="absolute inset-[18%] overflow-hidden rounded-full pointer-events-none">
          <div class="radar-sweeper absolute inset-0"></div>
        </div>

        <!-- CENTER: The Autonomous Neural Classifier Hub -->
        <div
          #coreNode
          class="quantum-core absolute left-1/2 top-1/2 z-20 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-accent/60 bg-surface-950/95 p-2 text-center shadow-2xl backdrop-blur-2xl transition-all duration-300"
          [class.quantum-core--active]="phase() === 'classifying' || phase() === 'routing'"
        >
          <!-- Spinning Holographic Border Indicator -->
          <div class="core-orbit-ring absolute -inset-1.5 rounded-full border border-dashed border-accent/50 animate-spin-slow"></div>

          <!-- Pulsing Status Dot -->
          <div class="flex items-center gap-1.5 mb-1">
            <span class="relative flex h-2 w-2">
              <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/80"></span>
              <span class="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
            </span>
            <span class="text-[10px] font-bold uppercase tracking-wider text-accent-glow">
              Neural Router
            </span>
          </div>

          <!-- Dynamic Tier / State Readout -->
          @if (phase() === 'classifying') {
            <span class="text-[11px] font-semibold text-white/90 animate-pulse">
              Classifying…
            </span>
            <span class="text-[9px] text-white/40">heuristic engine</span>
          } @else if (tier()) {
            <span class="text-xs font-black tracking-tight text-white capitalize">
              {{ tier() }}
            </span>
            <span class="text-[9px] font-semibold text-accent-glow">
              Complexity {{ complexityScore().toFixed(1) }}/10
            </span>
          } @else {
            <span class="text-xs font-semibold text-white/50">
              Ready
            </span>
            <span class="text-[9px] text-white/30">Scanning for input</span>
          }
        </div>

        <!-- CORNERS: The 4 Miniature Creature Agent Pedestals -->
        @for (p of providers; track p.key; let i = $index) {
          <div
            #agentPedestal
            [attr.data-provider]="p.key"
            [style.left.%]="pedestalPositions[i].x"
            [style.top.%]="pedestalPositions[i].y"
            class="pedestal-wrap absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-300 hover:scale-105"
            (click)="selectAgent.emit(p.key)"
          >
            <!-- Pedestal Floating Platform Glass Card -->
            <div
              #pedestalCard
              [style.--accent]="p.accent"
              [style.--glow]="p.glow"
              class="pedestal-card flex flex-col items-center rounded-3xl border border-white/10 bg-surface-900/80 p-3 shadow-glass backdrop-blur-xl transition-all duration-300"
              [class.pedestal--active]="activeProvider() === p.key"
            >
              <!-- Miniature Creature Component with Active State -->
              <app-agent-creature
                [provider]="p.key"
                [state]="getCreatureState(p.key)"
                [size]="68"
              />
            </div>
          </div>
        }
      </div>

      <!-- BOTTOM: Response Chamber Intake Beacon (Return Target) -->
      <div
        #responseBeacon
        class="response-intake relative z-10 flex items-center gap-2 rounded-full border border-white/15 bg-surface-900/90 px-5 py-2 text-xs font-medium text-white/70 shadow-glass transition-all"
        [class.response-intake--receiving]="phase() === 'returning'"
      >
        <span class="h-2 w-2 rounded-full" [style.background]="activeColor()"></span>
        <span>
          @if (phase() === 'returning') {
            <span class="text-accent-glow animate-pulse">Streaming Response Packets In…</span>
          } @else if (phase() === 'done') {
            <span class="text-emerald-400">Response Delivered ✓</span>
          } @else {
            <span>Response Chamber Ready</span>
          }
        </span>
      </div>
    </div>
  `,
  styles: [
    `
      .visualizer-stage {
        perspective: 1000px;
      }

      /* Holographic Rings */
      @keyframes spin-cw {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes spin-ccw {
        from { transform: rotate(360deg); }
        to { transform: rotate(0deg); }
      }

      .hologram-ring-outer {
        animation: spin-cw 36s linear infinite;
      }
      .hologram-ring-mid {
        animation: spin-ccw 24s linear infinite;
      }
      .hologram-ring-inner {
        animation: spin-cw 18s linear infinite;
      }

      /* Radar Sweeper */
      .radar-sweeper {
        background: conic-gradient(
          from 0deg,
          transparent 0deg,
          rgba(124, 92, 255, 0.3) 25deg,
          transparent 50deg
        );
        animation: spin-cw 4.5s linear infinite;
      }

      /* Quantum Core */
      .quantum-core {
        box-shadow: 0 0 35px rgba(124, 92, 255, 0.25), inset 0 0 20px rgba(124, 92, 255, 0.2);
      }
      .quantum-core--active {
        box-shadow: 0 0 50px rgba(124, 92, 255, 0.6), inset 0 0 30px rgba(124, 92, 255, 0.4);
        border-color: #a855f7;
      }

      .animate-spin-slow {
        animation: spin-cw 14s linear infinite;
      }

      /* Pedestal Card Active Glow */
      .pedestal--active {
        border-color: var(--accent) !important;
        box-shadow: 0 0 30px 4px var(--glow), inset 0 0 15px rgba(255, 255, 255, 0.08);
        transform: scale(1.12);
      }

      /* Flowing Ambient Energy */
      @keyframes beam-travel {
        to {
          stroke-dashoffset: -36;
        }
      }
      .ambient-beam-pulse {
        animation: beam-travel 1.4s linear infinite;
      }

      .prompt-shard--active {
        border-color: #a855f7;
        box-shadow: 0 0 30px rgba(124, 92, 255, 0.5);
      }

      .response-intake--receiving {
        border-color: var(--accent, #10b981);
        box-shadow: 0 0 30px var(--glow, rgba(16, 185, 129, 0.5));
      }
    `
  ]
})
export class RoutingVisualizerComponent implements AfterViewInit {
  readonly providers = PROVIDER_LIST;
  readonly pedestalPositions = PEDESTAL_POSITIONS;
  readonly returnPackets = [0, 1, 2, 3, 4];

  readonly selectAgent = output<string>();

  readonly phase = signal<VisualizerPhase>('idle');
  readonly tier = signal<string | null>(null);
  readonly complexityScore = signal<number>(1.0);
  readonly activeProvider = signal<string | null>(null);
  readonly idleLines = signal<{ key: string; d: string; color: string }[]>([]);

  readonly activeColor = signal<string>('#7c5cff');

  @ViewChild('stage') private stageRef!: ElementRef<HTMLDivElement>;
  @ViewChild('promptNode') private promptRef!: ElementRef<HTMLDivElement>;
  @ViewChild('coreNode') private coreRef!: ElementRef<HTMLDivElement>;
  @ViewChild('responseBeacon') private responseBeaconRef!: ElementRef<HTMLDivElement>;

  @ViewChild('promptToCorePath') private promptToCorePathRef!: ElementRef<SVGPathElement>;
  @ViewChild('forwardBeam') private forwardBeamRef!: ElementRef<SVGPathElement>;
  @ViewChild('returnBeam') private returnBeamRef!: ElementRef<SVGPathElement>;

  @ViewChild('packetGroup') private packetGroupRef!: ElementRef<SVGGElement>;
  @ViewChildren('returnDot') private returnDots!: QueryList<ElementRef<SVGCircleElement>>;

  @ViewChildren('agentPedestal') private agentPedestals!: QueryList<ElementRef<HTMLDivElement>>;
  @ViewChildren('pedestalCard') private pedestalCards!: QueryList<ElementRef<HTMLDivElement>>;

  ngAfterViewInit(): void {
    this.reset();
    requestAnimationFrame(() => this.computePaths());
  }

  @HostListener('window:resize')
  onResize(): void {
    this.computePaths();
  }

  getCreatureState(providerKey: string): CreatureState {
    const p = this.phase();
    const active = this.activeProvider();

    if (active === providerKey) {
      if (p === 'routing') return 'targeted';
      if (p === 'computing') return 'computing';
      if (p === 'returning') return 'returning';
      if (p === 'done') return 'celebrate';
    }
    return 'idle';
  }

  promptStatusText(): string {
    switch (this.phase()) {
      case 'launching':
        return 'Compressing prompt shard…';
      case 'classifying':
        return 'Neural core heuristic scan';
      case 'routing':
        return 'Routing along energy highway';
      case 'computing':
        return 'Model synthesis in progress';
      case 'returning':
        return 'Receiving returned tokens';
      case 'done':
        return 'Completed';
      default:
        return 'Ready for input';
    }
  }

  private computePaths(): void {
    if (!this.coreRef || !this.agentPedestals?.length || !this.promptRef) {
      return;
    }

    const core = this.centerOf(this.coreRef.nativeElement);
    const prompt = this.centerOf(this.promptRef.nativeElement);

    // Compute Prompt to Core straight line
    if (this.promptToCorePathRef) {
      this.promptToCorePathRef.nativeElement.setAttribute(
        'd',
        `M ${prompt.x} ${prompt.y} L ${core.x} ${core.y}`
      );
    }

    // Compute curved Bezier highways to each agent
    const lines = this.agentPedestals.toArray().map((ref) => {
      const key = ref.nativeElement.dataset['provider'] ?? '';
      const dest = this.centerOf(ref.nativeElement);
      // Subtle Bezier curve towards center
      const cx = (core.x + dest.x) / 2;
      const cy = (core.y + dest.y) / 2;
      const d = `M ${core.x} ${core.y} Q ${cx} ${cy} ${dest.x} ${dest.y}`;
      return { key, d, color: providerMeta(key).accent };
    });

    this.idleLines.set(lines);
  }

  reset(): void {
    this.phase.set('idle');
    this.tier.set(null);
    this.activeProvider.set(null);
    this.activeColor.set('#7c5cff');

    gsap.killTweensOf(this.promptRef?.nativeElement);
    gsap.killTweensOf(this.coreRef?.nativeElement);
    gsap.killTweensOf(this.forwardBeamRef?.nativeElement);
    gsap.killTweensOf(this.returnBeamRef?.nativeElement);
    gsap.killTweensOf(this.packetGroupRef?.nativeElement);

    if (this.forwardBeamRef) gsap.set(this.forwardBeamRef.nativeElement, { opacity: 0 });
    if (this.returnBeamRef) gsap.set(this.returnBeamRef.nativeElement, { opacity: 0 });
    if (this.packetGroupRef) gsap.set(this.packetGroupRef.nativeElement, { opacity: 0 });
    this.returnDots?.forEach((dot) => gsap.set(dot.nativeElement, { opacity: 0 }));

    if (this.coreRef) gsap.set(this.coreRef.nativeElement, { scale: 1, opacity: 1 });
    this.pedestalCards?.forEach((card) => gsap.set(card.nativeElement, { scale: 1, opacity: 1 }));
  }

  startThinking(): void {
    this.reset();
    this.phase.set('launching');

    // Holographic pulse on prompt node
    gsap.to(this.promptRef.nativeElement, {
      scale: 1.05,
      duration: 0.3,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });

    // Core scanner speed up
    gsap.to(this.coreRef.nativeElement, {
      scale: 1.08,
      duration: 0.45,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });
  }

  /**
   * Executes the full cinematic Higgsfield multi-stage animation:
   * 1. Prompt Shard compresses -> fires to Neural Core
   * 2. Neural Core scans & classifies
   * 3. Forward laser & Thought Packet shoots from Core -> Creature
   * 4. Creature catches it & computes
   * 5. Creature fires Return Stream backward into Response Chamber!
   */
  async play(
    tier: string,
    provider: string,
    complexityScore: number = 2.5
  ): Promise<void> {
    const meta = providerMeta(provider);
    this.activeColor.set(meta.accent);
    this.tier.set(tier);
    this.complexityScore.set(complexityScore);

    // Stop preliminary pulsing
    gsap.killTweensOf(this.promptRef.nativeElement);
    gsap.killTweensOf(this.coreRef.nativeElement);
    gsap.set(this.promptRef.nativeElement, { scale: 1 });
    gsap.set(this.coreRef.nativeElement, { scale: 1 });

    const pedestals = this.agentPedestals.toArray();
    const targetIdx = pedestals.findIndex((ref) => ref.nativeElement.dataset['provider'] === provider);
    const targetPedestalEl = pedestals[targetIdx]?.nativeElement;
    const targetCardEl = this.pedestalCards.toArray()[targetIdx]?.nativeElement;

    if (!targetPedestalEl || !targetCardEl) {
      this.activeProvider.set(provider);
      this.phase.set('done');
      return;
    }

    const promptPt = this.centerOf(this.promptRef.nativeElement);
    const corePt = this.centerOf(this.coreRef.nativeElement);
    const targetPt = this.centerOf(targetPedestalEl);
    const beaconPt = this.centerOf(this.responseBeaconRef.nativeElement);

    const fBeam = this.forwardBeamRef.nativeElement;
    const rBeam = this.returnBeamRef.nativeElement;
    const packet = this.packetGroupRef.nativeElement;

    // Build the Forward Path: Prompt -> Core -> Target Creature
    const forwardPathD = `M ${promptPt.x} ${promptPt.y} L ${corePt.x} ${corePt.y} Q ${(corePt.x + targetPt.x) / 2} ${(corePt.y + targetPt.y) / 2} ${targetPt.x} ${targetPt.y}`;
    fBeam.setAttribute('d', forwardPathD);

    // Build the Return Path: Target Creature -> Response Intake Beacon
    const returnPathD = `M ${targetPt.x} ${targetPt.y} Q ${(targetPt.x + beaconPt.x) / 2} ${(targetPt.y + beaconPt.y) / 2} ${beaconPt.x} ${beaconPt.y}`;
    rBeam.setAttribute('d', returnPathD);

    const fLen = fBeam.getTotalLength();
    const rLen = rBeam.getTotalLength();
    gsap.set(fBeam, { strokeDasharray: fLen, strokeDashoffset: fLen, opacity: 1 });
    gsap.set(rBeam, { strokeDasharray: rLen, strokeDashoffset: rLen, opacity: 1 });

    return new Promise<void>((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve });

      // Stage 1: Classify at Core
      tl.add(() => this.phase.set('classifying'));
      tl.to(this.coreRef.nativeElement, { scale: 1.15, duration: 0.35, ease: 'back.out(2)' });

      // Stage 2: Forward Laser Shoot & Packet Launch
      tl.add(() => {
        this.phase.set('routing');
        this.activeProvider.set(provider);
      });

      tl.to(fBeam, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' });

      // Move Thought Packet along forward path
      tl.set(packet, { opacity: 1, x: promptPt.x, y: promptPt.y }, '<');
      tl.to(packet, {
        duration: 0.55,
        ease: 'power2.inOut',
        onUpdate: function () {
          const progress = (this as any).progress();
          const point = fBeam.getPointAtLength(progress * fLen);
          gsap.set(packet, { x: point.x, y: point.y });
        }
      }, '<');

      // Stage 3: Creature Catches the Packet & Enters Computing Mode
      tl.to(packet, { opacity: 0, scale: 2, duration: 0.2 });
      tl.add(() => this.phase.set('computing'));

      // Zoom in on chosen creature card, dim inactive cards
      tl.to(targetCardEl, { scale: 1.15, duration: 0.3, ease: 'back.out(2)' }, '<');
      this.pedestalCards.forEach((c) => {
        if (c.nativeElement !== targetCardEl) {
          tl.to(c.nativeElement, { opacity: 0.35, scale: 0.92, duration: 0.3 }, '<');
        }
      });

      // Creature computes for 0.7s with active sparks
      tl.to({}, { duration: 0.7 });

      // Stage 4: RETURNING THE RESPONSE!
      // Creature fires return stream back across return highway
      tl.add(() => this.phase.set('returning'));
      tl.to(rBeam, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' });

      // Cascade return data packets along return beam into beacon
      const dots = this.returnDots.toArray();
      dots.forEach((dot, idx) => {
        tl.set(dot.nativeElement, { opacity: 1 }, `<${idx * 0.08}`);
        tl.to(
          dot.nativeElement,
          {
            duration: 0.45,
            ease: 'power1.inOut',
            onUpdate: function () {
              const p = (this as any).progress();
              const pt = rBeam.getPointAtLength(p * rLen);
              dot.nativeElement.setAttribute('cx', `${pt.x}`);
              dot.nativeElement.setAttribute('cy', `${pt.y}`);
            }
          },
          `<`
        );
        tl.to(dot.nativeElement, { opacity: 0, duration: 0.1 }, '>-0.05');
      });

      // Beacon receives returned tokens with impact wave
      tl.to(this.responseBeaconRef.nativeElement, {
        scale: 1.12,
        duration: 0.25,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out'
      });

      // Stage 5: Done!
      tl.add(() => {
        this.phase.set('done');
      });
    });
  }

  private centerOf(el: HTMLElement): { x: number; y: number } {
    const stage = this.stageRef.nativeElement.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left - stage.left + rect.width / 2,
      y: rect.top - stage.top + rect.height / 2
    };
  }
}
