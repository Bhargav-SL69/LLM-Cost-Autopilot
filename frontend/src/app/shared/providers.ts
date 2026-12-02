export interface ProviderMeta {
  key: string;
  label: string;
  initial: string;
  accent: string;
  glow: string;
  border: string;
  text: string;
  bg: string;
  creatureName: string;
  creatureTitle: string;
  creatureColor: string;
  creatureSecondary: string;
  mascotQuote: string;
}

export const PROVIDER_META: Record<string, ProviderMeta> = {
  anthropic: {
    key: 'anthropic',
    label: 'Anthropic',
    initial: 'A',
    accent: '#f97316',
    glow: 'rgba(249, 115, 22, 0.65)',
    border: 'border-orange-500/40',
    text: 'text-orange-400',
    bg: 'bg-orange-500/10',
    creatureName: 'Clawdy',
    creatureTitle: 'Bouncy Terracotta Mascot',
    creatureColor: '#f97316',
    creatureSecondary: '#ea580c',
    mascotQuote: 'Deep reasoning is my jam! Routing high-complexity logic here.'
  },
  openai: {
    key: 'openai',
    label: 'OpenAI',
    initial: 'O',
    accent: '#10b981',
    glow: 'rgba(16, 185, 129, 0.65)',
    border: 'border-emerald-500/40',
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    creatureName: 'Sparks',
    creatureTitle: 'Cybernetic Emerald Mech',
    creatureColor: '#10b981',
    creatureSecondary: '#34d399',
    mascotQuote: 'Laser-focused precision and rapid execution locked.'
  },
  google: {
    key: 'google',
    label: 'Google',
    initial: 'G',
    accent: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.65)',
    border: 'border-blue-500/40',
    text: 'text-blue-400',
    bg: 'bg-blue-500/10',
    creatureName: 'Astra',
    creatureTitle: 'Prismatic Nebula Sprite',
    creatureColor: '#60a5fa',
    creatureSecondary: '#8b5cf6',
    mascotQuote: 'Vast multi-modal horizons with million-token recall!'
  },
  ollama: {
    key: 'ollama',
    label: 'Ollama',
    initial: 'L',
    accent: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.65)',
    border: 'border-purple-500/40',
    text: 'text-purple-400',
    bg: 'bg-purple-500/10',
    creatureName: 'Paca',
    creatureTitle: 'Pixel Cyber Alpaca',
    creatureColor: '#c084fc',
    creatureSecondary: '#f59e0b',
    mascotQuote: 'Zero cloud cost, 100% private, hyper-speed local processing!'
  }
};

export const PROVIDER_LIST: ProviderMeta[] = [
  PROVIDER_META['anthropic'],
  PROVIDER_META['openai'],
  PROVIDER_META['google'],
  PROVIDER_META['ollama']
];

export function providerMeta(key: string): ProviderMeta {
  return (
    PROVIDER_META[key] ?? {
      key,
      label: key,
      initial: key.charAt(0).toUpperCase(),
      accent: '#9ca3af',
      glow: 'rgba(156, 163, 175, 0.4)',
      border: 'border-white/20',
      text: 'text-white/70',
      bg: 'bg-white/5',
      creatureName: 'Bot',
      creatureTitle: 'Neural Agent',
      creatureColor: '#9ca3af',
      creatureSecondary: '#6b7280',
      mascotQuote: 'Processing query with optimal cost arbitrage.'
    }
  );
}
