import {
  Component,
  viewChild,
  effect,
  inject
} from '@angular/core';

import {
  MatTableModule,
  MatTableDataSource
} from '@angular/material/table';

import {
  MatPaginatorModule,
  MatPaginator
} from '@angular/material/paginator';

import {
  MatSortModule,
  MatSort
} from '@angular/material/sort';

import { EnrollmentStore } from '../../store/enrollment.store';
import { Enrollment } from '../../models/enrollment.model';

@Component({
  selector: 'tms-enrollment-list',
  standalone: true,
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatSortModule
  ],
  templateUrl: './enrollment-list.html',
  styleUrl: './enrollment-list.css',
})
export class EnrollmentList {

  // -------------------------
  // STORE
  // -------------------------

  store = inject(EnrollmentStore);

  // Make pending count available to the HTML
  pendingCount = this.store.pendingCount;


  // -------------------------
  // TABLE
  // -------------------------

  displayedColumns = [
    'studentName',
    'courseName',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<Enrollment>();


  // -------------------------
  // PAGINATION / SORTING
  // -------------------------

  readonly paginator = viewChild.required(MatPaginator);

  readonly sort = viewChild.required(MatSort);


  // -------------------------
  // INITIALIZATION
  // -------------------------

  constructor() {

    // Keep Material table synchronized
    // with the SignalStore
    effect(() => {

      this.dataSource.data =
        this.store.entities();

    });


    // Connect paginator and sorting
    effect(() => {

      this.dataSource.paginator =
        this.paginator();

      this.dataSource.sort =
        this.sort();

    });


    // Load all enrollments
    this.store.loadEnrollments();

  }


  // -------------------------
  // APPROVE ENROLLMENT
  // -------------------------

  approveEnrollment(id: number) {

    console.log(
      'Approving enrollment:',
      id
    );

    // Let SignalStore handle the API call
    // and update the entity
    this.store.approveEnrollment(id);

  }

}