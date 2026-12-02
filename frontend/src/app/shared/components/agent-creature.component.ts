import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { providerMeta } from '../providers';

export type CreatureState = 'idle' | 'targeted' | 'computing' | 'returning' | 'celebrate';

@Component({
  selector: 'app-agent-creature',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="creature-wrapper relative flex flex-col items-center select-none"
      [class.creature--targeted]="state() === 'targeted'"
      [class.creature--computing]="state() === 'computing'"
      [class.creature--returning]="state() === 'returning'"
      [class.creature--celebrate]="state() === 'celebrate'"
      [style.--accent]="meta().accent"
      [style.--glow]="meta().glow"
      (mouseenter)="hovered.set(true)"
      (mouseleave)="hovered.set(false)"
    >
      <!-- Speech bubble on hover or state change -->
      @if (hovered() || state() === 'computing' || state() === 'targeted') {
        <div
          class="speech-bubble absolute -top-11 z-30 flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-lg backdrop-blur-md transition-all duration-200"
          [style.background]="'rgba(15, 19, 28, 0.92)'"
          [style.border]="'1px solid ' + meta().accent"
          [style.color]="meta().accent"
        >
          <span class="inline-block h-1.5 w-1.5 rounded-full animate-ping" [style.background]="meta().accent"></span>
          {{ bubbleText() }}
        </div>
      }

      <!-- Ambient Glow Behind Creature -->
      <div
        class="creature-aura pointer-events-none absolute -inset-3 rounded-full blur-xl transition-all duration-500"
        [style.background]="meta().accent"
        [style.opacity]="glowOpacity()"
      ></div>

      <!-- The Miniature Creature SVG Container -->
      <div
        class="creature-body relative flex items-center justify-center transition-transform duration-300"
        [style.width.px]="size()"
        [style.height.px]="size()"
      >
        <svg
          [attr.viewBox]="'0 0 100 100'"
          class="h-full w-full overflow-visible"
        >
          <!-- CLAUDE: The Iconic Orange Claude Code Mascot Creature -->
          @if (provider() === 'anthropic') {
            <g class="clawdy-group">
              <!-- Shadow -->
              <ellipse cx="50" cy="94" rx="22" ry="5" fill="rgba(0,0,0,0.35)" class="creature-shadow" />

              <!-- Antenna with pulsing ember spark -->
              <g class="clawdy-antenna">
                <path d="M50 30 Q50 18 54 13" fill="none" stroke="#ea580c" stroke-width="3" stroke-linecap="round" />
                <circle cx="54" cy="12" r="4.5" fill="#f97316" class="antenna-spark" />
                <circle cx="54" cy="12" r="2" fill="#fff" />
              </g>

              <!-- Little Springy Animated Bouncing Legs -->
              <g class="clawdy-legs">
                <!-- Left Leg -->
                <g class="clawdy-leg clawdy-leg-left">
                  <path d="M40 76 Q38 86 36 90" fill="none" stroke="#c2410c" stroke-width="5" stroke-linecap="round" />
                  <!-- Foot -->
                  <ellipse cx="34" cy="90" rx="6" ry="3.5" fill="#9a3412" />
                </g>
                <!-- Right Leg -->
                <g class="clawdy-leg clawdy-leg-right">
                  <path d="M60 76 Q62 86 64 90" fill="none" stroke="#c2410c" stroke-width="5" stroke-linecap="round" />
                  <!-- Foot -->
                  <ellipse cx="66" cy="90" rx="6" ry="3.5" fill="#9a3412" />
                </g>
              </g>

              <!-- Little arms -->
              <g class="clawdy-arms">
                <path d="M26 56 Q18 60 22 66" fill="none" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round" class="clawdy-arm-left" />
                <path d="M74 56 Q82 60 78 66" fill="none" stroke="#ea580c" stroke-width="4.5" stroke-linecap="round" class="clawdy-arm-right" />
              </g>

              <!-- Main Squishy Terracotta Body -->
              <g class="clawdy-torso">
                <defs>
                  <radialGradient id="clawdyGrad" cx="42%" cy="40%" r="55%">
                    <stop offset="0%" stop-color="#fb923c" />
                    <stop offset="60%" stop-color="#f97316" />
                    <stop offset="100%" stop-color="#c2410c" />
                  </radialGradient>
                </defs>
                <!-- Main Body Capsule -->
                <rect x="25" y="28" width="50" height="52" rx="25" fill="url(#clawdyGrad)" />

                <!-- Soft Belly Patch -->
                <ellipse cx="50" cy="58" rx="17" ry="16" fill="#fdba74" opacity="0.65" />

                <!-- Cute Expressive Eyes -->
                <g class="clawdy-eyes">
                  <!-- Left Eye -->
                  <circle cx="41" cy="46" r="6.5" fill="#ffffff" />
                  <circle cx="42" cy="46" r="3.5" fill="#1c1917" class="clawdy-pupil" />
                  <circle cx="43.5" cy="44" r="1.5" fill="#ffffff" />

                  <!-- Right Eye -->
                  <circle cx="59" cy="46" r="6.5" fill="#ffffff" />
                  <circle cx="60" cy="46" r="3.5" fill="#1c1917" class="clawdy-pupil" />
                  <circle cx="61.5" cy="44" r="1.5" fill="#ffffff" />

                  <!-- Blushing cheeks -->
                  <ellipse cx="32" cy="54" rx="3" ry="2" fill="#ef4444" opacity="0.45" />
                  <ellipse cx="68" cy="54" rx="3" ry="2" fill="#ef4444" opacity="0.45" />

                  <!-- Mouth -->
                  <path d="M46 54 Q50 58 54 54" fill="none" stroke="#7c2d12" stroke-width="2" stroke-linecap="round" />
                </g>

                <!-- Computing Gears / Sparks when computing -->
                @if (state() === 'computing') {
                  <g class="clawdy-thinking-sparks">
                    <circle cx="28" cy="22" r="3" fill="#fef08a" class="spark-particle-1" />
                    <circle cx="72" cy="20" r="2.5" fill="#fb923c" class="spark-particle-2" />
                    <path d="M48 8 L52 14 L49 14 L53 20" stroke="#fef08a" stroke-width="2" fill="none" />
                  </g>
                }
              </g>
            </g>
          }

          <!-- OPENAI: "Sparks" The Cybernetic Emerald Mech Creature -->
          @if (provider() === 'openai') {
            <g class="sparks-group">
              <!-- Shadow -->
              <ellipse cx="50" cy="94" rx="20" ry="4.5" fill="rgba(0,0,0,0.35)" class="creature-shadow" />

              <!-- Anti-Gravity Hover Ion Jets -->
              <g class="sparks-thrusters">
                <path d="M38 76 L34 88 L42 88 Z" fill="#10b981" class="ion-flame ion-flame-1" />
                <path d="M62 76 L58 88 L66 88 Z" fill="#10b981" class="ion-flame ion-flame-2" />
                <ellipse cx="38" cy="88" rx="4" ry="1.5" fill="#34d399" />
                <ellipse cx="62" cy="88" rx="4" ry="1.5" fill="#34d399" />
              </g>

              <!-- Rotating Satellite Drone Ring -->
              <g class="sparks-ring">
                <ellipse cx="50" cy="50" rx="42" ry="14" fill="none" stroke="#10b981" stroke-width="1.8" stroke-dasharray="8 6" opacity="0.75" />
                <!-- Orbiting Satellite Node -->
                <circle cx="16" cy="50" r="3.5" fill="#34d399" class="orbit-satellite" />
                <circle cx="84" cy="50" r="2.5" fill="#059669" />
              </g>

              <!-- Spherical Mech Chassis -->
              <g class="sparks-body">
                <defs>
                  <radialGradient id="sparksGrad" cx="40%" cy="35%" r="60%">
                    <stop offset="0%" stop-color="#334155" />
                    <stop offset="65%" stop-color="#1e293b" />
                    <stop offset="100%" stop-color="#0f172a" />
                  </radialGradient>
                </defs>
                <!-- Body Shell -->
                <circle cx="50" cy="50" r="28" fill="url(#sparksGrad)" stroke="#10b981" stroke-width="2.5" />

                <!-- Digital Visor Screen -->
                <rect x="30" y="38" width="40" height="20" rx="10" fill="#022c22" stroke="#059669" stroke-width="1.5" />

                <!-- Cyber Visor Eye (Matrix Scan / Target) -->
                @if (state() === 'targeted' || state() === 'computing') {
                  <!-- Targeting HUD Eye -->
                  <g class="sparks-hud-eye">
                    <circle cx="50" cy="48" r="6" fill="none" stroke="#34d399" stroke-width="1.5" />
                    <circle cx="50" cy="48" r="2.5" fill="#34d399" />
                    <line x1="42" y1="48" x2="58" y2="48" stroke="#34d399" stroke-width="1" />
                    <line x1="50" y1="40" x2="50" y2="56" stroke="#34d399" stroke-width="1" />
                  </g>
                } @else {
                  <!-- Friendly Cyber Visor Iris -->
                  <g class="sparks-idle-visor">
                    <rect x="36" y="45" width="28" height="6" rx="3" fill="#10b981" class="visor-pulse" />
                    <circle cx="44" cy="48" r="2" fill="#fff" />
                    <circle cx="56" cy="48" r="2" fill="#fff" />
                  </g>
                }

                <!-- Antenna / Node -->
                <line x1="50" y1="22" x2="50" y2="12" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" />
                <circle cx="50" cy="11" r="3.5" fill="#34d399" class="antenna-spark" />
              </g>
            </g>
          }

          <!-- GOOGLE: "Astra" The Prismatic Nebula Celestial Creature -->
          @if (provider() === 'google') {
            <g class="astra-group">
              <!-- Shadow -->
              <ellipse cx="50" cy="94" rx="20" ry="4" fill="rgba(0,0,0,0.35)" class="creature-shadow" />

              <!-- Flowing Celestial Aurora Wisps/Tail -->
              <g class="astra-tail">
                <path d="M42 68 Q36 82 46 90" fill="none" stroke="#8b5cf6" stroke-width="4" stroke-linecap="round" opacity="0.8" class="aurora-wisp-1" />
                <path d="M50 72 Q54 86 50 92" fill="none" stroke="#06b6d4" stroke-width="5" stroke-linecap="round" opacity="0.85" class="aurora-wisp-2" />
                <path d="M58 68 Q64 82 56 90" fill="none" stroke="#3b82f6" stroke-width="4" stroke-linecap="round" opacity="0.8" class="aurora-wisp-3" />
              </g>

              <!-- Celestial 3D Ring Orbital -->
              <g class="astra-orbit">
                <ellipse cx="50" cy="48" rx="40" ry="12" fill="none" stroke="url(#geminiOrbitGrad)" stroke-width="2" transform="rotate(-18 50 48)" />
                <circle cx="16" cy="42" r="3" fill="#67e8f9" class="orbit-star" />
                <circle cx="84" cy="54" r="2.5" fill="#a855f7" />
              </g>

              <defs>
                <linearGradient id="geminiOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#38bdf8" />
                  <stop offset="50%" stop-color="#818cf8" />
                  <stop offset="100%" stop-color="#c084fc" />
                </linearGradient>
                <radialGradient id="nebulaBodyGrad" cx="45%" cy="40%" r="55%">
                  <stop offset="0%" stop-color="#60a5fa" />
                  <stop offset="45%" stop-color="#6366f1" />
                  <stop offset="100%" stop-color="#4c1d95" />
                </radialGradient>
              </defs>

              <!-- Main Nebula Sprite Head -->
              <g class="astra-head">
                <circle cx="50" cy="48" r="26" fill="url(#nebulaBodyGrad)" stroke="#38bdf8" stroke-width="2" />

                <!-- Floating Internal 4-Pointed Gemini Star -->
                <path
                  d="M50 32 C50 40 42 48 34 48 C42 48 50 56 50 64 C50 56 58 48 66 48 C58 48 50 40 50 32 Z"
                  fill="#ffffff"
                  opacity="0.9"
                  class="gemini-inner-star"
                />

                <!-- Celestial Starry Eyes -->
                <circle cx="43" cy="46" r="3" fill="#ffffff" />
                <circle cx="57" cy="46" r="3" fill="#ffffff" />
                <circle cx="43" cy="46" r="1.5" fill="#38bdf8" />
                <circle cx="57" cy="46" r="1.5" fill="#38bdf8" />

                <!-- Cute Star Floaties -->
                <polygon points="50,16 52,21 57,21 53,24 55,29 50,26 45,29 47,24 43,21 48,21" fill="#fde047" class="star-float" />
              </g>
            </g>
          }

          <!-- OLLAMA: "Paca" The Pixel Cyber Alpaca/Llama Creature -->
          @if (provider() === 'ollama') {
            <g class="paca-group">
              <!-- Shadow -->
              <ellipse cx="50" cy="94" rx="22" ry="4.5" fill="rgba(0,0,0,0.35)" class="creature-shadow" />

              <!-- Cyber Hooves (Four Trotters) -->
              <g class="paca-feet">
                <rect x="34" y="80" width="6" height="12" rx="3" fill="#7e22ce" class="paca-leg-1" />
                <rect x="42" y="82" width="6" height="10" rx="3" fill="#9333ea" class="paca-leg-2" />
                <rect x="52" y="82" width="6" height="10" rx="3" fill="#9333ea" class="paca-leg-3" />
                <rect x="60" y="80" width="6" height="12" rx="3" fill="#7e22ce" class="paca-leg-4" />
                <!-- Neon Sneaker Soles -->
                <rect x="33" y="90" width="8" height="3" rx="1.5" fill="#f59e0b" />
                <rect x="41" y="90" width="8" height="3" rx="1.5" fill="#f59e0b" />
                <rect x="51" y="90" width="8" height="3" rx="1.5" fill="#f59e0b" />
                <rect x="59" y="90" width="8" height="3" rx="1.5" fill="#f59e0b" />
              </g>

              <!-- Fluffy Cyber Wool Body -->
              <g class="paca-body">
                <defs>
                  <linearGradient id="pacaWoolGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#c084fc" />
                    <stop offset="70%" stop-color="#9333ea" />
                    <stop offset="100%" stop-color="#6b21a8" />
                  </linearGradient>
                </defs>
                <!-- Body Cloud -->
                <ellipse cx="50" cy="68" rx="22" ry="16" fill="url(#pacaWoolGrad)" />
                <circle cx="36" cy="64" r="10" fill="url(#pacaWoolGrad)" />
                <circle cx="64" cy="64" r="10" fill="url(#pacaWoolGrad)" />
                <circle cx="50" cy="60" r="11" fill="url(#pacaWoolGrad)" />

                <!-- Tiny Wiggling Tail -->
                <ellipse cx="27" cy="66" rx="5" ry="4" fill="#d8b4fe" class="paca-tail" />

                <!-- Fluffy Neck -->
                <path d="M52 64 L54 38 L68 38 L66 64 Z" fill="url(#pacaWoolGrad)" />

                <!-- Cybernetic Twitchy Ears -->
                <polygon points="53,30 49,15 56,22" fill="#c084fc" stroke="#f59e0b" stroke-width="1.5" class="paca-ear-left" />
                <polygon points="63,30 67,15 60,22" fill="#c084fc" stroke="#f59e0b" stroke-width="1.5" class="paca-ear-right" />

                <!-- Cute Alpaca Head -->
                <circle cx="58" cy="34" r="13" fill="#d8b4fe" />

                <!-- Snout / Muzzle -->
                <ellipse cx="64" cy="37" rx="7" ry="5.5" fill="#fde68a" />
                <circle cx="65" cy="36" r="1" fill="#78350f" />
                <circle cx="68" cy="36" r="1" fill="#78350f" />
                <path d="M65 39 Q67 41 68 39" stroke="#78350f" stroke-width="1" fill="none" />

                <!-- Retro Pixel Cyber-Visor / Sunglasses -->
                <g class="paca-visor">
                  <rect x="52" y="29" width="16" height="7" rx="2" fill="#18181b" stroke="#f59e0b" stroke-width="1.5" />
                  <!-- Pixel eyes inside shades -->
                  @if (state() === 'computing') {
                    <text x="54" y="35" font-size="5" fill="#34d399" font-family="monospace" font-weight="bold">>></text>
                  } @else if (state() === 'targeted') {
                    <text x="54" y="35" font-size="5" fill="#f59e0b" font-family="monospace" font-weight="bold">!!</text>
                  } @else {
                    <text x="54" y="35" font-size="5" fill="#c084fc" font-family="monospace" font-weight="bold">^^</text>
                  }
                </g>
              </g>
            </g>
          }
        </svg>
      </div>

      <!-- Miniature Creature Label and Role -->
      <div class="mt-1 flex flex-col items-center">
        <span
          class="text-xs font-bold tracking-tight transition-colors"
          [style.color]="state() !== 'idle' ? meta().accent : 'rgba(255,255,255,0.85)'"
        >
          {{ meta().creatureName }}
        </span>
        <span class="text-[10px] uppercase tracking-wider text-white/40">
          {{ meta().label }}
        </span>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-block;
      }

      /* Global Squash, Bob & Breathe for Creatures */
      .creature-body {
        transform-origin: bottom center;
        animation: creature-breathe 3.4s ease-in-out infinite;
      }

      .creature-shadow {
        animation: shadow-scale 3.4s ease-in-out infinite;
        transform-origin: 50% 94%;
      }

      @keyframes creature-breathe {
        0%, 100% {
          transform: translateY(0) scale(1, 1);
        }
        50% {
          transform: translateY(-4px) scale(1.02, 0.98);
        }
      }

      @keyframes shadow-scale {
        0%, 100% {
          transform: scale(1);
          opacity: 0.35;
        }
        50% {
          transform: scale(0.85);
          opacity: 0.2;
        }
      }

      /* CLAUDE (Clawdy Mascot) Animations */
      .clawdy-legs {
        transform-origin: 50% 76%;
      }
      .clawdy-leg-left {
        animation: leg-pedal-left 3.4s ease-in-out infinite;
        transform-origin: 40% 76%;
      }
      .clawdy-leg-right {
        animation: leg-pedal-right 3.4s ease-in-out infinite;
        transform-origin: 60% 76%;
      }
      .antenna-spark {
        animation: spark-glow 1.8s ease-in-out infinite alternate;
      }
      @keyframes leg-pedal-left {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(-6deg); }
      }
      @keyframes leg-pedal-right {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(6deg); }
      }
      @keyframes spark-glow {
        from { transform: scale(0.9); opacity: 0.8; }
        to { transform: scale(1.3); opacity: 1; filter: drop-shadow(0 0 6px var(--accent)); }
      }

      /* Targeted State (Jumping & Cheering) */
      .creature--targeted .creature-body {
        animation: creature-jump 0.6s ease-in-out infinite alternate;
      }
      @keyframes creature-jump {
        0% { transform: translateY(0) scale(1.08, 0.94); }
        100% { transform: translateY(-14px) scale(0.96, 1.06); }
      }

      /* Computing State (Hyper Activity) */
      .creature--computing .creature-body {
        animation: creature-hyper 0.25s linear infinite alternate;
      }
      @keyframes creature-hyper {
        0% { transform: translateY(-6px) rotate(-2deg); }
        100% { transform: translateY(-10px) rotate(2deg); }
      }

      /* Sparks Thrusters & Satellite */
      .sparks-ring {
        transform-origin: 50% 50%;
        animation: ring-spin 6s linear infinite;
      }
      .orbit-satellite {
        animation: sat-pulse 1.4s ease-in-out infinite;
      }
      .ion-flame {
        animation: flame-flicker 0.2s ease-in-out infinite alternate;
      }
      @keyframes ring-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes flame-flicker {
        0% { transform: scaleY(0.85); opacity: 0.7; }
        100% { transform: scaleY(1.2); opacity: 1; filter: drop-shadow(0 0 8px #10b981); }
      }

      /* Astra Cosmic Tail & Star */
      .aurora-wisp-1 { animation: wisp-sway 2.4s ease-in-out infinite alternate; }
      .aurora-wisp-2 { animation: wisp-sway 2.8s ease-in-out infinite alternate-reverse; }
      .aurora-wisp-3 { animation: wisp-sway 2.2s ease-in-out infinite alternate; }
      .gemini-inner-star {
        transform-origin: 50% 48%;
        animation: star-swirl 8s linear infinite;
      }
      @keyframes star-swirl {
        0% { transform: rotate(0deg) scale(0.9); }
        50% { transform: rotate(180deg) scale(1.1); }
        100% { transform: rotate(360deg) scale(0.9); }
      }
      @keyframes wisp-sway {
        from { transform: rotate(-5deg); }
        to { transform: rotate(5deg); }
      }

      /* Paca Hooves & Tail */
      .paca-leg-1 { animation: hoof-trot 0.6s ease-in-out infinite alternate; transform-origin: 37% 80%; }
      .paca-leg-4 { animation: hoof-trot 0.6s ease-in-out infinite alternate-reverse; transform-origin: 63% 80%; }
      .paca-tail { animation: tail-wag 0.8s ease-in-out infinite alternate; transform-origin: 27% 66%; }
      .paca-ear-left { animation: ear-twitch 2.8s ease-in-out infinite; transform-origin: 53% 30%; }
      .paca-ear-right { animation: ear-twitch 3.2s ease-in-out infinite; transform-origin: 63% 30%; }
      @keyframes hoof-trot {
        0% { transform: translateY(0); }
        100% { transform: translateY(-4px); }
      }
      @keyframes tail-wag {
        from { transform: rotate(-10deg); }
        to { transform: rotate(15deg); }
      }
      @keyframes ear-twitch {
        0%, 90%, 100% { transform: rotate(0deg); }
        94% { transform: rotate(-12deg); }
        98% { transform: rotate(8deg); }
      }

      /* Speech bubble entrance */
      .speech-bubble {
        animation: bubble-pop 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      @keyframes bubble-pop {
        0% { opacity: 0; transform: translateY(6px) scale(0.85); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
    `
  ]
})
export class AgentCreatureComponent {
  readonly provider = input<string>('anthropic');
  readonly state = input<CreatureState>('idle');
  readonly size = input<number>(76);

  readonly hovered = signal(false);

  readonly meta = computed(() => providerMeta(this.provider()));

  readonly glowOpacity = computed(() => {
    switch (this.state()) {
      case 'targeted':
        return 0.55;
      case 'computing':
        return 0.75;
      case 'returning':
        return 0.85;
      case 'celebrate':
        return 0.9;
      default:
        return this.hovered() ? 0.4 : 0.15;
    }
  });

  readonly bubbleText = computed(() => {
    const s = this.state();
    const meta = this.meta();
    if (s === 'targeted') {
      return `Targeted! ${meta.creatureName} selected`;
    }
    if (s === 'computing') {
      return `${meta.creatureName} computing response…`;
    }
    if (s === 'returning') {
      return `Sending response stream!`;
    }
    if (s === 'celebrate') {
      return `Done! High quality response!`;
    }
    // Hovered text
    switch (this.provider()) {
      case 'anthropic':
        return `I'm Clawdy! Ready for reasoning ✦`;
      case 'openai':
        return `Sparks online! Precise & rapid ⚡`;
      case 'google':
        return `Astra here! 1M context horizon 🌌`;
      case 'ollama':
        return `Paca ready! 100% Free & Private 🦙`;
      default:
        return `${meta.creatureName} online!`;
    }
  });
}
