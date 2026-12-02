export interface CompletionRequest {
  prompt: string;
  force_tier?: string | null;
  force_model?: string | null;
}

export interface CompletionResponse {
  id: number;
  tier: string;
  provider: string;
  model: string;
  response_text: string;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  latency_ms: number;
  status: string;
  savings_usd: number;
  savings_percent: number;
  complexity_score: number;
  detected_signals: string[];
  classification_reasoning: string;
}

export interface ModelInfo {
  provider: string;
  model: string;
  tier: string;
  input_cost_per_1k: number;
  output_cost_per_1k: number;
}

export interface AgentInfo {
  provider: string;
  model: string;
  tier: string;
  name: string;
  creature_type: string;
  personality: string;
  accent_color: string;
  secondary_color: string;
  status: string;
  is_local: boolean;
  quote: string;
}

export interface StatsSummary {
  total_requests: number;
  total_cost_usd: number;
  total_savings_usd: number;
  avg_latency_ms: number;
  avg_quality_score: number | null;
  requests_by_provider: Record<string, number>;
  requests_by_tier: Record<string, number>;
  cost_by_provider: Record<string, number>;
}

export interface RequestLogOut {
  id: number;
  created_at: string;
  prompt: string;
  tier: string;
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  latency_ms: number;
  status: string;
  savings_usd?: number;
  complexity_score?: number;
  quality_score: number | null;
  quality_rationale: string | null;
}

export interface TierMapping {
  provider: string;
  model: string;
}

export interface RoutingConfig {
  tiers: Record<string, TierMapping>;
}
