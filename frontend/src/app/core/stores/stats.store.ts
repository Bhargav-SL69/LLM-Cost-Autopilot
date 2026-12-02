import { Injectable, inject, signal } from '@angular/core';

import { ApiService } from '../services/api.service';
import { RequestLogOut, StatsSummary } from '../services/models';

@Injectable({ providedIn: 'root' })
export class StatsStore {
  private readonly api = inject(ApiService);

  readonly summary = signal<StatsSummary | null>(null);
  readonly requests = signal<RequestLogOut[]>([]);
  readonly loading = signal(false);

  refresh(): void {
    this.loading.set(true);
    this.api.getStatsSummary().subscribe({
      next: (summary) => this.summary.set(summary),
      error: () => this.loading.set(false)
    });
    this.api.listRequests(50).subscribe({
      next: (requests) => {
        this.requests.set(requests);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
