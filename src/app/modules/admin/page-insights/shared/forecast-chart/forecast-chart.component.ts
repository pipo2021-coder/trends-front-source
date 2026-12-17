// src/app/modules/admin/page-insights/shared/forecast-chart/forecast-chart.component.ts
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import {
  NgApexchartsModule,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexStroke,
  ApexTooltip,
  ApexGrid,
  ApexFill,
  ApexLegend,
  ApexDataLabels,
} from 'ng-apexcharts';
import { ForecastSeries } from '../../page-insights.models';

@Component({
  selector: 'app-forecast-chart',
  imports: [NgApexchartsModule],
  templateUrl: './forecast-chart.component.html',
})
export class ForecastChartComponent implements OnChanges {
  @Input({ required: true }) series!: ForecastSeries | null;
  @Input({ required: true }) label!: string;
  @Input() color = '#60a5fa';
  @Input() height = 220;

  chartSeries: ApexAxisChartSeries = [];
  chart: ApexChart = { type: 'line', height: this.height, toolbar: { show: false }, fontFamily: 'inherit' };
  xaxis: ApexXAxis = { categories: [] };
  // Índice 0 = histórico (línea sólida), 1 = banda de confianza (área, sin trazo), 2 = proyección
  // (línea punteada) — el patrón estándar para distinguir "dato real" de "estimado" sin agregar
  // una paleta nueva, todo en el mismo hue.
  stroke: ApexStroke = { curve: 'smooth', width: [2.5, 0, 2.5], dashArray: [0, 0, 6] };
  grid: ApexGrid = { borderColor: 'rgba(148,163,184,0.15)' };
  tooltip: ApexTooltip = { theme: 'dark' };
  fill: ApexFill = { opacity: [1, 0.18, 1] };
  legend: ApexLegend = { show: true, labels: { colors: '#8b92aa' }, fontSize: '12px' };
  dataLabels: ApexDataLabels = { enabled: false };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['series'] || changes['height']) {
      this.render();
    }
  }

  get hasHistory(): boolean {
    return !!this.series?.history?.length;
  }

  get hasForecast(): boolean {
    return !!this.series?.forecast?.length;
  }

  private dateLabel(date: string): string {
    return new Date(date).toLocaleDateString('es-BO', { day: '2-digit', month: 'short' });
  }

  private render(): void {
    const history = this.series?.history ?? [];
    const forecast = this.series?.forecast ?? [];
    const historyLen = history.length;

    this.chart = { ...this.chart, height: this.height };
    this.xaxis = {
      categories: [...history.map((h) => this.dateLabel(h.date)), ...forecast.map((f) => this.dateLabel(f.date))],
    };

    const historyData: (number | null)[] = [...history.map((h) => h.value), ...forecast.map(() => null)];

    const forecastLineData: (number | null)[] = [
      ...Array(Math.max(historyLen - 1, 0)).fill(null),
      ...(historyLen > 0 ? [history[historyLen - 1].value] : []),
      ...forecast.map((f) => f.value),
    ];

    const bandData = forecast.map((f, i) => ({ x: historyLen + i, y: [Math.round(f.lower), Math.round(f.upper)] }));

    this.chartSeries = [
      { name: `${this.label} · histórico`, type: 'line', data: historyData, color: this.color },
      { name: 'Banda de confianza', type: 'rangeArea', data: bandData, color: this.color },
      { name: `${this.label} · proyección`, type: 'line', data: forecastLineData, color: this.color },
    ] as ApexAxisChartSeries;
  }
}
