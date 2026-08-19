import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Course } from '../models/course.model';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  private http = inject(HttpClient);

  getCourses() {
    return this.http.get<{ items: Course[] }>(
      'http://localhost:5168/api/courses?page=1&pageSize=20'
    );
  }
}