// src/app/modules/admin/page-insights/global/page-insights-global.component.ts
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import {
  NgApexchartsModule,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexPlotOptions,
  ApexLegend,
  ApexDataLabels,
  ApexTooltip,
} from 'ng-apexcharts';
import { PageInsightsService } from '../page-insights.service';
import {
  GlobalSummary,
  GlobalHistoryEntry,
  PageMetrics,
  TopPost,
  RegionAggregate,
  Page,
  MediaOutlet,
  ForecastResponse,
} from '../page-insights.models';
import { KpiCardComponent } from '../shared/kpi-card/kpi-card.component';
import { GrowthChartComponent, GrowthChartSeries } from '../shared/growth-chart/growth-chart.component';
import { RankListComponent, RankListItem } from '../shared/rank-list/rank-list.component';
import { PagesTableComponent, PagesTableRow, PagesTableTotals } from '../shared/pages-table/pages-table.component';
import { AlertsListComponent } from '../shared/alerts-list/alerts-list.component';
import { ComingSoonCardComponent } from '../shared/coming-soon-card/coming-soon-card.component';
import { PlatformStatusPillsComponent, PlatformStatus } from '../shared/platform-status-pills/platform-status-pills.component';
import { DeltaBadgeComponent } from '../shared/delta-badge/delta-badge.component';
import { ForecastChartComponent } from '../shared/forecast-chart/forecast-chart.component';
import { PageAvatarComponent } from '../shared/page-avatar/page-avatar.component';
import { PLATFORM_COLORS, platformLabel, buildPostUrl } from '../shared/platform.util';
import { sumDeltaMetrics, averageDeltaMetrics } from '../shared/metrics.util';

@Component({
  selector: 'app-page-insights-global',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    NgxSkeletonLoaderModule,
    NgApexchartsModule,
    KpiCardComponent,
    GrowthChartComponent,
    RankListComponent,
    PagesTableComponent,
    AlertsListComponent,
    ComingSoonCardComponent,
    PlatformStatusPillsComponent,
    DeltaBadgeComponent,
    ForecastChartComponent,
    PageAvatarComponent,
  ],
  templateUrl: './page-insights-global.component.html',
  styleUrl: './page-insights-global.component.scss',
})
export class PageInsightsGlobalComponent implements OnInit {
  private readonly service = inject(PageInsightsService);

  selectedDate: string | null = null;

  loadingSummary = false;
  summaryError = false;
  summary: GlobalSummary | null = null;

  loadingHistory = false;
  historyError = false;
  rawHistory: GlobalHistoryEntry[] = [];

  loadingRanking = false;
  rankingError = false;
  rawRanking: PageMetrics[] = [];

  loadingTopPosts = false;
  topPostsError = false;
  rawTopPosts: TopPost[] = [];

  loadingRegion = false;
  regionError = false;
  rawRegion: RegionAggregate[] = [];

  loadingForecast = false;
  forecastError = false;
  forecast: ForecastResponse | null = null;

  loadingPages = false;
  pagesError = false;
  pages: Page[] = [];

  loadingMediaOutlets = false;
  mediaOutletsError = false;
  mediaOutlets: MediaOutlet[] = [];

  regionChart: ApexChart = { type: 'bar', height: 220, stacked: true, toolbar: { show: false }, fontFamily: 'inherit' };
  // Barras apiladas por plataforma: un label por segmento (Facebook grande + TikTok chico +
  // Instagram en 0) se pisa y termina flotando fuera de su barra — se desactiva y se deja el
  // detalle exacto para el tooltip al pasar el mouse.
  regionPlotOptions: ApexPlotOptions = { bar: { borderRadius: 4 } };
  regionDataLabels: ApexDataLabels = { enabled: false };
  regionTooltip: ApexTooltip = { theme: 'dark', shared: true, intersect: false };
  regionLegend: ApexLegend = { show: true, labels: { colors: '#8b92aa' }, fontSize: '12px' };

  ngOnInit(): void {
    this.loadSummary();
    this.loadHistory();
    this.loadRanking();
    this.loadTopPosts();
    this.loadByRegion();
    this.loadForecast();
    this.loadPages();
    this.loadMediaOutlets();
  }

  onDateChange(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loadingSummary = true;
    this.summaryError = false;
    this.service.getGlobalSummary(this.selectedDate || undefined).subscribe({
      next: (res) => {
        this.summary = res;
        this.loadingSummary = false;
      },
      error: () => {
        this.summaryError = true;
        this.loadingSummary = false;
      },
    });
  }

  loadHistory(): void {
    this.loadingHistory = true;
    this.historyError = false;
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 21);
    this.service.getGlobalHistory(from.toISOString().slice(0, 10), to.toISOString().slice(0, 10)).subscribe({
      next: (res) => {
        this.rawHistory = res;
        this.loadingHistory = false;
      },
      error: () => {
        this.historyError = true;
        this.loadingHistory = false;
      },
    });
  }

  loadRanking(): void {
    this.loadingRanking = true;
    this.rankingError = false;
    this.service.getGlobalRanking('growth').subscribe({
      next: (res) => {
        this.rawRanking = res;
        this.loadingRanking = false;
      },
      error: () => {
        this.rankingError = true;
        this.loadingRanking = false;
      },
    });
  }

  loadTopPosts(): void {
    this.loadingTopPosts = true;
    this.topPostsError = false;
    this.service.getTopPosts(10).subscribe({
      next: (res) => {
        this.rawTopPosts = res;
        this.loadingTopPosts = false;
      },
      error: () => {
        this.topPostsError = true;
        this.loadingTopPosts = false;
      },
    });
  }

  loadByRegion(): void {
    this.loadingRegion = true;
    this.regionError = false;
    this.service.getByRegion().subscribe({
      next: (res) => {
        this.rawRegion = res;
        this.loadingRegion = false;
      },
      error: () => {
        this.regionError = true;
        this.loadingRegion = false;
      },
    });
  }

  loadForecast(): void {
    this.loadingForecast = true;
    this.forecastError = false;
    this.service.getForecast().subscribe({
      next: (res) => {
        this.forecast = res;
        this.loadingForecast = false;
      },
      error: () => {
        this.forecastError = true;
        this.loadingForecast = false;
      },
    });
  }

  loadPages(): void {
    this.loadingPages = true;
    this.pagesError = false;
    this.service.getPages().subscribe({
      next: (res) => {
        this.pages = res;
        this.loadingPages = false;
      },
      error: () => {
        this.pagesError = true;
        this.loadingPages = false;
      },
    });
  }

  loadMediaOutlets(): void {
    this.loadingMediaOutlets = true;
    this.mediaOutletsError = false;
    this.service.getMediaOutlets().subscribe({
      next: (res) => {
        this.mediaOutlets = res;
        this.loadingMediaOutlets = false;
      },
      error: () => {
        this.mediaOutletsError = true;
        this.loadingMediaOutlets = false;
      },
    });
  }

  get mediaOutletIdByPage(): Map<string, string> {
    return new Map(this.pages.map((p) => [p._id, p.mediaOutletId]));
  }

  // El nombre de página del backend (`by_page[].name`) cae a `handleOrUrl` (URL cruda) cuando
  // `Page.name` es null — que es el caso de casi todas las páginas sembradas. El nombre del medio
  // (`MediaOutlet.name`, ej. "Soy Paceño") siempre está poblado y es el que se usa en toda otra
  // vista (tabla de nivel 1), así que se prioriza acá también para el ticker y el ranking.
  get mediaOutletNameByPage(): Map<string, string> {
    const outletNameById = new Map(this.mediaOutlets.map((o) => [o._id, o.name]));
    return new Map(
      this.pages.map((p) => [p._id, outletNameById.get(p.mediaOutletId) ?? p.name ?? platformLabel(p.platform)]),
    );
  }

  // El avatar vive en MediaOutlet (compartido entre sus redes), no en Page — se resuelve acá
  // igual que mediaOutletNameByPage, en vez de depender de by_page[].avatar del backend.
  get mediaOutletAvatarByPage(): Map<string, string | null> {
    const outletAvatarById = new Map(this.mediaOutlets.map((o) => [o._id, o.avatarBase64]));
    return new Map(this.pages.map((p) => [p._id, outletAvatarById.get(p.mediaOutletId) ?? null]));
  }

  get historyCategories(): string[] {
    return this.rawHistory.map((h) => new Date(h.date).toLocaleDateString('es-BO', { day: '2-digit', month: 'short' }));
  }

  get historySeries(): GrowthChartSeries[] {
    return PLATFORM_COLORS.filter((p) => this.rawHistory.some((h) => h.by_platform[p.key])).map((p) => ({
      name: platformLabel(p.key),
      color: p.color,
      data: this.rawHistory.map((h) => h.by_platform[p.key]?.followers.value ?? null),
    }));
  }

  get rankingItems(): RankListItem[] {
    const outletByPage = this.mediaOutletIdByPage;
    const nameByPage = this.mediaOutletNameByPage;
    const avatarByPage = this.mediaOutletAvatarByPage;
    return this.rawRanking.slice(0, 10).map((p) => ({
      id: p.page_id,
      title: nameByPage.get(p.page_id) ?? p.name,
      subtitle: platformLabel(p.platform),
      avatarUrl: avatarByPage.get(p.page_id) ?? null,
      platform: p.platform,
      valueLabel: p.followers.value !== null ? `${p.followers.value.toLocaleString('es-BO')} seg.` : 'Sin dato',
      deltaMetric: p.followers,
      routerLink: outletByPage.has(p.page_id) ? ['/page-insights/medios', outletByPage.get(p.page_id)] : undefined,
    }));
  }

  get tickerItems(): RankListItem[] {
    return [...this.rankingItems, ...this.rankingItems];
  }

  get topPostsItems(): RankListItem[] {
    const pageById = new Map(this.pages.map((p) => [p._id, p]));
    const nameByPage = this.mediaOutletNameByPage;
    const avatarByPage = this.mediaOutletAvatarByPage;
    return this.rawTopPosts.map((post) => {
      const page = pageById.get(post.pageId);
      return {
        id: post.postId,
        title: post.description || post.platformPostId,
        subtitle: nameByPage.get(post.pageId) ?? post.pageName ?? '—',
        avatarUrl: avatarByPage.get(post.pageId) ?? null,
        platform: page?.platform,
        valueLabel: post.views !== null ? `${(post.views / 1000).toFixed(1)}K vistas` : 'Sin dato',
        // permalinkUrl es el link real (Facebook/Instagram) — hoy /global/top-posts todavía no lo
        // devuelve (ver docs/backend-requests-page-insights-frontend.md #8), así que esto sigue
        // cayendo en buildPostUrl() hasta que el backend lo agregue.
        href: post.permalinkUrl ?? (page ? buildPostUrl(page.platform, page.handleOrUrl, post.platformPostId, page.externalId) : undefined),
      };
    });
  }

  get regionSeries(): ApexAxisChartSeries {
    return PLATFORM_COLORS.filter((p) => this.rawRegion.some((r) => r.by_platform?.[p.key])).map((p) => ({
      name: platformLabel(p.key),
      color: p.color,
      data: this.rawRegion.map((r) => r.by_platform?.[p.key]?.followers.value ?? 0),
    }));
  }

  get regionXaxis(): ApexXAxis {
    return { categories: this.rawRegion.map((r) => r.region) };
  }

  // Una fila por medio (no por red): agrupa las páginas/redes de cada MediaOutlet y agrega sus
  // métricas, así "Soy Paceño" aparece una sola vez aunque tenga 3-4 redes. El click lleva al
  // dashboard de nivel 2 de ese medio, que sí lista sus redes una por una.
  get pagesTableRows(): PagesTableRow[] {
    const byPageMetrics = new Map((this.summary?.by_page ?? []).map((p) => [p.page_id, p]));
    return this.mediaOutlets
      .map((outlet) => {
        const outletPages = this.pages.filter((p) => p.mediaOutletId === outlet._id);
        const outletMetrics = outletPages.map((p) => byPageMetrics.get(p._id));
        const platforms = [...new Set(outletPages.map((p) => p.platform))];
        return {
          id: outlet._id,
          name: outlet.name,
          platform: platforms.join(','),
          avatarUrl: outlet.avatarBase64,
          region: outlet.region,
          followers: sumDeltaMetrics(outletMetrics.map((m) => m?.followers)),
          impressions: sumDeltaMetrics(outletMetrics.map((m) => m?.impressions)),
          engagementRate: averageDeltaMetrics(outletMetrics.map((m) => m?.engagement_rate)),
          postsCount: sumDeltaMetrics(outletMetrics.map((m) => m?.posts_count)),
          routerLink: ['/page-insights/medios', outlet._id],
        };
      })
      .sort((a, b) => (b.followers.value ?? 0) - (a.followers.value ?? 0));
  }

  // Total de la red: son exactamente los mismos agregados que ya trae el summary global (KPI
  // row), reutilizados acá como fila de cierre de la tabla — no hace falta recalcular nada.
  get pagesTableTotals(): PagesTableTotals | undefined {
    if (!this.summary) return undefined;
    return {
      followers: this.summary.global.followers,
      impressions: this.summary.global.impressions,
      engagementRate: this.summary.global.engagement_rate,
      postsCount: this.summary.global.posts_count,
    };
  }

  get platformStatuses(): PlatformStatus[] {
    const missingDataPageIds = new Set((this.summary?.alerts ?? []).filter((a) => a.type === 'missing_data').map((a) => a.pageId));
    return ['facebook', 'instagram', 'tiktok']
      .map((platform) => {
        const platformPages = this.pages.filter((p) => p.platform === platform);
        return {
          platform,
          activeCount: platformPages.filter((p) => p.active).length,
          totalCount: platformPages.length,
          hasMissingData: platformPages.some((p) => missingDataPageIds.has(p._id)),
        };
      })
      .filter((s) => s.totalCount > 0);
  }
}
