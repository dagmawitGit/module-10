import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Course } from '../models/course.model';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class CourseService {

  private http = inject(HttpClient);

  private readonly base = `${environment.apiUrl}/courses`;

  getCourses() {
    return this.http.get<{ items: Course[] }>(
      this.base,
      {
        params: {
          page: '1',
          pageSize: '20'
        }
      }
    );
  }
  delete(id: number) {
  return this.http.delete<void>(`${this.base}/${id}`);
}
}