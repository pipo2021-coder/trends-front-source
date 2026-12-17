import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  UntypedFormBuilder,
  Validators,
  FormGroup,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Scraper } from './scraper';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { MatChipInputEvent } from '@angular/material/chips';
import { ScraperService } from './scraper.service';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { FuseCardComponent } from '@fuse/components/card';
import { SyntaxHighlightPipe } from '../../../../@fuse/pipes/syntax-highlight/syntax-highlight.pipe';
import { ToastrService } from 'ngx-toastr';

function atLeastOneSearchTarget(group: AbstractControl): ValidationErrors | null {
  const hashtags = group.get('hashtags')?.value || [];
  const searchQueries = group.get('searchQueries')?.value || [];
  return hashtags.length > 0 || searchQueries.length > 0 ? null : { atLeastOneRequired: true };
}

@Component({
  selector: 'app-scraper',
  templateUrl: './scraper.component.html',
  styleUrl: './scraper.component.scss',
  imports: [
    CommonModule,
    MatIconModule,
    MatFormFieldModule,
    NgClass,
    MatInputModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MatChipsModule,
    MatSlideToggleModule,
    FuseCardComponent,
    SyntaxHighlightPipe,
  ],
})
export class ScraperComponent implements OnInit {
  router: Router = inject(Router);
  route: ActivatedRoute = inject(ActivatedRoute);
  toastrService: ToastrService = inject(ToastrService);
  _fuseConfirmationService: FuseConfirmationService = inject(FuseConfirmationService);
  _formBuilder: UntypedFormBuilder = inject(UntypedFormBuilder);
  scraperService: ScraperService = inject(ScraperService);
  announcer = inject(LiveAnnouncer);
  scraperForm: FormGroup;
  scraper: any = null;
  scraperId: string | null = null;
  reactiveHastags: any;
  reactiveQueries: any;

  readonly proxyCountries = [
    { codigo: 'BO', nombre: 'Bolivia' },
    { codigo: 'US', nombre: 'Estados Unidos' },
    { codigo: 'MX', nombre: 'México' },
    { codigo: 'AR', nombre: 'Argentina' },
    { codigo: 'BR', nombre: 'Brasil' },
    { codigo: 'CO', nombre: 'Colombia' },
  ];
  readonly searchSections = ['/video', '/user', '/live'];
  readonly videoSearchSortings = ['MOST_LIKED', 'MOST_RECENT', 'MOST_RELEVANT'];
  readonly videoSearchDateFilters = [
    'PAST_24_HOURS',
    'PAST_48_HOURS',
    'PAST_72_HOURS',
    'PAST_WEEK',
    'PAST_MONTH',
    'ALL_TIME',
  ];
  readonly oldestPostDateOptions = ['1 day', '7 days', '30 days'];

  ngOnInit(): void {
    this.route.data.subscribe(({ scraperData }) => {
      if (scraperData) {
        this.scraper = scraperData;
        this.scraperId = scraperData._id;
      } else {
        this.scraper = {
          name: '',
          hashtags: [],
          searchQueries: [],
          resultsPerPage: 15,
          videoSearchSorting: 'MOST_LIKED',
          videoSearchDateFilter: 'PAST_24_HOURS',
          commentsPerPost: 0,
          excludePinnedPosts: true,
          minLikes: 0,
          maxVideosPerAuthor: 3,
          searchSection: '/video',
          proxyCountryCode: 'BO',
          oldestPostDateUnified: null,
          cronjob: false,
        };
      }
    });
    this.reactiveHastags = signal(this.scraper.hashtags || []);
    this.reactiveQueries = signal(this.scraper.searchQueries || []);
    this.scraperForm = this._formBuilder.group(
      {
        name: [this.scraper.name],
        hashtags: [this.scraper.hashtags || []],
        searchQueries: [this.scraper.searchQueries || []],
        resultsPerPage: [this.scraper.resultsPerPage, [Validators.required, Validators.min(1), Validators.max(200)]],
        videoSearchSorting: [this.scraper.videoSearchSorting],
        videoSearchDateFilter: [this.scraper.videoSearchDateFilter],
        commentsPerPost: [this.scraper.commentsPerPost, [Validators.min(0), Validators.max(500)]],
        excludePinnedPosts: [this.scraper.excludePinnedPosts],
        minLikes: [this.scraper.minLikes, [Validators.min(0)]],
        maxVideosPerAuthor: [this.scraper.maxVideosPerAuthor, [Validators.min(1), Validators.max(20)]],
        searchSection: [this.scraper.searchSection],
        proxyCountryCode: [this.scraper.proxyCountryCode],
        oldestPostDateUnified: [this.scraper.oldestPostDateUnified],
        cronjob: [this.scraper.cronjob ?? false],
      },
      { validators: atLeastOneSearchTarget },
    );
  }

  formFieldHelpers: string = 'fuse-mat-bold fuse-mat-dense fuse-mat-rounded fuse-mat-emphasized-affix';

  removeReactiveHashtag(hashtag: string) {
    if (!this.reactiveHastags().includes(hashtag)) {
      return;
    }
    this.reactiveHastags.update((hashtags: string[]) => hashtags.filter((h) => h !== hashtag));
    this.announcer.announce(`removed ${hashtag} from reactive form`);
    this.scraperForm.get('hashtags')!.setValue(this.reactiveHastags());
  }

  addReactiveHashtag(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.reactiveHastags.update((keywords: string[]) => [...keywords, value]);
      this.announcer.announce(`added ${value} to reactive form`);
    }
    event.chipInput!.clear();
    this.scraperForm.get('hashtags')!.setValue(this.reactiveHastags());
  }

  removeReactiveQuery(query: string) {
    if (!this.reactiveQueries().includes(query)) {
      return;
    }
    this.reactiveQueries.update((queries: string[]) => queries.filter((q) => q !== query));
    this.announcer.announce(`removed ${query} from reactive form`);
    this.scraperForm.get('searchQueries')!.setValue(this.reactiveQueries());
  }

  addReactiveQuery(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();
    if (value) {
      this.reactiveQueries.update((queries: string[]) => [...queries, value]);
      this.announcer.announce(`added ${value} to reactive form`);
    }
    event.chipInput!.clear();
    this.scraperForm.get('searchQueries')!.setValue(this.reactiveQueries());
  }

  private buildPayload(): Scraper {
    const value = this.scraperForm.value;
    const payload: Scraper = {
      ...value,
      name: value.name?.trim() || 'scrape-job',
      // Los inputs numéricos opcionales pueden quedar en null si el usuario los vacía;
      // enviar null explícito pisa el default del schema (que solo aplica cuando el campo es undefined).
      commentsPerPost: value.commentsPerPost ?? 0,
      minLikes: value.minLikes ?? 0,
      maxVideosPerAuthor: value.maxVideosPerAuthor ?? 3,
    };
    if (!payload.proxyCountryCode) {
      delete payload.proxyCountryCode;
    }
    if (!payload.oldestPostDateUnified) {
      delete payload.oldestPostDateUnified;
    }
    return payload;
  }

  private confirmAndRun(title: string, request: (payload: Scraper) => any, successMessage: string, successTitle: string) {
    if (this.scraperForm.invalid) {
      this.scraperForm.markAllAsTouched();
      return;
    }
    const config: any = {
      title,
      message: 'Esta seguro de continuar?',
      icon: {
        show: true,
        name: 'heroicons_outline:information-circle',
        color: 'success',
      },
      actions: {
        confirm: {
          show: true,
          label: 'Guardar',
          color: 'primary',
        },
        cancel: {
          show: true,
          label: 'Cancel',
        },
      },
      dismissible: true,
    };
    const dialogRef = this._fuseConfirmationService.open(config);
    dialogRef.afterClosed().subscribe((result) => {
      if (result == 'confirmed') {
        request(this.buildPayload()).subscribe((scraper: any) => {
          this.toastrService.success(successMessage, successTitle);
          this.router.navigate(['/datasets', scraper._id]);
        });
      }
    });
  }

  saveScraper() {
    this.confirmAndRun(
      'Guardar Scraper',
      (payload) => this.scraperService.saveScraper(payload),
      'Scraper guardado correctamente',
      'Guardado',
    );
  }

  updateScraper() {
    if (!this.scraperId) {
      return;
    }
    this.confirmAndRun(
      'Actualizar Scraper',
      (payload) => this.scraperService.updateScraper(this.scraperId!, payload),
      'Scraper actualizado correctamente',
      'Actualizado',
    );
  }
}
