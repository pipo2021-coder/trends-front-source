import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private socket: Socket;

  constructor() {

    this.socket = io(environment.gatewayUrl, {
      transports: ['websocket'],
    });
    this.socket.on('connect', () => {
      console.log('%c🚀 Conectado al Socket!', 'color: #28a745; font-weight: bold;');
      console.log('ID de conexión:', this.socket.id);
    });

    this.socket.on('connect_error', (err) => {
      console.error('❌ Error de conexión:', err.message);
    });
  }
  listenToDatasets(): Observable<any> {
    return new Observable((subscriber) => {
      this.socket.on('new_Datasets', (data) => {
        subscriber.next(data);
      });
    });
  }
  listenRunStatus(): Observable<any> {
    return new Observable((subscriber) => {
      this.socket.on('runStatus', (data) => {
        subscriber.next(data);
      });
    });
  }
  emit(event: string, payload: any) {
    this.socket.emit(event, payload);
  }
}