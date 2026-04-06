import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISet {
  exerciseId: string;
  exerciseName: string;
  weight: number;
  reps: number;
  type: "NORMAL" | "WARMUP" | "DROP" | "FAILURE";
  createdAt: Date;
}

export interface IWorkoutSession extends Document {
  clientId: string;
  routineId: string | null;
  templateName: string;
  status: "LIVE" | "COMPLETED";
  startTime: Date;
  endTime: Date | null;
  sets: ISet[];
  exercises: {
    exerciseId: string;
    exerciseName: string;
    targetSets: number;
    targetReps: number;
    restTimeSeconds: number;
  }[];
  createdAt: Date;
}

const SetSchema = new Schema<ISet>(
  {
    exerciseId: { type: String, required: true },
    exerciseName: { type: String, required: true },
    weight: { type: Number, required: true, default: 0 },
    reps: { type: Number, required: true, default: 0 },
    type: { type: String, enum: ["NORMAL", "WARMUP", "DROP", "FAILURE"], default: "NORMAL" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const WorkoutExerciseSchema = new Schema(
  {
    exerciseId: { type: String, required: true },
    exerciseName: { type: String, required: true },
    targetSets: { type: Number, default: 3 },
    targetReps: { type: Number, default: 10 },
    restTimeSeconds: { type: Number, default: 90 },
  },
  { _id: false }
);

const WorkoutSessionSchema = new Schema<IWorkoutSession>(
  {
    clientId: { type: String, required: true, ref: "User" },
    routineId: { type: String, default: null },
    templateName: { type: String, required: true },
    status: { type: String, enum: ["LIVE", "COMPLETED"], default: "LIVE" },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date, default: null },
    sets: [SetSchema],
    exercises: [WorkoutExerciseSchema],
  },
  { timestamps: true }
);

WorkoutSessionSchema.index({ clientId: 1 });
WorkoutSessionSchema.index({ status: 1 });
WorkoutSessionSchema.index({ clientId: 1, status: 1 });

const WorkoutSession: Model<IWorkoutSession> =
  mongoose.models.WorkoutSession ||
  mongoose.model<IWorkoutSession>("WorkoutSession", WorkoutSessionSchema);
export default WorkoutSession;
