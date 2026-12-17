import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
@Component({
  selector: 'app-checklist-dialog',
  imports: [MatIcon, CommonModule, MatProgressSpinnerModule, MatButtonModule],
  templateUrl: './checklist-dialog.component.html',
  styleUrl: './checklist-dialog.component.scss'
})
export class ChecklistDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ChecklistDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { steps: any[] }
  ) { }

  get todoTerminado(): boolean {
    return this.data.steps.every(step => step.status === 'done');
  }

  get hasError(): boolean {
    return this.data.steps.some(step => step.status === 'error');
  }

  continuar(): void { this.dialogRef.close('continuar'); }
  cancelar(): void { this.dialogRef.close('cancelar'); }
}
