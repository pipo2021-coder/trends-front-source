import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DeltaMetric } from '../../page-insights.models';
import { DeltaBadgeComponent } from '../delta-badge/delta-badge.component';
import { PageAvatarComponent } from '../page-avatar/page-avatar.component';

export interface RankListItem {
  id: string;
  title: string;
  subtitle: string;
  valueLabel: string;
  deltaMetric?: DeltaMetric | null;
  routerLink?: any[];
  // Link externo (ej. al post real en TikTok/Facebook/Instagram) — si está presente tiene
  // prioridad sobre routerLink y abre en una pestaña nueva.
  href?: string;
  // Foto de perfil del medio dueño de esta fila (avatar del MediaOutlet, no de la red
  // individual) — null si no hay avatar cacheado, cae al fallback de iniciales.
  avatarUrl?: string | null;
  // Para el color del fallback de iniciales cuando no hay avatarUrl.
  platform?: string;
}

@Component({
  selector: 'app-rank-list',
  imports: [CommonModule, RouterLink, DeltaBadgeComponent, PageAvatarComponent],
  templateUrl: './rank-list.component.html',
})
export class RankListComponent {
  @Input({ required: true }) items!: RankListItem[];

  rankClass(index: number): string {
    if (index === 0) return 'text-amber-400';
    if (index === 1) return 'text-slate-300';
    if (index === 2) return 'text-orange-400';
    return 'text-secondary';
  }
}
