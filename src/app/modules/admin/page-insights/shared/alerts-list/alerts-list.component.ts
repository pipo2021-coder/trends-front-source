import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Alert } from '../../page-insights.models';

@Component({
  selector: 'app-alerts-list',
  imports: [CommonModule],
  templateUrl: './alerts-list.component.html',
})
export class AlertsListComponent {
  @Input({ required: true }) alerts!: Alert[];

  // missing_data suele venir en decenas (ej. 50 páginas de Instagram sin externalId resuelto) —
  // se colapsa por defecto para no ahogar las alertas realmente accionables (spike/drop/viral).
  showAllMissingData = false;

  private readonly labels: Record<Alert['type'], string> = {
    spike: 'Pico de engagement',
    drop: 'Caída de seguidores',
    viral: 'Post viral',
    missing_data: 'Sin datos',
  };
  private readonly colors: Record<Alert['type'], string> = {
    spike: 'text-emerald-500',
    drop: 'text-red-500',
    viral: 'text-amber-400',
    missing_data: 'text-slate-400',
  };

  get actionableAlerts(): Alert[] {
    return this.alerts.filter((a) => a.type !== 'missing_data');
  }

  get missingDataAlerts(): Alert[] {
    return this.alerts.filter((a) => a.type === 'missing_data');
  }

  toggleMissingData(): void {
    this.showAllMissingData = !this.showAllMissingData;
  }

  label(type: Alert['type']): string {
    return this.labels[type];
  }

  colorClass(type: Alert['type']): string {
    return this.colors[type];
  }
}
