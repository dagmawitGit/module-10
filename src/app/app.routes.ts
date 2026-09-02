import { Routes } from "@angular/router";
import { StudentDashboardComponent } from "./features/student-dashboard/student-dashboard.component";
import { CourseDetailComponent } from "./features/course-detail/course-detail.component";

export const routes: Routes = [
  {
    path: "dashboard",
    loadComponent: () =>
      import("./features/instructor-dashboard/instructor-dashboard")
        .then(m => m.InstructorDashboard),
  },
  {
  path: "enrollments",
  loadComponent: () =>
    import("./features/enrollment-list/enrollment-list")
      .then(m => m.EnrollmentList),
},

  {
    path: "student-dashboard",
    component: StudentDashboardComponent,
  },

  {
    path: "courses/:id",
    component: CourseDetailComponent,
  },

  {
    path: "enroll",
    loadComponent: () =>
      import("./features/enrollment-form/enrollment-form")
        .then(m => m.EnrollmentFormComponent),
  },
  {
  path: 'login',
  loadComponent: () =>
    import('./features/login/login').then(m => m.Login)
},
];