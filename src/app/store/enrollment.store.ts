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

  withState({
    isLoading: false,
    error: null as string | null
  }),

  withEntities<Enrollment>(),
  
  withComputed((store) => ({ 
    pendingCount: computed(
      () =>
        store.entities().filter(
          enrollment => enrollment.status === 'Pending'
        ).length
    )
  })),

  withMethods((store) => {

    const enrollmentService = inject(EnrollmentService);

    return {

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
      )

    };
  })
);