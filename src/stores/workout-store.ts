"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WorkoutSet {
  id: string;
  exerciseId: string;
  exerciseName: string;
  weight: number;
  reps: number;
  type: "NORMAL" | "WARMUP" | "DROP" | "FAILURE";
  createdAt: string;
}

export interface WorkoutExercise {
  exerciseId: string;
  id: string; // Used interchangeably in ui
  name: string; // Used interchangeably in ui
  exerciseName: string;
  targetSets: number;
  targetReps: number;
  restTimeSeconds: number;
}

interface PreviousRecord {
  exerciseId: string;
  sets: { weight: number; reps: number }[];
}

export interface WorkoutState {
  // Session state
  isActive: boolean;
  sessionId: string | null;
  routineId: string | null;
  templateName: string;
  exercises: WorkoutExercise[];
  sets: WorkoutSet[];
  currentExerciseIndex: number;
  currentExercise: WorkoutExercise | null;

  // Timers
  workoutStartTime: number | null;
  restTimerEnd: number | null;
  restTimerDuration: number;
  timerRunning: boolean;

  // Ghost sets (previous records)
  previousRecords: PreviousRecord[];

  // Actions
  startWorkout: (data: {
    sessionId: string;
    routineId: string;
    templateName: string;
    exercises: WorkoutExercise[];
    previousRecords: PreviousRecord[];
  }) => void;
  startTimer: () => void;
  stopTimer: () => void;
  logSet: (set: Omit<WorkoutSet, "id" | "createdAt" | "exerciseName">) => void;
  removeSet: (setId: string) => void;
  nextExercise: () => void;
  startRestTimer: (duration: number) => void;
  clearRestTimer: () => void;
  completeWorkout: () => void;
  resetWorkout: () => void;
  loadGhostSets: () => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      isActive: false,
      sessionId: null,
      routineId: null,
      templateName: "",
      exercises: [],
      sets: [],
      currentExerciseIndex: 0,
      currentExercise: null,
      workoutStartTime: null,
      restTimerEnd: null,
      restTimerDuration: 0,
      timerRunning: false,
      previousRecords: [],

      startWorkout: (data) =>
        set({
          isActive: true,
          sessionId: data.sessionId,
          routineId: data.routineId,
          templateName: data.templateName,
          exercises: data.exercises,
          previousRecords: data.previousRecords,
          sets: [],
          currentExerciseIndex: 0,
          currentExercise: data.exercises.length > 0 ? data.exercises[0] : null,
          workoutStartTime: Date.now(),
          restTimerEnd: null,
          restTimerDuration: 0,
          timerRunning: true,
        }),

      startTimer: () =>
        set((state) => ({
          timerRunning: true,
          workoutStartTime: state.workoutStartTime ?? Date.now(),
        })),

      stopTimer: () =>
        set({
          timerRunning: false,
        }),

      logSet: (setData) => {
        const state = get();
        const exercise = state.currentExercise;
        if (!exercise) return;
        
        set((state) => ({
          sets: [
            ...state.sets,
            {
              ...setData,
              exerciseName: exercise.exerciseName || exercise.name,
              id: `set-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              createdAt: new Date().toISOString(),
            },
          ],
        }));
      },

      removeSet: (setId) =>
        set((state) => ({
          sets: state.sets.filter((s) => s.id !== setId),
        })),

      nextExercise: () =>
        set((state) => {
          const nextIndex = state.currentExerciseIndex + 1;
          if (nextIndex < state.exercises.length) {
            return { 
              currentExerciseIndex: nextIndex,
              currentExercise: state.exercises[nextIndex],
            };
          }
          return state;
        }),

      startRestTimer: (duration) =>
        set({
          restTimerEnd: Date.now() + duration * 1000,
          restTimerDuration: duration,
        }),

      clearRestTimer: () => set({ restTimerEnd: null, restTimerDuration: 0 }),

      completeWorkout: () =>
        set({
          isActive: false,
          workoutStartTime: null,
          restTimerEnd: null,
          restTimerDuration: 0,
          timerRunning: false,
        }),

      resetWorkout: () =>
        set({
          isActive: false,
          sessionId: null,
          routineId: null,
          templateName: "",
          exercises: [],
          sets: [],
          currentExerciseIndex: 0,
          currentExercise: null,
          workoutStartTime: null,
          restTimerEnd: null,
          restTimerDuration: 0,
          timerRunning: false,
          previousRecords: [],
        }),

      loadGhostSets: () => {
        // Ghost sets are automatically loaded by query in page.tsx
        // but this placeholder satisfies the store requirements
      }
    }),
    {
      name: "coachflow-workout",
    }
  )
);
