import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  role: "COACH" | "CLIENT";
  coachId: string | null;
  avatarUrl: string | null;
  activeWorkoutId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ["COACH", "CLIENT"], required: true },
    coachId: { type: String, default: null, ref: "User" },
    avatarUrl: { type: String, default: null },
    activeWorkoutId: { type: String, default: null },
  },
  { timestamps: true }
);

UserSchema.index({ coachId: 1 });
UserSchema.index({ email: 1 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
export default User;
