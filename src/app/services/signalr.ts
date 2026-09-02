import { Injectable } from '@angular/core';
import {
  HubConnection,
  HubConnectionBuilder
} from '@microsoft/signalr';

@Injectable({
  providedIn: 'root'
})
export class SignalrService {

  private hubConnection: HubConnection;

  constructor() {
    this.hubConnection = new HubConnectionBuilder()
      .withUrl('http://localhost:5168/hubs/tms', {
        withCredentials: true
      })
      .withAutomaticReconnect()
      .build();
  }

  startConnection(): void {
    this.hubConnection
      .start()
      .then(() => console.log('SignalR connected'))
      .catch(error => console.error('SignalR connection error:', error));
  }

  onCourseUpdate(callback: (courseId: number) => void): void {
    this.hubConnection.on('ReceiveCourseUpdate', callback);
  }

  onEnrollmentUpdate(
    callback: (enrollmentId: number, status: string) => void
  ): void {
    this.hubConnection.on(
      'ReceiveEnrollmentStatusUpdated',
      callback
    );
  }
}