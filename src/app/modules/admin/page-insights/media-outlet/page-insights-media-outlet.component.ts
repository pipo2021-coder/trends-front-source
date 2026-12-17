// src/app/modules/admin/page-insights/media-outlet/page-insights-media-outlet.component.ts
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { forkJoin, map } from 'rxjs';
import { PageInsightsService } from '../page-insights.service';
import {
  MediaOutlet,
  MediaOutletSummary,
  MediaOutletHistoryEntry,
  Page,
  GlobalSummary,
  PagePost,
  ForecastSeries,
} from '../page-insights.models';
import { KpiCardComponent } from '../shared/kpi-card/kpi-card.component';
import { GrowthChartComponent, GrowthChartSeries } from '../shared/growth-chart/growth-chart.component';
import { RankListComponent, RankListItem } from '../shared/rank-list/rank-list.component';
import { PagesTableComponent, PagesTableRow, PagesTableTotals } from '../shared/pages-table/pages-table.component';
import { AlertsListComponent } from '../shared/alerts-list/alerts-list.component';
import { PlatformStatusPillsComponent, PlatformStatus } from '../shared/platform-status-pills/platform-status-pills.component';
import { DeltaBadgeComponent } from '../shared/delta-badge/delta-badge.component';
import { ForecastChartComponent } from '../shared/forecast-chart/forecast-chart.component';
import { PageAvatarComponent } from '../shared/page-avatar/page-avatar.component';
import { EMPTY_METRIC, PLATFORM_COLORS, platformLabel, buildPostUrl } from '../shared/platform.util';
import { sumDeltaMetrics } from '../shared/metrics.util';
import { linearForecast } from '../shared/forecast.util';

const FORECAST_HORIZON_DAYS = 7;

interface PagePostWithSource extends PagePost {
  pageId: string;
  pageName: string;
  platform: string;
  handleOrUrl: string;
  externalId: string | null;
}

@Component({
  selector: 'app-page-insights-media-outlet',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    RouterLink,
    NgxSkeletonLoaderModule,
    KpiCardComponent,
    GrowthChartComponent,
    RankListComponent,
    PagesTableComponent,
    AlertsListComponent,
    PlatformStatusPillsComponent,
    DeltaBadgeComponent,
    ForecastChartComponent,
    PageAvatarComponent,
  ],
  templateUrl: './page-insights-media-outlet.component.html',
  styleUrl: './page-insights-media-outlet.component.scss',
})
export class PageInsightsMediaOutletComponent implements OnInit {
  private readonly service = inject(PageInsightsService);
  private readonly route = inject(ActivatedRoute);

  mediaOutletId = '';
  selectedDate: string | null = null;

  loadingOutlet = false;
  outletError = false;
  outlet: MediaOutlet | null = null;

  loadingSummary = false;
  summaryError = false;
  summary: MediaOutletSummary | null = null;

  loadingGlobalSummary = false;
  globalSummaryError = false;
  globalSummary: GlobalSummary | null = null;

  loadingHistory = false;
  historyError = false;
  rawHistory: MediaOutletHistoryEntry[] = [];

  loadingPages = false;
  pagesError = false;
  pages: Page[] = [];

  loadingTopPosts = false;
  topPostsError = false;
  rawTopPosts: PagePostWithSource[] = [];

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.mediaOutletId = params['mediaOutletId'];
      this.loadOutlet();
      this.loadSummary();
      this.loadGlobalSummary();
      this.loadHistory();
      this.loadPages();
    });
  }

  onDateChange(): void {
    this.loadSummary();
    this.loadGlobalSummary();
  }

  loadOutlet(): void {
    this.loadingOutlet = true;
    this.outletError = false;
    this.service.getMediaOutlet(this.mediaOutletId).subscribe({
      next: (res) => {
        this.outlet = res;
        this.loadingOutlet = false;
      },
      error: () => {
        this.outletError = true;
        this.loadingOutlet = false;
      },
    });
  }

  loadSummary(): void {
    this.loadingSummary = true;
    this.summaryError = false;
    this.service.getMediaOutletSummary(this.mediaOutletId, this.selectedDate || undefined).subscribe({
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

  // Trae el summary global para poder sacar el detalle por red individual (by_page) y las
  // alertas de las redes de este medio — el summary de media-outlets solo da agregados por
  // plataforma (by_platform), no por red, así que para ranking/tabla/alertas por red hace falta
  // esta llamada adicional.
  loadGlobalSummary(): void {
    this.loadingGlobalSummary = true;
    this.globalSummaryError = false;
    this.service.getGlobalSummary(this.selectedDate || undefined).subscribe({
      next: (res) => {
        this.globalSummary = res;
        this.loadingGlobalSummary = false;
      },
      error: () => {
        this.globalSummaryError = true;
        this.loadingGlobalSummary = false;
      },
    });
  }

  loadHistory(): void {
    this.loadingHistory = true;
    this.historyError = false;
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - 21);
    this.service
      .getMediaOutletHistory(this.mediaOutletId, from.toISOString().slice(0, 10), to.toISOString().slice(0, 10))
      .subscribe({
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

  loadPages(): void {
    this.loadingPages = true;
    this.pagesError = false;
    this.service.getPages().subscribe({
      next: (res) => {
        this.pages = res.filter((p) => p.mediaOutletId === this.mediaOutletId);
        this.loadingPages = false;
        this.loadTopPosts();
      },
      error: () => {
        this.pagesError = true;
        this.loadingPages = false;
      },
    });
  }

  // No existe un endpoint de "top posts de un medio" — se pide el top de cada una de sus 2-4
  // redes (ya deduplicado/ordenado por el backend) y se mezclan client-side. Depende de que
  // `pages` ya haya cargado, por eso se dispara desde el éxito de loadPages().
  loadTopPosts(): void {
    if (!this.pages.length) {
      this.rawTopPosts = [];
      return;
    }
    this.loadingTopPosts = true;
    this.topPostsError = false;
    forkJoin(
      this.pages.map((page) =>
        this.service.getPagePosts(page._id, { sort: 'views', limit: 10 }).pipe(
          map((posts) =>
            posts.map((post) => ({
              ...post,
              pageId: page._id,
              pageName: page.name || page.handleOrUrl,
              platform: page.platform,
              handleOrUrl: page.handleOrUrl,
              externalId: page.externalId,
            })),
          ),
        ),
      ),
    ).subscribe({
      next: (results) => {
        this.rawTopPosts = results
          .flat()
          .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
          .slice(0, 10);
        this.loadingTopPosts = false;
      },
      error: () => {
        this.topPostsError = true;
        this.loadingTopPosts = false;
      },
    });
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

  // No hay endpoint de forecast por medio en el backend (solo global) — se corre el mismo
  // algoritmo (linearForecast, espejo exacto del backend) sobre el histórico real de 21 días que
  // ya se carga para el gráfico de crecimiento, en vez de dejarlo como "Próximamente".
  get followersForecast(): ForecastSeries {
    const history = this.rawHistory
      .map((h) => ({ date: h.date, value: h.aggregate.followers.value }))
      .filter((p): p is { date: string; value: number } => p.value !== null);
    return { history, forecast: linearForecast(history, FORECAST_HORIZON_DAYS) };
  }

  get impressionsForecast(): ForecastSeries {
    const history = this.rawHistory
      .map((h) => ({ date: h.date, value: h.aggregate.impressions.value }))
      .filter((p): p is { date: string; value: number } => p.value !== null);
    return { history, forecast: linearForecast(history, FORECAST_HORIZON_DAYS) };
  }

  get networksTableRows(): PagesTableRow[] {
    const byPageMetrics = new Map((this.globalSummary?.by_page ?? []).map((p) => [p.page_id, p]));
    // Las 2-4 redes de este medio comparten el mismo avatar (vive en MediaOutlet, no en Page).
    const avatarUrl = this.outlet?.avatarBase64 ?? null;
    return this.pages.map((page) => {
      const metrics = byPageMetrics.get(page._id);
      return {
        id: page._id,
        name: page.name || platformLabel(page.platform),
        platform: page.platform,
        avatarUrl,
        followers: metrics?.followers ?? EMPTY_METRIC,
        impressions: metrics?.impressions ?? EMPTY_METRIC,
        engagementRate: metrics?.engagement_rate ?? EMPTY_METRIC,
        postsCount: metrics?.posts_count,
        profileUrl: page.handleOrUrl,
      };
    });
  }

  // Total del medio: son los mismos agregados que ya trae el summary de media-outlets (KPI row),
  // reutilizados acá como fila de cierre de la tabla.
  get networksTableTotals(): PagesTableTotals | undefined {
    if (!this.summary) return undefined;
    // MediaOutletsService.summarizeByPage() (backend) todavía no suma posts_count en el
    // aggregate — se calcula acá sumando el mismo posts_count por página que ya usa
    // networksTableRows, en vez de esperar un cambio de backend para esto.
    const byPageMetrics = new Map((this.globalSummary?.by_page ?? []).map((p) => [p.page_id, p]));
    return {
      followers: this.summary.aggregate.followers,
      impressions: this.summary.aggregate.impressions,
      engagementRate: this.summary.aggregate.engagement_rate,
      postsCount: sumDeltaMetrics(this.pages.map((p) => byPageMetrics.get(p._id)?.posts_count)),
    };
  }

  get rankingItems(): RankListItem[] {
    const byPageMetrics = new Map((this.globalSummary?.by_page ?? []).map((p) => [p.page_id, p]));
    const avatarUrl = this.outlet?.avatarBase64 ?? null;
    return this.pages
      .map((page) => {
        const metrics = byPageMetrics.get(page._id);
        return {
          id: page._id,
          title: page.name || platformLabel(page.platform),
          subtitle: platformLabel(page.platform),
          avatarUrl,
          platform: page.platform,
          valueLabel: metrics?.followers.value != null ? `${metrics.followers.value.toLocaleString('es-BO')} seg.` : 'Sin dato',
          deltaMetric: metrics?.followers,
          href: page.handleOrUrl,
        };
      })
      .sort((a, b) => (b.deltaMetric?.delta_pct ?? -Infinity) - (a.deltaMetric?.delta_pct ?? -Infinity));
  }

  get tickerItems(): RankListItem[] {
    return [...this.rankingItems, ...this.rankingItems];
  }

  get topPostsItems(): RankListItem[] {
    const avatarUrl = this.outlet?.avatarBase64 ?? null;
    return this.rawTopPosts.map((post) => ({
      id: post.platformPostId + post.capturedAt,
      title: post.description || post.platformPostId,
      subtitle: post.pageName,
      avatarUrl,
      platform: post.platform,
      valueLabel: post.views !== null ? `${(post.views / 1000).toFixed(1)}K vistas` : 'Sin dato',
      // permalinkUrl es el link real que devuelve la Graph API (Facebook/Instagram) — buildPostUrl
      // es solo un best-effort para cuando no existe (TikTok, o reportes viejos sin el campo).
      href: post.permalinkUrl ?? buildPostUrl(post.platform, post.handleOrUrl, post.platformPostId, post.externalId),
    }));
  }

  get outletAlerts() {
    const pageIds = new Set(this.pages.map((p) => p._id));
    return (this.globalSummary?.alerts ?? []).filter((a) => pageIds.has(a.pageId));
  }

  get platformStatuses(): PlatformStatus[] {
    const missingDataPageIds = new Set(this.outletAlerts.filter((a) => a.type === 'missing_data').map((a) => a.pageId));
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
