import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { DeltaMetric } from '../../page-insights.models';

@Component({
  selector: 'app-delta-badge',
  imports: [CommonModule],
  templateUrl: './delta-badge.component.html',
})
export class DeltaBadgeComponent {
  @Input() metric: DeltaMetric | null | undefined = null;
  @Input() mode: 'pct' | 'abs' = 'pct';
  @Input() suffix = '';

  get hasData(): boolean {
    return !!this.metric && (this.metric.delta_pct !== null || this.metric.delta_abs !== null);
  }

  get arrow(): string {
    if (!this.metric) return '—';
    return this.metric.trend === 'up' ? '▲' : this.metric.trend === 'down' ? '▼' : '—';
  }

  get colorClass(): string {
    if (!this.hasData) return 'text-secondary';
    return this.metric!.trend === 'up' ? 'text-emerald-500' : this.metric!.trend === 'down' ? 'text-red-500' : 'text-secondary';
  }

  get displayValue(): string {
    if (!this.hasData) return 'Sin dato';
    const raw = this.mode === 'pct' ? this.metric!.delta_pct : this.metric!.delta_abs;
    if (raw === null || raw === undefined) return 'Sin dato';
    const abs = Math.abs(raw);
    return this.mode === 'pct' ? `${abs.toFixed(1)}%` : abs.toLocaleString('es-BO');
  }
}
