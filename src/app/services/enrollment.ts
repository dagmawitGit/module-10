import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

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
}