import { Routes } from "@angular/router";
import { StudentDashboardComponent } from "./features/student-dashboard/student-dashboard.component";
import { CourseDetailComponent } from "./features/course-detail/course-detail.component";

export const routes: Routes = [
  {
    path: "dashboard",
    component: StudentDashboardComponent,
  },
  {
    path: "courses/:id",
    component: CourseDetailComponent,
  },
  
  {
    path: 'enroll',
    loadComponent: () =>
      import('./features/enrollment-form/enrollment-form')
        .then(m => m.EnrollmentFormComponent)
  }

];