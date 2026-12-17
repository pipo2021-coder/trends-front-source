// src/app/modules/admin/page-insights/page-insights.models.ts

export type Trend = 'up' | 'down' | 'flat';

export interface DeltaMetric {
  value: number | null;
  delta_abs: number | null;
  delta_pct: number | null;
  trend: Trend;
}

export interface PlatformMetrics {
  followers: DeltaMetric;
  impressions: DeltaMetric;
  engagement_rate: DeltaMetric;
  // Ausente en DailyReport generados antes de esta fase (sin backfill histórico) —
  // tratar como dato faltante, nunca como 0.
  engagement_abs?: DeltaMetric;
  posts_count?: DeltaMetric;
}

export interface TopGrowthPage {
  page_id: string;
  name: string;
  delta_pct: number;
}

export interface TopEngagementPage {
  page_id: string;
  name: string;
  engagement_rate: number;
}

export interface PageMetrics {
  page_id: string;
  name: string;
  platform: string;
  avatar: string | null;
  followers: DeltaMetric;
  impressions: DeltaMetric;
  engagement_rate: DeltaMetric;
  engagement_abs?: DeltaMetric;
  posts_count?: DeltaMetric;
}

export interface Alert {
  type: 'spike' | 'drop' | 'viral' | 'missing_data';
  // camelCase acá a diferencia de by_page/global (snake_case) — así lo devuelve el backend
  // real (metrics.util.ts:detectAlerts), no es un error de tipeo.
  pageId: string;
  metric?: string;
  message: string;
}

export interface GlobalSummary {
  date: string;
  global: {
    followers: DeltaMetric;
    impressions: DeltaMetric;
    engagement_rate: DeltaMetric;
    engagement_abs?: DeltaMetric;
    posts_count?: DeltaMetric;
    top_growth_page: TopGrowthPage | null;
    top_engagement_page: TopEngagementPage | null;
  };
  by_platform: Record<string, PlatformMetrics>;
  by_page: PageMetrics[];
  alerts: Alert[];
}

export interface GlobalHistoryEntry {
  date: string;
  global: GlobalSummary['global'];
  by_platform: Record<string, PlatformMetrics>;
}

export interface TopPost {
  postId: string;
  pageId: string;
  pageName: string | null;
  pageAvatar: string | null;
  platform: string | null;
  platformPostId: string;
  description: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  publishedAt: string;
  capturedAt: string;
  // Pendiente de backend: GlobalMetricsService.topPosts() todavía no lo incluye en el mapeo
  // aunque PostMetric ya lo guarda para Facebook/Instagram (ver docs/backend-requests-page-insights-frontend.md #8).
  permalinkUrl?: string | null;
}

export interface RegionAggregate {
  region: string;
  followers: DeltaMetric;
  impressions: DeltaMetric;
  engagement_rate: DeltaMetric;
  by_platform: Record<string, PlatformMetrics>;
}

export interface ForecastPoint {
  date: string;
  value: number;
  lower: number;
  upper: number;
}

export interface ForecastSeries {
  history: { date: string; value: number }[];
  forecast: ForecastPoint[] | null;
}

export interface ForecastResponse {
  followers: ForecastSeries;
  impressions: ForecastSeries;
}

export interface MediaOutlet {
  _id: string;
  name: string;
  region: string;
  targetAudiencePrimary?: string | null;
  targetAudienceSecondary?: string | null;
  editorialLine?: string | null;
  active: boolean;
  // Foto de perfil de Facebook cacheada como data URI — una sola por medio, compartida entre
  // sus 2-4 redes (Instagram/TikTok no tienen collector de avatar propio todavía).
  avatarBase64: string | null;
}

export interface MediaOutletAggregate {
  followers: DeltaMetric;
  impressions: DeltaMetric;
  engagement_rate: DeltaMetric;
  engagement_abs: DeltaMetric;
  posts_count?: DeltaMetric;
}

export interface MediaOutletSummary {
  date: string;
  aggregate: MediaOutletAggregate;
  by_platform: Record<string, PlatformMetrics>;
}

export interface MediaOutletHistoryEntry {
  date: string;
  aggregate: MediaOutletAggregate;
  by_platform: Record<string, PlatformMetrics>;
}

export interface Page {
  _id: string;
  mediaOutletId: string;
  name: string | null;
  platform: 'facebook' | 'instagram' | 'tiktok';
  handleOrUrl: string;
  externalId: string | null;
  accountRole: string;
  active: boolean;
}

export interface PageHistorySnapshot {
  date: string;
  followers: number;
  impressions: number | null;
  reach: number | null;
  profileViews: number | null;
  engagedUsers: number | null;
  totalPosts: number | null;
  totalLikesProfile: number | null;
}

export interface PagePost {
  platformPostId: string;
  publishedAt: string;
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  description: string | null;
  capturedAt: string;
  // El backend devuelve el documento PostMetric completo (no un DTO filtrado), así que este
  // campo ya viaja en la respuesta real de GET /pages/:id/posts aunque no estuviera declarado acá
  // — Facebook e Instagram lo guardan (permalink real de la Graph API), TikTok todavía no.
  permalinkUrl?: string | null;
}
