import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITemplateExercise {
  exerciseId: string;
  exerciseName: string;
  order: number;
  defaultSets: number;
  targetReps: number;
  targetRPE: number | null;
  restTimeSeconds: number;
}

export interface IMasterTemplate extends Document {
  coachId: string;
  name: string;
  description: string;
  exercises: ITemplateExercise[];
  createdAt: Date;
  updatedAt: Date;
}

const TemplateExerciseSchema = new Schema<ITemplateExercise>(
  {
    exerciseId: { type: String, required: true, ref: "Exercise" },
    exerciseName: { type: String, required: true },
    order: { type: Number, required: true },
    defaultSets: { type: Number, required: true, default: 3 },
    targetReps: { type: Number, required: true, default: 10 },
    targetRPE: { type: Number, default: null },
    restTimeSeconds: { type: Number, required: true, default: 90 },
  },
  { _id: false }
);

const MasterTemplateSchema = new Schema<IMasterTemplate>(
  {
    coachId: { type: String, required: true, ref: "User" },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    exercises: [TemplateExerciseSchema],
  },
  { timestamps: true }
);

MasterTemplateSchema.index({ coachId: 1 });

const MasterTemplate: Model<IMasterTemplate> =
  mongoose.models.MasterTemplate ||
  mongoose.model<IMasterTemplate>("MasterTemplate", MasterTemplateSchema);
export default MasterTemplate;
