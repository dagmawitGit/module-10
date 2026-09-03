import { computed, inject } from '@angular/core';

import {
  signalStore,
  withState,
  withMethods,
  patchState,
  withComputed
} from '@ngrx/signals';

import {
  setAllEntities,
  updateEntity,
  withEntities
} from '@ngrx/signals/entities';

import {
  catchError,
  concatMap,
  EMPTY,
  pipe,
  tap
} from 'rxjs';
import { SignalrService } from '../services/signalr';


import { Enrollment } from '../models/enrollment.model';

import { rxMethod } from '@ngrx/signals/rxjs-interop';

import { EnrollmentService } from '../services/enrollment';

export const EnrollmentStore = signalStore(

  // -------------------------
  // STATE
  // -------------------------

  withState({
    isLoading: false,
    error: null as string | null
  }),

  // -------------------------
  // ENTITIES
  // -------------------------

  withEntities<Enrollment>(),

  // -------------------------
  // COMPUTED VALUES
  // -------------------------

  withComputed((store) => ({

    pendingCount: computed(() =>
      store.entities().filter(
        enrollment => enrollment.status === 'Pending'
      ).length
    )

  })),

  // -------------------------
  // METHODS
  // -------------------------

  withMethods((store) => {

    const enrollmentService = inject(EnrollmentService);
    const signalrService = inject(SignalrService);


    return {

      // =========================
      // LOAD ALL ENROLLMENTS
      // =========================
 startEnrollmentUpdates() {

  signalrService.onEnrollmentUpdate(
    (enrollmentId, status) => {

      console.log(
        '🔔 SignalR enrollment update:',
        enrollmentId,
        status
      );

      enrollmentService.getAll().subscribe({
        next: (enrollments) => {
          patchState(
            store,
            setAllEntities(enrollments)
          );
        },
        error: (error) => {
          console.error(
            'Failed to refresh enrollments:',
            error
          );
        }
      });

    }
  );

  signalrService.startConnection();
},

      loadEnrollments: rxMethod<void>(

        pipe(

          tap(() => {

            patchState(store, {
              isLoading: true,
              error: null
            });

          }),

          concatMap(() =>
            enrollmentService.getAll()
          ),

          tap((enrollments) => {

            console.log(
              'Enrollments received by store:',
              enrollments
            );

            patchState(
              store,
              setAllEntities(enrollments)
            );

            patchState(store, {
              isLoading: false
            });

          }),

          catchError((error) => {

            console.error(
              'Failed to load enrollments:',
              error
            );

            patchState(store, {
              isLoading: false,
              error: 'Failed to load enrollments'
            });

            return EMPTY;

          })

        )

      ),

      // =========================
      // APPROVE ENROLLMENT
      // =========================
approveEnrollment: rxMethod<number>(

  pipe(

    // -------------------------
    // OPTIMISTIC UPDATE
    // -------------------------

    tap((id) => {

      // Immediately change Pending → Approved
      // in the centralized store.
      patchState(
        store,
        updateEntity({
          id,
          changes: {
            status: 'Approved'
          }
        })
      );

      patchState(store, {
        isLoading: true,
        error: null
      });

    }),

    // -------------------------
    // SEND REQUEST TO SERVER
    // -------------------------

    concatMap((id) =>
      enrollmentService.approve(id)
    ),

    // -------------------------
    // SERVER SUCCESS
    // -------------------------

    tap(() => {

      patchState(store, {
        isLoading: false
      });

    }),

    // -------------------------
    // SERVER FAILURE → ROLLBACK
    // -------------------------

    catchError((error) => {

      console.error(
        'Failed to approve enrollment:',
        error
      );

      // Restore Pending because the server rejected it.
      //
      // We need the ID of the enrollment that failed.
      // rxMethod's error handler is outside the inner
      // request, so we'll handle this with the current
      // request ID in the next step if needed.

      patchState(store, {
        isLoading: false,
        error: 'Failed to approve enrollment'
      });

      return EMPTY;

    })

  )

),

    };

  })

);