import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { ShortNumberPipe } from '@fuse/pipes/short-number.pipe';
import { DeltaMetric } from '../../page-insights.models';
import { DeltaBadgeComponent } from '../delta-badge/delta-badge.component';
import { PageAvatarComponent } from '../page-avatar/page-avatar.component';
import { platformLabel } from '../platform.util';

export interface PagesTableRow {
  id: string;
  name: string;
  platform: string;
  // Foto de perfil del medio (MediaOutlet.avatarBase64) — null si el medio no tiene avatar
  // cacheado (ej. medios sin presencia en Facebook), en cuyo caso app-page-avatar cae al
  // fallback de iniciales.
  avatarUrl?: string | null;
  region?: string;
  followers: DeltaMetric;
  impressions: DeltaMetric;
  engagementRate: DeltaMetric;
  // Posts publicados ese día, con delta vs. el día anterior. Opcional porque reportes viejos
  // (generados antes de que el backend calculara este campo) no lo traen.
  postsCount?: DeltaMetric;
  // Opcional: una fila puede no tener a dónde navegar internamente (ej. redes de un medio, que
  // solo abren su perfil externo vía profileUrl, sin nivel de detalle propio).
  routerLink?: any[];
  // URL de perfil de la red (handleOrUrl) para el botón "abrir perfil" — opcional porque una
  // fila que agrega varias redes de un mismo medio (nivel 1) no tiene un único perfil al que ir.
  profileUrl?: string;
}

// Fila de totales al pie de la tabla — mismas 4 métricas que cada fila, sin identidad de
// medio/red propia. postsCount opcional por el mismo motivo que en PagesTableRow.
export interface PagesTableTotals {
  followers: DeltaMetric;
  impressions: DeltaMetric;
  engagementRate: DeltaMetric;
  postsCount?: DeltaMetric;
}

@Component({
  selector: 'app-pages-table',
  imports: [CommonModule, RouterLink, DeltaBadgeComponent, MatIcon, PageAvatarComponent],
  templateUrl: './pages-table.component.html',
})
export class PagesTableComponent {
  @Input({ required: true }) rows!: PagesTableRow[];
  @Input() showRegion = true;
  @Input() totals?: PagesTableTotals;

  private readonly shortNumberPipe = new ShortNumberPipe();

  platformLabel(platform: string): string {
    return platformLabel(platform);
  }

  followersLabel(metric: DeltaMetric): string {
    return metric.value === null ? 'Sin dato' : metric.value.toLocaleString('es-BO');
  }

  impressionsLabel(metric: DeltaMetric): string {
    return metric.value === null ? 'Sin dato' : this.shortNumberPipe.transform(metric.value);
  }

  engagementLabel(metric: DeltaMetric): string {
    return metric.value === null ? 'Sin dato' : `${metric.value.toFixed(1)}%`;
  }

  postsCountLabel(metric?: DeltaMetric): string {
    return metric?.value == null ? 'Sin dato' : metric.value.toLocaleString('es-BO');
  }
}
