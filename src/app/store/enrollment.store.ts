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

    return {

      // =========================
      // LOAD ALL ENROLLMENTS
      // =========================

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

          tap(() => {

            patchState(store, {
              isLoading: true,
              error: null
            });

          }),

          concatMap((id) =>
            enrollmentService.approve(id)
          ),

          tap((updatedEnrollment) => {

            console.log(
              'Approved enrollment received:',
              updatedEnrollment
            );

            patchState(
              store,
              updateEntity({
                id: updatedEnrollment.id,
                changes: updatedEnrollment
              })
            );

            patchState(store, {
              isLoading: false
            });

          }),

          catchError((error) => {

            console.error(
              'Failed to approve enrollment:',
              error
            );

            patchState(store, {
              isLoading: false,
              error: 'Failed to approve enrollment'
            });

            return EMPTY;

          })

        )

      )

    };

  })

);