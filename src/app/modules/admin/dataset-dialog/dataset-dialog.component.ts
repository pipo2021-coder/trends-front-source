import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dataset-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatTableModule],
  templateUrl: './dataset-dialog.component.html',
  styleUrl: './dataset-dialog.component.scss',
})
export class DatasetDialogComponent {
  // Definimos las columnas que queremos mostrar
  displayedColumns: string[] = ['index', 'avatar', 'autor', 'texto', 'reacciones', 'compartido', 'vistas', 'comentarios', 'url'];

  constructor(@Inject(MAT_DIALOG_DATA) public data: any[]) { }
  getSafeImageUrl(url: string): string {
    if (!url) return 'assets/images/placeholder-avatar.png';
    const cleanUrl = url.trim();
    return `https://images.weserv.nl/?url=${encodeURIComponent(cleanUrl)}&output=jpg`;
  }
}