import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
import { Scraper } from './scraper';
export interface Country {
  nombre: string;
  codigo: string;
}
@Injectable({
  providedIn: 'root'
})
export class ScraperService {

  httpClient = inject(HttpClient);
  getCountries(): Observable<Country[]> {
    return this.httpClient.get<Country[]>('country_codes.json');
  }
  saveScraper(scraper: Scraper): Observable<Scraper> {
    return this.httpClient.post<Scraper>(environment.apiurl + '/scrapers/create', scraper);
  }
  getScraper(id: string): Observable<any> {
    return this.httpClient.get<any>(environment.apiurl + '/scrapers/getScraper/' + id);
  }
  updateScraper(id: string, scraper: Scraper): Observable<any> {
    return this.httpClient.put<any>(environment.apiurl + '/scrapers/updateScraper/' + id, scraper);
  }
}
