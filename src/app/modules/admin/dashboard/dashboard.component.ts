import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { ShortNumberPipe } from '@fuse/pipes/short-number.pipe';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import {
  NgApexchartsModule,
  ApexChart,
  ApexNonAxisChartSeries,
  ApexLegend,
} from 'ng-apexcharts';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { DashboardService } from './dashboard.service';

export interface DashboardKpis {
  activeScrapers: number;
  totalDatasets: number;
  activeTrends: number;
  activeCrons: number;
}

export interface SentimentBreakdown {
  labels: string[];
  series: number[];
  colors: string[];
}

export interface TopTrendRow {
  tema_principal: string;
  palabra_clave: string;
  sentimiento: string;
  datasets_number: number;
  scraperId: string;
  scraperName: string;
}

export interface ScraperRow {
  id: string;
  name: string;
  datasets: number;
  activeTrends: number;
  cronjob: boolean;
  lastRunAt: number | null;
}

export interface TopAuthorRow {
  id: string;
  nickName: string;
  name: string;
  avatar: string;
  profileUrl: string;
  verified: boolean;
  fans: number;
  posts: number;
  totalPlayCount: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, NgxSkeletonLoaderModule, MatCardModule, MatIcon, NgApexchartsModule, RouterLink, ShortNumberPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  dashboardService = inject(DashboardService);
  router = inject(Router);
  private readonly _fuseConfirmationService = inject(FuseConfirmationService);

  loadingMain = false;
  mainError = false;
  kpis: DashboardKpis | null = null;

  sentiment: SentimentBreakdown | null = null;
  topTrends: TopTrendRow[] = [];
  scraperRows: ScraperRow[] = [];

  topAuthors: TopAuthorRow[] = [];
  loadingAuthors = false;
  authorsError = false;
  sentimentChart: ApexChart = { type: 'donut', height: 280, fontFamily: 'inherit' };
  sentimentLegend: ApexLegend = { position: 'bottom', fontWeight: 600 };
  get sentimentSeries(): ApexNonAxisChartSeries {
    return this.sentiment?.series ?? [];
  }

  private readonly placeholderAvatar =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#334155"/><circle cx="20" cy="16" r="7" fill="#94a3b8"/><path d="M6 35c1.5-8.5 8.5-13 14-13s12.5 4.5 14 13" fill="#94a3b8"/></svg>',
    );

  private readonly sentimentColors: Record<string, string> = {
    ENOJO: '#ef4444',
    PREOCUPACION: '#f59e0b',
    ALEGRIA: '#10b981',
    POSITIVO: '#10b981',
    HUMOR: '#a855f7',
    INFORMATIVO: '#64748b',
    NEUTRAL: '#64748b',
  };
  private readonly defaultSentimentColor = '#94a3b8';

  ngOnInit(): void {
    this.loadMain();
    this.loadTopAuthors();
  }

  loadMain(): void {
    this.loadingMain = true;
    this.dashboardService.getScrapersDashboard().subscribe({
      next: (res) => {
        this.kpis = this.computeKpis(res.scrapers, res.datasets, res.trends);
        this.sentiment = this.buildSentimentBreakdown(res.trends);
        this.topTrends = this.buildTopTrends(res.scrapers, res.trends);
        this.scraperRows = this.buildScraperRows(res.scrapers, res.datasets, res.trends);
        this.loadingMain = false;
        if (res.scrapers.length === 0) {
          this.promptCreateScraper();
        }
      },
      error: () => {
        this.mainError = true;
        this.loadingMain = false;
      },
    });
  }

  computeKpis(scrapers: any[], datasets: number[], trends: any[][]): DashboardKpis {
    return {
      activeScrapers: scrapers.length,
      totalDatasets: datasets.reduce((sum, count) => sum + (count || 0), 0),
      activeTrends: trends.reduce((sum, t) => sum + (t?.length || 0), 0),
      activeCrons: scrapers.filter((s) => s?.cronjob).length,
    };
  }

  buildSentimentBreakdown(trends: any[][]): SentimentBreakdown {
    const counts = new Map<string, number>();
    trends.flat().forEach((t: any) => {
      const key = t?.sentimiento || 'SIN CLASIFICAR';
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    const labels = Array.from(counts.keys());
    return {
      labels,
      series: Array.from(counts.values()),
      colors: labels.map((l) => this.sentimentColors[l] || this.defaultSentimentColor),
    };
  }

  buildTopTrends(scrapers: any[], trends: any[][], limit = 10): TopTrendRow[] {
    const rows: TopTrendRow[] = [];
    trends.forEach((scraperTrends, i) => {
      const scraper = scrapers[i];
      (scraperTrends || []).forEach((t: any) => {
        rows.push({
          tema_principal: t.tema_principal,
          palabra_clave: t.palabra_clave,
          sentimiento: t.sentimiento,
          datasets_number: t.datasets_number || 0,
          scraperId: scraper?._id,
          scraperName: scraper?.name || 'Buscador',
        });
      });
    });
    return rows.sort((a, b) => b.datasets_number - a.datasets_number).slice(0, limit);
  }

  rankColor(index: number): string {
    if (index === 0) return '#f59e0b';
    if (index === 1) return '#94a3b8';
    if (index === 2) return '#ea580c';
    return '#6366f1';
  }

  buildScraperRows(scrapers: any[], datasets: number[], trends: any[][]): ScraperRow[] {
    return scrapers.map((s, i) => ({
      id: s._id,
      name: s.name,
      datasets: datasets[i] || 0,
      activeTrends: trends[i]?.length || 0,
      cronjob: !!s.cronjob,
      lastRunAt: s.lastRunAt ?? null,
    }));
  }

  getSafeImageUrl(url: string): string {
    if (!url) return this.placeholderAvatar;
    return `https://images.weserv.nl/?url=${encodeURIComponent(url.trim())}&output=jpg`;
  }

  mapTopAuthors(raw: any[]): TopAuthorRow[] {
    return (raw || []).map((a) => ({
      id: a._id,
      nickName: a.nickName || a.name || 'Desconocido',
      name: a.name,
      avatar: a.avatar,
      profileUrl: a.profileUrl,
      verified: !!a.verified,
      fans: a.fans || 0,
      posts: a.posts || 0,
      totalPlayCount: a.totalPlayCount || 0,
    }));
  }

  loadTopAuthors(): void {
    this.loadingAuthors = true;
    this.dashboardService.getTopAuthors().subscribe({
      next: (res) => {
        this.topAuthors = this.mapTopAuthors(res);
        this.loadingAuthors = false;
      },
      error: () => {
        this.authorsError = true;
        this.loadingAuthors = false;
      },
    });
  }

  private promptCreateScraper(): void {
    const dialogRef = this._fuseConfirmationService.open({
      title: 'No se encontró ningún buscador activo',
      message: 'Crea un nuevo buscador para comenzar.',
      icon: {
        show: true,
        name: 'heroicons_outline:plus',
        color: 'primary',
      },
      actions: {
        confirm: { show: true, label: 'Crear', color: 'primary' },
        cancel: { show: false, label: 'Cancel' },
      },
      dismissible: true,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === 'confirmed') {
        this.router.navigate(['/scraper']);
      }
    });
  }
}
