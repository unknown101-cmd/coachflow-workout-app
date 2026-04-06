import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMetrics extends Document {
  userId: string;
  type: "WEIGHT" | "WAIST" | "BODYFAT";
  value: number;
  unit: string;
  timestamp: Date;
}

const MetricsSchema = new Schema<IMetrics>(
  {
    userId: { type: String, required: true, ref: "User" },
    type: { type: String, enum: ["WEIGHT", "WAIST", "BODYFAT"], required: true },
    value: { type: Number, required: true },
    unit: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

MetricsSchema.index({ userId: 1, type: 1 });

const Metrics: Model<IMetrics> =
  mongoose.models.Metrics || mongoose.model<IMetrics>("Metrics", MetricsSchema);
export default Metrics;
