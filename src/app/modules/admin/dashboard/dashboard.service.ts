import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';

export interface ScrapersDashboardResponse {
  scrapers: any[];
  datasets: number[];
  trends: any[][];
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  httpClient = inject(HttpClient);

  getScrapersDashboard(): Observable<ScrapersDashboardResponse> {
    return this.httpClient.get<ScrapersDashboardResponse>(environment.apiurl + '/scrapers/getScrapersDashboard');
  }

  getTopAuthors(): Observable<any[]> {
    return this.httpClient.get<any[]>(environment.apiurl + '/scrapers/getTopAuthors');
  }
}
