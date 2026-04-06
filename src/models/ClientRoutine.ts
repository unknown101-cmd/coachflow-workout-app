import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClientRoutine extends Document {
  clientId: string;
  templateId: string;
  templateName: string;
  coachId: string;
  assignedDate: Date;
  status: "PENDING" | "ACTIVE";
  exercises: {
    exerciseId: string;
    exerciseName: string;
    order: number;
    defaultSets: number;
    targetReps: number;
    targetRPE: number | null;
    restTimeSeconds: number;
  }[];
  createdAt: Date;
}

const RoutineExerciseSchema = new Schema(
  {
    exerciseId: { type: String, required: true },
    exerciseName: { type: String, required: true },
    order: { type: Number, required: true },
    defaultSets: { type: Number, default: 3 },
    targetReps: { type: Number, default: 10 },
    targetRPE: { type: Number, default: null },
    restTimeSeconds: { type: Number, default: 90 },
  },
  { _id: false }
);

const ClientRoutineSchema = new Schema<IClientRoutine>(
  {
    clientId: { type: String, required: true, ref: "User" },
    templateId: { type: String, required: true, ref: "MasterTemplate" },
    templateName: { type: String, required: true },
    coachId: { type: String, required: true, ref: "User" },
    assignedDate: { type: Date, default: Date.now },
    status: { type: String, enum: ["PENDING", "ACTIVE"], default: "ACTIVE" },
    exercises: [RoutineExerciseSchema],
  },
  { timestamps: true }
);

ClientRoutineSchema.index({ clientId: 1 });
ClientRoutineSchema.index({ coachId: 1 });

const ClientRoutine: Model<IClientRoutine> =
  mongoose.models.ClientRoutine ||
  mongoose.model<IClientRoutine>("ClientRoutine", ClientRoutineSchema);
export default ClientRoutine;
