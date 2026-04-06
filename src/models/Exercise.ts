import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExercise extends Document {
  name: string;
  category: string;
  defaultUnit: "KG" | "LBS" | "SEC" | "MIN";
  instructions?: string;
  coachId: string;
  createdAt: Date;
}

const ExerciseSchema = new Schema<IExercise>(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    defaultUnit: { type: String, enum: ["KG", "LBS", "SEC", "MIN"], default: "KG" },
    instructions: { type: String, trim: true },
    coachId: { type: String, required: true, ref: "User" },
  },
  { timestamps: true }
);

ExerciseSchema.index({ coachId: 1 });
ExerciseSchema.index({ name: "text", category: "text" });

const Exercise: Model<IExercise> =
  mongoose.models.Exercise || mongoose.model<IExercise>("Exercise", ExerciseSchema);
export default Exercise;
