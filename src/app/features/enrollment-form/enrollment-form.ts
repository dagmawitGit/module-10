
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
      Validators.required
    ],

    courseCode: [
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

    this.route.queryParams.subscribe(params => {

      const courseCode = params['courseCode'];

      if (courseCode) {
        this.form.controls.courseCode.setValue(courseCode);
      }

    });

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
      })
    );

  }


  removeBackup(index: number) {

    this.backups.removeAt(index);

  }


  // -------------------------
  // SUBMIT ENROLLMENT
  // -------------------------

  submit() {

    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = this.form.getRawValue();

    const payload = {
      studentId: Number(formData.studentId),
      courseCode: formData.courseCode,
    };

    console.log('Sending enrollment:', payload);

    this.errorMessage.set('');
    this.submitted.set(false);

    this.enrollmentService
      .createEnrollment(payload)
      .subscribe({

        // SUCCESS
        next: (response) => {

          console.log(
            'Enrollment successful:',
            response
          );

          this.submitted.set(true);

          this.store.loadEnrollments();
        },


        // ERROR
        error: (error) => {

          console.error(
            'Enrollment failed:',
            error
          );

          const detail = error.error?.detail;

          if (error.status === 409) {

            if (detail?.includes('already enrolled')) {

              this.errorMessage.set(
                'Enrollment failed: You are already enrolled in this course.'
              );

            } else if (
              detail?.includes('reached its maximum capacity') ||
              detail?.includes('course_full')
            ) {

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

          } else if (error.status === 400) {

            this.errorMessage.set(
              detail || 'Please check the enrollment information.'
            );

          } else {

            this.errorMessage.set(
              'Enrollment failed. Please try again.'
            );
          }
        }

      });
  }


  // -------------------------
  // APPROVE ENROLLMENT
  // -------------------------

  approveEnrollment(id: number) {

    console.log(
      'Approving enrollment:',
      id
    );

    this.store.approveEnrollment(id);
  }

}
