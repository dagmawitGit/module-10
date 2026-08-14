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
];