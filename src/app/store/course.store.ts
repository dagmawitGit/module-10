import { inject } from '@angular/core';

import {
  signalStore,
  withState,
  withMethods,
  patchState
} from '@ngrx/signals';

import {
  removeEntity,
  setAllEntities,
  withEntities
} from '@ngrx/signals/entities';

import {
  catchError,
  EMPTY
} from 'rxjs';

import { Course } from '../models/course.model';
import { CourseService } from '../services/course';

export const CourseStore = signalStore(
  { providedIn: 'root' },

  withState({
    error: null as string | null
  }),

  withEntities<Course>(),

  withMethods((store, svc = inject(CourseService)) => ({

    deleteCourse(id: number) {

      // 1. Take a snapshot before removing the course
      const previousSnapshot = store.entities();

      // 2. Remove immediately from UI
      patchState(store, removeEntity(id));

      // 3. Send delete request to backend
      svc.delete(id).pipe(

        catchError(err => {

          // 4. Backend rejected -> restore previous state
          patchState(store, setAllEntities(previousSnapshot));

          patchState(store, {
            error: 'Cannot delete course: active student enrollments exist.'
          });

          return EMPTY;
        })

      ).subscribe();
    }

  }))
);