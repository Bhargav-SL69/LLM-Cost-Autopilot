import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AgentInfo,
  CompletionRequest,
  CompletionResponse,
  ModelInfo,
  RequestLogOut,
  RoutingConfig,
  StatsSummary
} from './models';

export interface StreamEvent {
  event: 'classified' | 'routing' | 'computing' | 'token' | 'done' | 'error';
  // classified
  tier?: string;
  complexity_score?: number;
  detected_signals?: string[];
  reasoning?: string;
  // routing
  provider?: string;
  model?: string;
  // token
  text?: string;
  // done (same as CompletionResponse fields)
  id?: number;
  input_tokens?: number;
  output_tokens?: number;
  cost_usd?: number;
  latency_ms?: number;
  savings_usd?: number;
  savings_percent?: number;
  classification_reasoning?: string;
  status?: string;
  // error
  detail?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  createCompletion(payload: CompletionRequest): Observable<CompletionResponse> {
    return this.http.post<CompletionResponse>(`${this.baseUrl}/completions`, payload);
  }

  /**
   * SSE streaming completion. Returns an Observable that emits parsed StreamEvent objects.
   * Each event corresponds to a phase: classified → routing → computing → token* → done.
   */
  streamCompletion(payload: CompletionRequest): Observable<StreamEvent> {
    return new Observable<StreamEvent>((observer) => {
      fetch(`${this.baseUrl}/completions/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then(async (response) => {
        if (!response.ok) {
          observer.error(new Error(`HTTP ${response.status}`));
          return;
        }
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() ?? '';
          for (const block of lines) {
            const dataLine = block.trim();
            if (dataLine.startsWith('data: ')) {
              try {
                const parsed: StreamEvent = JSON.parse(dataLine.slice(6));
                observer.next(parsed);
                if (parsed.event === 'done' || parsed.event === 'error') {
                  observer.complete();
                  return;
                }
              } catch {
                // malformed chunk, skip
              }
            }
          }
        }
        observer.complete();
      }).catch((err) => observer.error(err));
    });
  }

  listModels(): Observable<ModelInfo[]> {
    return this.http.get<ModelInfo[]>(`${this.baseUrl}/models`);
  }

  getStatsSummary(): Observable<StatsSummary> {
    return this.http.get<StatsSummary>(`${this.baseUrl}/stats/summary`);
  }

  listRequests(limit = 50): Observable<RequestLogOut[]> {
    return this.http.get<RequestLogOut[]>(`${this.baseUrl}/stats/requests`, {
      params: { limit }
    });
  }

  listAgents(): Observable<AgentInfo[]> {
    return this.http.get<AgentInfo[]>(`${this.baseUrl}/agents`);
  }

  getRoutingConfig(): Observable<RoutingConfig> {
    return this.http.get<RoutingConfig>(`${this.baseUrl}/config/routing`);
  }

  updateRoutingConfig(config: RoutingConfig): Observable<RoutingConfig> {
    return this.http.put<RoutingConfig>(`${this.baseUrl}/config/routing`, config);
  }
}
