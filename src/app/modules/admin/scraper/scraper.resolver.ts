import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { ScraperService } from './scraper.service';
import { catchError, of } from 'rxjs';

export const scraperResolver: ResolveFn<boolean> = (route, state) => {
  const scraperService = inject(ScraperService);
  const id = route.paramMap.get('scraperId');

  if (!id) return of(null);

  return scraperService.getScraper(id).pipe(
    catchError(() => {
      return of(null);
    })
  );
};
