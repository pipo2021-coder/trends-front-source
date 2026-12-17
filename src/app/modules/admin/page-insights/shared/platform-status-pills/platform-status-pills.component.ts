import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { platformLabel } from '../platform.util';

export interface PlatformStatus {
  platform: string;
  activeCount: number;
  totalCount: number;
  hasMissingData: boolean;
}

@Component({
  selector: 'app-platform-status-pills',
  imports: [CommonModule],
  templateUrl: './platform-status-pills.component.html',
})
export class PlatformStatusPillsComponent {
  @Input({ required: true }) statuses!: PlatformStatus[];

  platformLabel(platform: string): string {
    return platformLabel(platform);
  }
}
