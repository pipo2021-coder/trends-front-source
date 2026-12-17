import { Component, OnDestroy, OnInit, inject, ViewChild, AfterViewInit } from '@angular/core';
import { WebsocketService } from '../../../services/weboscket.service';
import { ToastrService } from 'ngx-toastr';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DatasetsService } from './datasets.service';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { interval, Subscription } from 'rxjs';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { ChecklistDialogComponent } from '../checklist-dialog/checklist-dialog.component';
import { FuseCardComponent } from '@fuse/components/card';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
@Component({
  selector: 'app-datasets',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTableModule,
    DatePipe,
    DecimalPipe,
    MatPaginatorModule,
    FuseCardComponent,
    MatMenuModule,
    RouterLink,
    NgxSkeletonLoaderModule

  ],
  templateUrl: './datasets.component.html',
  styleUrl: './datasets.component.scss',

})
export class DatasetsComponent implements OnInit, OnDestroy {
  router: Router = inject(Router);
  @ViewChild(MatPaginator) paginator: MatPaginator;
  _matDialog: MatDialog = inject(MatDialog);
  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>([]);
  displayedColumns: string[] = ['index', 'avatar', 'autor', 'texto', 'reacciones', 'compartido', 'vistas', 'comentarios', 'duracion', 'fecha', 'url'];
  datasetsService: DatasetsService = inject(DatasetsService);
  _fuseConfirmationService: FuseConfirmationService = inject(FuseConfirmationService);
  route: ActivatedRoute = inject(ActivatedRoute);
  scraper: any;
  datasets: any[] = [];
  savedDatasets: any[] = [];
  embeddings: any[] = [];
  runstatus: any;
  statusMessage: string;
  isRunnning: number = 0;
  scraperId;
  websocketService: WebsocketService = inject(WebsocketService);
  toastrService: ToastrService = inject(ToastrService);
  tiempoTranscurrido: string = '00:00';
  epochMedianoche: number;
  trends: any[] = [];
  savedTrends: any[] = [];
  commentsTrends: any[] = [];
  checklist;
  misPasos = [
    { id: 'saveDatasetr', label: 'Guardando el Dataset', status: 'pending' },
    { id: 'getCommentsDataset', label: 'Obteniendo comentarios', status: 'pending' },
    { id: 'saveComments', label: 'Guardando comentarios', status: 'pending' },
    { id: 'getSavedDatasets', label: 'Recuperando Datasets Guardados', status: 'pending' },
    { id: 'generateEmbeddings', label: 'Generando embeddings', status: 'pending' },
    { id: 'saveEmbeddings', label: 'Guardando embeddings', status: 'pending' },
    { id: 'generateTrends', label: 'Analizando datos y Generando tendencias', status: 'pending' },
    { id: 'saveTrends', label: 'Guardando Tendencias', status: 'pending' },
    { id: 'getComments', label: 'Analizando sentimientos de los comentarios', status: 'pending' },
    { id: 'generateReport', label: 'Generando Reporte', status: 'pending' },
    { id: 'sendReport', label: 'Enviando Reporte', status: 'pending' },
  ];
  commentsDataset: any[] = [];
  private startTimestamp: number;
  private timerSubscription: Subscription;
  ngOnInit() {

    const d = new Date();
    const fechaTexto = d.toLocaleString("en-US", { timeZone: "America/La_Paz" });
    const hoyEnZona = new Date(fechaTexto);
    hoyEnZona.setHours(0, 0, 0, 0);
    this.epochMedianoche = Math.floor(hoyEnZona.getTime() / 1000);
    this.route.params.subscribe(params => {
      this.scraperId = params['scraperId'];
    });
    this.websocketService.listenToDatasets().subscribe((newData) => {
      this.datasets = [...newData, ...this.datasets];
      this.dataSource.data = this.datasets;
      this.toastrService.info(
        `Recibiendo datos: ${newData.length}`,
        'Procesando'
      );
      setTimeout(() => {
        this.dataSource.paginator = this.paginator;
      }, 500);
    });
    this.websocketService.listenRunStatus().subscribe(async (newData) => {
      this.runstatus = newData;
      if (this.runstatus.status == "ABORTED") {
        this.isRunnning = 2;
      }
      if (this.runstatus.status == "SUCCEEDED" || this.runstatus.status == "CACHED") {
        
        const config: any = {
          "title": "Trabajo Finalizado",
          "message": "¡Listo! Hemos terminado de recopilar la información. Ya puedes visualizar la data y continuar con tu análisis de tendencias. Si los resultados no son los esperados, puedes reiniciar la búsqueda en cualquier momento para optimizar el alcance.",
          "icon": {
            "show": true,
            "name": "heroicons_solid:clipboard-document-check",
            "color": "success"
          },
          "actions": {
            "confirm": {
              "show": true,
              "label": "Continuar",
              "color": "success"
            },
            "cancel": {
              "show": true,
              "label": "Cancelar"
            }
          },
          "dismissible": false
        }
        const dialogRef = this._fuseConfirmationService.open(
          config
        );
this.isRunnning = 3;
      }
    });
    this.getScrapper()
  }
  getScrapper() {
    this.datasetsService.getScraper(this.scraperId).subscribe(async (data) => {
      this.scraper = data;
    })
  }
  startScraper() {
    this.isRunnning = 1;
    this.datasetsService.getDatasets(this.scraperId).subscribe(async (data) => {
      console.log('getDatasets result:', data);
      this.runstatus = data;
      this.startTimestamp = Date.now();
      this.timerSubscription = interval(1000).subscribe(() => {
        this.actualizarContador();
      });
    })
  }
  cancelScraper() {
    const config: any = {
      "title": "Cancelar Trabajo?",
      "message": "Esta seguro de cancelar?",
      "icon": {
        "show": true,
        "name": "heroicons_outline:exclamation-triangle",
        "color": "warn"
      },
      "actions": {
        "confirm": {
          "show": true,
          "label": "Cancelar",
          "color": "warn"
        },
        "cancel": {
          "show": true,
          "label": "Cancel"
        }
      },
      "dismissible": true
    }
    const dialogRef = this._fuseConfirmationService.open(
      config
    );
    dialogRef.afterClosed().subscribe((result) => {
      if (result == "confirmed") {
        this.datasetsService.cancelRun(this.runstatus.id).subscribe(async (data) => {
          this.isRunnning = 2;
          this.toastrService.error("Trabajo Terminado", 'Advertencia');
        })
      }
    });


  }

  actualizarContador(): void {
    const totalSegundos = Math.floor((Date.now() - this.startTimestamp) / 1000);
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;
    this.tiempoTranscurrido =
      `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;
  }

  ngOnDestroy(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }
  private readonly placeholderAvatar =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#334155"/><circle cx="20" cy="16" r="7" fill="#94a3b8"/><path d="M6 35c1.5-8.5 8.5-13 14-13s12.5 4.5 14 13" fill="#94a3b8"/></svg>',
    );
  getSafeImageUrl(url: string): string {
    if (!url) return this.placeholderAvatar;
    const cleanUrl = url.trim();
    return `https://images.weserv.nl/?url=${encodeURIComponent(cleanUrl)}&output=jpg`;
  }
  formatDuration(seconds: number): string {
    if (!seconds && seconds !== 0) return '--:--';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
  saveDataset() {
    const config: any = {
      "title": "Iniciar Analisis?",
      "message": "Una vez iniciado el análisis de datos, el proceso **no podrá detenerse ni cancelarse** hasta que finalice la generacion de tendencias.",
      "icon": {
        "show": true,
        "name": "heroicons_outline:exclamation-triangle",
        "color": "info"
      },
      "actions": {
        "confirm": {
          "show": true,
          "label": "Iniciar",
          "color": "primary"
        },
        "cancel": {
          "show": true,
          "label": "Cancel"
        }
      },
      "dismissible": true
    }
    const dialogRef = this._fuseConfirmationService.open(
      config
    );
    dialogRef.afterClosed().subscribe((result) => {
      if (result == "confirmed") {
        this.checklist = this._matDialog.open(ChecklistDialogComponent, {
          data: { steps: this.misPasos },
          disableClose: true,
          panelClass: 'custom-dialog-container',
          width: '600px',
          maxWidth: '90vw',

        });
        this.checklist.afterClosed().subscribe((result: string) => {
          if (result === 'cancelar') {
            this.isRunnning = 2;
          }
        });
        this.misPasos[0].status = 'loading';
        this.datasetsService.saveDataSet(this.datasets, this.scraperId, this.epochMedianoche).subscribe({
          next: (data) => {
            if (data.message) {
              const config: any = {
                "title": "Muestra Insuficiente",
                "message": "No se pueden analizar tendencias con la muestra actual cambia los parametros de tu busqueda e intenta de nuevo",
                "icon": {
                  "show": true,
                  "name": "heroicons_outline:exclamation-triangle",
                  "color": "warn"
                },
                "actions": {
                  "confirm": {
                    "show": true,
                    "label": "Iniciar",
                    "color": "primary"
                  },
                  "cancel": {
                    "show": true,
                    "label": "Cancel"
                  }
                },
                "dismissible": true
              }
              const dialogRef = this._fuseConfirmationService.open(
                config
              );
            }
            else {
              this.misPasos[0].status = 'done';
              this.misPasos[1].status = 'loading';
              this.getCommentsDataset();
            }
          },
          error: () => this.handleStepError(0, 'No se pudo guardar el dataset'),
        })
      }
    });

  }
  private handleStepError(index: number, message: string) {
    this.misPasos[index].status = 'error';
    this.toastrService.error(message, 'Error en el análisis');
  }
  getCommentsDataset() {
    
      this.misPasos[1].status = 'done';
      this.misPasos[2].status = 'loading';
      this.saveComments();

  }
  saveComments() {
    
      this.misPasos[2].status = 'done';
      this.getSavedDatasets();
      this.misPasos[3].status = 'loading';
    
  }
  getSavedDatasets() {
    this.datasetsService.getSavedDatasets(this.scraperId, this.epochMedianoche).subscribe({
      next: (data) => {
        this.misPasos[3].status = 'done';
        this.savedDatasets = data;
        this.misPasos[4].status = 'loading';
        this.generateEmbeddings();
      },
      error: () => this.handleStepError(3, 'No se pudieron recuperar los datasets guardados'),
    })
  }
  generateEmbeddings() {
    this.datasetsService.generateEmbeddings(this.savedDatasets).subscribe({
      next: (data) => {
        this.misPasos[4].status = 'done';
        this.embeddings = data;
        this.misPasos[5].status = 'loading';
        this.saveEmbeddings();
      },
      error: () => this.handleStepError(4, 'No se pudieron generar los embeddings'),
    })
  }
  saveEmbeddings() {
    this.datasetsService.saveEmbeddings(this.embeddings, this.scraperId, this.epochMedianoche).subscribe({
      next: () => {
        this.misPasos[5].status = 'done';
        this.misPasos[6].status = 'loading';
        this.generateTrends();
      },
      error: () => this.handleStepError(5, 'No se pudieron guardar los embeddings'),
    })
  }
  generateTrends() {
    this.datasetsService.generateTrends(this.embeddings).subscribe({
      next: (data) => {
        this.misPasos[6].status = 'done';
        this.trends = data;
        this.misPasos[7].status = 'loading';
        this.disableTrends();
      },
      error: () => this.handleStepError(6, 'No se pudieron agrupar y generar las tendencias'),
    })
  }
  disableTrends() {
    this.datasetsService.disableTrends(this.scraperId, this.epochMedianoche).subscribe({
      next: () => this.saveTrends(),
      error: () => this.handleStepError(7, 'No se pudieron desactivar las tendencias anteriores'),
    })
  }
  saveTrends() {
    this.datasetsService.saveTrends(this.trends, this.epochMedianoche).subscribe({
      next: (data) => {
        this.misPasos[7].status = 'done';
        this.savedTrends = data;
        this.misPasos[8].status = 'loading';
        this.getCommentsTrends();
      },
      error: () => this.handleStepError(7, 'No se pudieron guardar las tendencias'),
    })
  }
  getCommentsTrends() {
    if (this.savedTrends.length === 0) {
      this.misPasos[8].status = 'done';
      this.misPasos[9].status = 'loading';
      this.saveReport();
      return;
    }
    let flagFeelings = 0;
    this.misPasos[8].label = `Analizando sentimientos de los comentarios ${flagFeelings}/${this.savedTrends.length}`;
    this.savedTrends.forEach((trend) => {
      this.datasetsService.getFeeling(trend._id).subscribe({
        next: () => {
          flagFeelings++;
          this.misPasos[8].label = `Analizando sentimientos de los comentarios ${flagFeelings}/${this.savedTrends.length}`;
          if (flagFeelings == this.savedTrends.length) {
            this.misPasos[8].status = 'done';
            this.misPasos[9].status = 'loading';
            this.saveReport();
          }
        },
        error: () => this.handleStepError(8, 'No se pudo analizar el sentimiento de una tendencia'),
      })
    })
  }
  saveReport() {
    this.datasetsService.saveReport(this.scraperId, this.epochMedianoche).subscribe({
      next: (data) => {
        this.misPasos[9].status = 'done';
        this.misPasos[10].status = 'loading';
        this.sendReport(data._id)
      },
      error: () => this.handleStepError(9, 'No se pudo generar el reporte'),
    })
  }
  sendReport(reportId) {
    this.datasetsService.sendReport(reportId).subscribe({
      next: () => {
        this.misPasos[10].status = 'done';
        this.endTask();
      },
      error: () => this.handleStepError(10, 'No se pudo enviar el reporte'),
    })
  }
  endTask() {
    setTimeout(() => {
      this.checklist.close();
      const config: any = {
        "title": "Trabajo Finalizado",
        "message": "✅ Sincronización Completada Extracción de datos y Análisis Psicosocial terminados. El reporte de tendencias actual ya está disponible en tu panel.",
        "icon": {
          "show": true,
          "name": "heroicons_solid:clipboard-document-check",
          "color": "success"
        },
        "actions": {
          "confirm": {
            "show": true,
            "label": "Continuar",
            "color": "success"
          },
          "cancel": {
            "show": false,
            "label": "Cancel"
          }
        },
        "dismissible": false
      }
      const dialogRef = this._fuseConfirmationService.open(
        config
      );
      dialogRef.afterClosed().subscribe((result) => {
        if (result == "confirmed") {
          this.datasetsService.updateScraperState(this.scraperId, "active").subscribe((data) => {
            this.router.navigate(['/scrapers']);
          })
        }
      });
    }, 2000);
  }


  resetDataset() {
    this.isRunnning = 0;
    this.runstatus = {};
    this.datasets = [];
    this.dataSource = new MatTableDataSource<any>([]);
  }
}

