import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-coming-soon-card',
  imports: [CommonModule, MatCardModule, MatIcon],
  templateUrl: './coming-soon-card.component.html',
})
export class ComingSoonCardComponent {
  @Input({ required: true }) title!: string;
  @Input() note = 'Próximamente — todavía no hay datos reales para esta sección.';
}
