import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
import { Datasets } from './datasets';
import { HttpHeaders } from '@angular/common/http';
@Injectable({
  providedIn: 'root'
})
export class DatasetsService {
  httpClient = inject(HttpClient);
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };
  getScraper(scraperId) {
    return this.httpClient.get<any>(environment.apiurl + '/scrapers/getScraper/' + scraperId);
  }
  getDatasets(scraperId): Observable<Datasets[]> {
    return this.httpClient.get<Datasets[]>(environment.apiurl + '/tiktok/getDataset/' + scraperId);
  }
  cancelRun(runId): Observable<any> {
    return this.httpClient.get<any>(environment.apiurl + '/tiktok/cancelRun/' + runId);
  }
  saveDataSet(datasets, scraperId, date): Observable<any> {
    return this.httpClient.post<any>(`${environment.apiurl}/datasets/saveDataset/${scraperId}/${date}`, datasets);
  }
  getCommentsDataset(commentsDatasetUrl): Observable<any> {
    return this.httpClient.post<any>(`${environment.apiurl}/comments/getCommentsDataset`, { url: commentsDatasetUrl });
  }
  saveComments(commentsDataset): Observable<any> {
    return this.httpClient.post<any>(`${environment.apiurl}/comments/saveComments`, commentsDataset);
  }
  getSavedDatasets(scraperId, date): Observable<Datasets[]> {
    return this.httpClient.get<Datasets[]>(`${environment.apiurl}/datasets/getDataset/${scraperId}/${date}`);
  }
  generateEmbeddings(datasets): Observable<any> {
    return this.httpClient.post<any>(`${environment.apiurl}/embeddings/generateEmbeddings`, datasets);
  }
  saveEmbeddings(embeddings, scraperId, date): Observable<any> {
    return this.httpClient.post<any>(`${environment.apiurl}/embeddings/saveEmbeddings/${scraperId}/${date}`, embeddings);
  }
  generateTrends(embeddings): Observable<any> {
    return this.httpClient.post<any>(`${environment.apiurl}/trends/generateTrends`, embeddings);
  }
  disableTrends(scraperId, date): Observable<any> {
    return this.httpClient.get<any>(`${environment.apiurl}/trends/disableTrends/${scraperId}/${date}`);
  }
  saveTrends(trends, date): Observable<any> {
    return this.httpClient.post<any>(`${environment.apiurl}/trends/saveTrends/${date}`, trends);
  }
  getCommentsTrend(dataset) {
    return this.httpClient.get<any>(`${environment.apiurl}/comments/getComments/${dataset}`);
  }
  getFeeling(trend) {
    return this.httpClient.get<any>(`${environment.apiurl}/feelings/getFeeling/${trend}`)
  }
  updateScraperState(id, state) {
    return this.httpClient.put<any>(`${environment.apiurl}/scrapers/updateScraperState/${id}/${state}`, {})
  }
  saveReport(scraperId, date) {
    return this.httpClient.get<any>(`${environment.apiurl}/reports/saveReport/${scraperId}/${date}`)
  }
  sendReport(reportId) {
    return this.httpClient.get<any>(`${environment.apiurl}/reports/sendReport/${reportId}`)
  }
}

