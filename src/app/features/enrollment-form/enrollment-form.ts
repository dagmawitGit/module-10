import { Component, inject, signal, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { EnrollmentService } from '../../services/enrollment';

@Component({
  selector: 'app-enrollment-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './enrollment-form.html',
})
export class EnrollmentFormComponent implements OnInit {

  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private enrollmentService = inject(EnrollmentService);

  submitted = signal(false);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    studentId: [
      '',
      [
        Validators.required,
        
      ],
    ],

    courseId: ['', Validators.required],

    term: ['Fall 2026', Validators.required],

    notes: [''],

    backupCourses: this.fb.array<FormControl<string>>([]),
  });

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const courseId = params['courseId'];

      if (courseId) {
        this.form.controls.courseId.setValue(courseId);
      }
    });
  }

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

    this.errorMessage.set('');

    this.enrollmentService.createEnrollment(courseId, payload).subscribe({
      next: (response) => {
        console.log('Enrollment successful:', response);
        this.submitted.set(true);
      },

      error: (error) => {
        console.error('Enrollment failed:', error);

        if (error.status === 409) {
          this.errorMessage.set(
            'Enrollment failed: This course is full.'
          );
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
    this.form.markAllAsTouched();
  }
}
}