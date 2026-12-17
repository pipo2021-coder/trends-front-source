import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { PLATFORM_COLORS } from '../platform.util';

const FALLBACK_COLOR = '#6b7280';

@Component({
  selector: 'app-page-avatar',
  imports: [CommonModule],
  templateUrl: './page-avatar.component.html',
})
export class PageAvatarComponent {
  @Input() avatarUrl?: string | null;
  @Input({ required: true }) name!: string;
  @Input() platform?: string;
  @Input() size: 'sm' | 'md' = 'sm';

  get initial(): string {
    const trimmed = (this.name || '').trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
  }

  // `platform` puede venir como lista separada por comas ("facebook,tiktok") en filas que
  // agrupan varias redes de un mismo medio (tabla de nivel 1) — se usa la primera para el color.
  get fallbackColor(): string {
    const firstPlatform = this.platform?.split(',')[0]?.trim();
    return PLATFORM_COLORS.find((p) => p.key === firstPlatform)?.color ?? FALLBACK_COLOR;
  }

  get sizeClass(): string {
    return this.size === 'md' ? 'w-9 h-9 text-sm' : 'w-6 h-6 text-[10px]';
  }
}
