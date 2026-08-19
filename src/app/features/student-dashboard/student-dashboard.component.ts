import { Component, signal, computed, inject } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { CourseCardComponent } from "../../ui/course-card/course-card.component";
import { Course } from "../../models/course.model";
import { Router } from "@angular/router";
import { CourseService } from "../../services/course";

@Component({
  selector: "app-student-dashboard",
  standalone: true,
  imports: [CourseCardComponent],
  templateUrl: "./student-dashboard.component.html",
  styleUrl: "./student-dashboard.component.scss",
})
export class StudentDashboardComponent {
  private router = inject(Router);
  private courseService = inject(CourseService);

  studentName = signal("Liya Kebede");

  earnedCredits = signal(45);

  coursesResource = rxResource({
    stream: () => this.courseService.getCourses()
  });

  graduationStatus = computed(() =>
    this.earnedCredits() >= 120
      ? "Eligible for Graduation"
      : "In Progress",
  );

  selectedCourse = signal<Course | null>(null);
handleEnroll(course: Course) {
  this.selectedCourse.set(course);

  console.log("Enrollment requested for:", course.title);

  this.router.navigate(["/enroll"], {
    queryParams: {
      courseId: course.id,
    },
  });
}

  registerForClass() {
    this.earnedCredits.update((c) => c + 3);
  }
}