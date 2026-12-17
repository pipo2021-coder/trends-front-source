import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { ShortNumberPipe } from '@fuse/pipes/short-number.pipe';
import { DeltaMetric } from '../../page-insights.models';
import { DeltaBadgeComponent } from '../delta-badge/delta-badge.component';

@Component({
  selector: 'app-kpi-card',
  imports: [CommonModule, MatCardModule, DeltaBadgeComponent],
  templateUrl: './kpi-card.component.html',
})
export class KpiCardComponent {
  @Input({ required: true }) label!: string;
  @Input() value: number | null = null;
  @Input() valueFormat: 'number' | 'percent' | 'compact' = 'number';
  @Input() metric: DeltaMetric | null | undefined = null;
  @Input() deltaMode: 'pct' | 'abs' = 'pct';
  @Input() deltaSuffix = '';

  private readonly shortNumberPipe = new ShortNumberPipe();

  get formattedValue(): string {
    if (this.value === null || this.value === undefined) return 'Sin dato';
    if (this.valueFormat === 'percent') return `${this.value.toFixed(2)}%`;
    if (this.valueFormat === 'compact') return this.shortNumberPipe.transform(this.value);
    return this.value.toLocaleString('es-BO');
  }
}
