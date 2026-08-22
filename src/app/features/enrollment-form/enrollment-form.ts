import { Component, inject, signal, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { EnrollmentService } from '../../services/enrollment';
import { EnrollmentStore } from '../../store/enrollment.store';

@Component({
  selector: 'app-enrollment-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  providers: [EnrollmentStore],
  templateUrl: './enrollment-form.html',
})
export class EnrollmentFormComponent implements OnInit {

  // -------------------------
  // DEPENDENCIES
  // -------------------------

  private fb = inject(FormBuilder);

  private store = inject(EnrollmentStore);

  private route = inject(ActivatedRoute);

  private enrollmentService = inject(EnrollmentService);


  // -------------------------
  // STORE DATA
  // -------------------------

  enrollments = this.store.entities;

  pendingCount = this.store.pendingCount;


  // -------------------------
  // FORM/UI STATE
  // -------------------------

  submitted = signal(false);

  errorMessage = signal('');


  // -------------------------
  // FORM
  // -------------------------

  form = this.fb.nonNullable.group({

    studentId: [
      '',
      [
        Validators.required,
      ],
    ],

    courseId: [
      '',
      Validators.required
    ],

    term: [
      'Fall 2026',
      Validators.required
    ],

    notes: [
      ''
    ],

    backupCourses:
      this.fb.array<FormControl<string>>([]),
  });


  // -------------------------
  // INITIALIZATION
  // -------------------------

  ngOnInit() {

    // Get the courseId from the URL
    this.route.queryParams.subscribe(params => {

      const courseId = params['courseId'];

      if (courseId) {

        // Put the course ID into the form
        this.form.controls.courseId.setValue(courseId);

      }

    });

    // Load ALL enrollments
    this.store.loadEnrollments();
  }


  // -------------------------
  // BACKUP COURSES
  // -------------------------

  get backups() {
    return this.form.controls.backupCourses;
  }


  addBackup() {

    this.backups.push(

      this.fb.control('', {
        nonNullable: true,
        validators: Validators.required,
      }),

    );

  }


  removeBackup(index: number) {

    this.backups.removeAt(index);

  }


  // -------------------------
  // SUBMIT ENROLLMENT
  // -------------------------

  submit() {

    if (this.form.valid) {

      const formData = this.form.getRawValue();

      const courseId = Number(formData.courseId);

      const payload = {
        studentId: Number(formData.studentId),
      };


      console.log('Sending enrollment:', {
        courseId,
        payload,
      });


      // Clear previous error
      this.errorMessage.set('');


      // Send enrollment to backend
      this.enrollmentService
        .createEnrollment(courseId, payload)
        .subscribe({

          // SUCCESS
          next: (response) => {

            console.log(
              'Enrollment successful:',
              response
            );

            this.submitted.set(true);

            // Reload ALL enrollments
            this.store.loadEnrollments();

          },

error: (error) => {
  console.error('Enrollment failed:', error);

  if (error.status === 409) {

    const detail = error.error?.detail;

    if (detail?.includes('already enrolled')) {
      this.errorMessage.set(
        'Enrollment failed: You are already enrolled in this course.'
      );

    } else if (detail?.includes('reached its maximum capacity')) {
      this.errorMessage.set(
        'Enrollment failed: This course is full.'
      );

    } else {
      this.errorMessage.set(
        detail || 'Enrollment request was rejected.'
      );
    }

  } else if (error.status === 404) {

    this.errorMessage.set(
      'Enrollment failed: Course or student was not found.'
    );

  } else {

    this.errorMessage.set(
      'Enrollment failed. Please try again.'
    );
  }
},

        });

    } else {

      // Show validation errors
      this.form.markAllAsTouched();

    }

  }
  approveEnrollment(id: number ) {
  this.enrollmentService.approve(id).subscribe({
      next: () => {
      console.log('Enrollment approved:', id);

      this.store.loadEnrollments();
    },

    error: (error) => {
      console.error('Approval failed:', error);

      this.errorMessage.set(
        'Failed to approve enrollment. Please try again.'
      );
    }
  });
}

}