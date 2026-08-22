import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Enrollment } from '../models/enrollment.model';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {

  private http = inject(HttpClient);

  createEnrollment(courseId: number, payload: unknown) {
    return this.http.post(
      `http://localhost:5168/api/courses/${courseId}/enrollments`,
      payload
    );
  }

  getAll() {
    return this.http.get<Enrollment[]>(
      'http://localhost:5168/api/enrollments'
    );
  }

 approve(id: number) {
  return this.http.post<Enrollment>(
    `http://localhost:5168/api/enrollments/${id}/approve`,
    {}
  );
}
}