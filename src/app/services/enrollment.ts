
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Enrollment } from '../models/enrollment.model';
import { environment } from '../../environments/environment';
import { SignalrService } from '../services/signalr';
@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {

  private http = inject(HttpClient);

  private readonly base = environment.apiUrl;


  // -------------------------
  // CREATE ENROLLMENT
  // -------------------------
  //
  // Backend:
  // POST /api/v2/enrollments
  //
  // Body:
  // {
  //   studentId: 1,
  //   courseCode: "CSE-201"
  // }
  //

  createEnrollment(payload: {
    studentId: number;
    courseCode: string;
  }) {

    return this.http.post(
      `${this.base}/v2/enrollments`,
      payload
    );

  }


  // -------------------------
  // GET ALL ENROLLMENTS
  // -------------------------

  getAll() {

    return this.http.get<Enrollment[]>(
      `${this.base}/enrollments`
    );

  }


  // -------------------------
  // APPROVE ENROLLMENT
  // -------------------------

  approve(id: number) {

    return this.http.post<Enrollment>(
      `${this.base}/enrollments/${id}/approve`,
      {}
    );

  }

}