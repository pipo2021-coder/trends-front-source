// src/app/modules/admin/page-insights/shared/platform.util.ts
import { DeltaMetric } from '../page-insights.models';

export const EMPTY_METRIC: DeltaMetric = { value: null, delta_abs: null, delta_pct: null, trend: 'flat' };

export const PLATFORM_COLORS: { key: string; color: string }[] = [
  { key: 'facebook', color: '#f2a93b' },
  { key: 'instagram', color: '#9d8cff' },
  { key: 'tiktok', color: '#45d6a6' },
];

function singlePlatformLabel(platform: string): string {
  return platform === 'facebook' ? 'Facebook' : platform === 'instagram' ? 'Instagram' : platform === 'tiktok' ? 'TikTok' : platform;
}

// Acepta también una lista separada por comas (ej. "facebook,tiktok") para filas que
// representan un medio con varias redes agrupadas, no solo una red individual.
export function platformLabel(platform: string): string {
  return platform
    .split(',')
    .map((p) => singlePlatformLabel(p.trim()))
    .join(' · ');
}

// Reconstruye la URL pública del post a partir del handle/URL de perfil de la red y el id
// nativo del post. El backend no guarda una URL de post (PostMetric no tiene ese campo) — esto
// es best-effort: confiable para TikTok (el id numérico es parte de la URL del video), razonable
// para Facebook si hay externalId (page_id) resuelto, y aproximado para Instagram (asume que
// platformPostId es el shortcode, que no siempre es el caso).
export function buildPostUrl(platform: string, handleOrUrl: string, platformPostId: string, externalId?: string | null): string {
  // handleOrUrl viene muchas veces con query string de tracking (ej. TikTok sembrado como
  // "https://www.tiktok.com/@user?_r=1&_t=ZS-xxx") — sin recortarlo, "${profile}/video/{id}"
  // queda dentro del query string en vez de ser un segmento de path nuevo, así que el navegador
  // termina pidiendo el perfil (ignora la query rota) en vez del post/video específico.
  const profile = handleOrUrl.split(/[?#]/)[0].replace(/\/$/, '');
  if (platform === 'tiktok') return `${profile}/video/${platformPostId}`;
  if (platform === 'facebook') {
    const pageId = externalId || profile.split('/').filter(Boolean).pop();
    return pageId ? `https://www.facebook.com/${pageId}/posts/${platformPostId}` : profile;
  }
  if (platform === 'instagram') return `https://www.instagram.com/p/${platformPostId}/`;
  return profile;
}
