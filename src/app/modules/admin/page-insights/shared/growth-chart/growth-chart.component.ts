import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import {
  NgApexchartsModule,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexStroke,
  ApexTooltip,
  ApexGrid,
} from 'ng-apexcharts';

export interface GrowthChartSeries {
  name: string;
  data: (number | null)[];
  color: string;
}

@Component({
  selector: 'app-growth-chart',
  imports: [NgApexchartsModule],
  templateUrl: './growth-chart.component.html',
})
export class GrowthChartComponent implements OnChanges {
  @Input({ required: true }) categories!: string[];
  @Input({ required: true }) series!: GrowthChartSeries[];
  @Input() height = 280;

  chartSeries: ApexAxisChartSeries = [];
  chartColors: string[] = [];
  chart: ApexChart = { type: 'line', height: this.height, toolbar: { show: false }, fontFamily: 'inherit' };
  xaxis: ApexXAxis = { categories: [] };
  stroke: ApexStroke = { curve: 'smooth', width: 2.5 };
  grid: ApexGrid = { borderColor: 'rgba(148,163,184,0.15)' };
  tooltip: ApexTooltip = { theme: 'dark' };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['series'] || changes['categories']) {
      this.chartSeries = this.series.map((s) => ({ name: s.name, data: s.data }));
      this.chartColors = this.series.map((s) => s.color);
      this.xaxis = { categories: this.categories };
    }
    if (changes['height']) {
      this.chart = { ...this.chart, height: this.height };
    }
  }
}
