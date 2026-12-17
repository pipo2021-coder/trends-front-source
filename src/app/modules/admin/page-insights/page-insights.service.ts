// src/app/modules/admin/page-insights/page-insights.service.ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
import {
  GlobalSummary,
  GlobalHistoryEntry,
  PageMetrics,
  TopPost,
  RegionAggregate,
  MediaOutlet,
  MediaOutletSummary,
  MediaOutletHistoryEntry,
  Page,
  PageHistorySnapshot,
  PagePost,
  ForecastResponse,
} from './page-insights.models';

@Injectable({ providedIn: 'root' })
export class PageInsightsService {
  private httpClient = inject(HttpClient);
  private readonly base = environment.apiurl + '/page-insights';

  getGlobalSummary(date?: string): Observable<GlobalSummary | null> {
    return this.httpClient.get<GlobalSummary | null>(`${this.base}/global/summary`, {
      params: date ? { date } : {},
    });
  }

  getGlobalHistory(from: string, to: string): Observable<GlobalHistoryEntry[]> {
    return this.httpClient.get<GlobalHistoryEntry[]>(`${this.base}/global/history`, {
      params: { from, to },
    });
  }

  getGlobalRanking(metric: 'growth' | 'engagement', platform: string = 'all'): Observable<PageMetrics[]> {
    return this.httpClient.get<PageMetrics[]>(`${this.base}/global/ranking`, {
      params: { metric, platform },
    });
  }

  getTopPosts(limit = 10, from?: string, to?: string): Observable<TopPost[]> {
    const params: Record<string, string> = { limit: String(limit) };
    if (from) params['from'] = from;
    if (to) params['to'] = to;
    return this.httpClient.get<TopPost[]>(`${this.base}/global/top-posts`, { params });
  }

  getByRegion(): Observable<RegionAggregate[]> {
    return this.httpClient.get<RegionAggregate[]>(`${this.base}/global/by-region`);
  }

  getForecast(): Observable<ForecastResponse> {
    return this.httpClient.get<ForecastResponse>(`${this.base}/global/forecast`);
  }

  getMediaOutlets(): Observable<MediaOutlet[]> {
    return this.httpClient.get<MediaOutlet[]>(`${this.base}/media-outlets`);
  }

  getMediaOutlet(id: string): Observable<MediaOutlet> {
    return this.httpClient.get<MediaOutlet>(`${this.base}/media-outlets/${id}`);
  }

  getMediaOutletSummary(id: string, date?: string): Observable<MediaOutletSummary | null> {
    return this.httpClient.get<MediaOutletSummary | null>(`${this.base}/media-outlets/${id}/summary`, {
      params: date ? { date } : {},
    });
  }

  getMediaOutletHistory(id: string, from: string, to: string): Observable<MediaOutletHistoryEntry[]> {
    return this.httpClient.get<MediaOutletHistoryEntry[]>(`${this.base}/media-outlets/${id}/history`, {
      params: { from, to },
    });
  }

  getPages(): Observable<Page[]> {
    return this.httpClient.get<Page[]>(`${this.base}/pages`);
  }

  getPage(id: string): Observable<Page> {
    return this.httpClient.get<Page>(`${this.base}/pages/${id}`);
  }

  getPageHistory(id: string, from?: string, to?: string): Observable<PageHistorySnapshot[]> {
    const params: Record<string, string> = {};
    if (from) params['from'] = from;
    if (to) params['to'] = to;
    return this.httpClient.get<PageHistorySnapshot[]>(`${this.base}/pages/${id}/history`, { params });
  }

  getPagePosts(
    id: string,
    opts: { limit?: number; sort?: 'views'; from?: string; to?: string } = {},
  ): Observable<PagePost[]> {
    const params: Record<string, string> = {};
    if (opts.limit) params['limit'] = String(opts.limit);
    if (opts.sort) params['sort'] = opts.sort;
    if (opts.from) params['from'] = opts.from;
    if (opts.to) params['to'] = opts.to;
    return this.httpClient.get<PagePost[]>(`${this.base}/pages/${id}/posts`, { params });
  }
}
