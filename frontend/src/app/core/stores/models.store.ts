import { Injectable, inject, signal } from '@angular/core';

import { ApiService } from '../services/api.service';
import { ModelInfo } from '../services/models';

@Injectable({ providedIn: 'root' })
export class ModelsStore {
  private readonly api = inject(ApiService);

  readonly models = signal<ModelInfo[]>([]);
  readonly loaded = signal(false);

  load(): void {
    if (this.loaded()) {
      return;
    }
    this.api.listModels().subscribe((models) => {
      this.models.set(models);
      this.loaded.set(true);
    });
  }
}
