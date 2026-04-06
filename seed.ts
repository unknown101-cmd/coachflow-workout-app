import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Please define the MONGODB_URI environment variable");
  process.exit(1);
}

const ExerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    defaultUnit: { type: String, enum: ["KG", "LBS", "SEC", "MIN"], default: "KG" },
    instructions: { type: String, trim: true },
    coachId: { type: String, required: true, ref: "User" },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema({
  email: String,
  role: String,
});

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI as string);
    console.log("Connected to MongoDB");

    const User = mongoose.models.User || mongoose.model("User", UserSchema);
    const Exercise = mongoose.models.Exercise || mongoose.model("Exercise", ExerciseSchema);

    // Find the first coach
    const coach = await User.findOne({ role: "COACH" });
    if (!coach) {
      console.error("No COACH user found in the database. Please sign up as a coach first.");
      process.exit(1);
    }

    const coachId = coach._id.toString();

    const hevyDefaultExercises = [
      { name: "Barbell Bench Press", category: "Chest", defaultUnit: "KG", instructions: "Lie flat on a bench, grip the barbell slightly wider than shoulder-width. Lower the bar to your mid-chest and press back up powerfully." },
      { name: "Incline Dumbbell Press", category: "Chest", defaultUnit: "KG", instructions: "Set bench to a 30-45 degree angle. Press dumbbells straight up over your upper chest." },
      { name: "Cable Crossover", category: "Chest", defaultUnit: "KG", instructions: "Stand between pulleys, pull cables together in a hugging motion." },
      { name: "Barbell Squat", category: "Legs", defaultUnit: "KG", instructions: "Rest barbell on upper back. Squat down until thighs are parallel to the floor, keeping your spine neutral." },
      { name: "Leg Press", category: "Legs", defaultUnit: "KG", instructions: "Sit in the machine, place feet shoulder-width apart. Push the platform away using your heels." },
      { name: "Romanian Deadlift", category: "Legs", defaultUnit: "KG", instructions: "Keep legs mostly straight, hinge at the hips to lower the barbell to shin level, feeling a stretch in the hamstrings." },
      { name: "Deadlift", category: "Back", defaultUnit: "KG", instructions: "Stand with mid-foot under the bar. Bend down, grab the bar, drop hips, keep chest up, and stand up violently." },
      { name: "Pull Up", category: "Back", defaultUnit: "KG", instructions: "Grab pullup bar with overhand grip. Pull your body up until your chin is over the bar." },
      { name: "Lat Pulldown", category: "Back", defaultUnit: "KG", instructions: "Sit at machine, grab wide bar. Pull down to your upper chest while leaning back slightly." },
      { name: "Dumbbell Lateral Raise", category: "Shoulders", defaultUnit: "KG", instructions: "Stand holding dumbbells at your side. Raise arms out to the sides until parallel with the floor." },
      { name: "Overhead Press", category: "Shoulders", defaultUnit: "KG", instructions: "Stand or sit. Press barbell or dumbbells vertically overhead until arms are fully locked out." },
      { name: "Bicep Curl", category: "Arms", defaultUnit: "KG", instructions: "Hold barbell or dumbbells. Curl the weight up towards your shoulders while keeping elbows pinned to your sides." },
      { name: "Tricep Rope Pushdown", category: "Arms", defaultUnit: "KG", instructions: "Use cable machine with rope attachment. Push the rope down, spreading the ends at the bottom." },
      { name: "Plank", category: "Core", defaultUnit: "SEC", instructions: "Hold pushup position resting on forearms. Keep body in a straight line for the specified duration." },
      { name: "Crunch", category: "Core", defaultUnit: "KG", instructions: "Lie on back with knees bent. Contract abdominals to lift shoulder blades off the floor." }
    ];

    console.log(`Seeding library for coach: ${coach.email} (${coachId})`);

    const exercisesToInsert = hevyDefaultExercises.map(ex => ({
      ...ex,
      coachId
    }));

    await Exercise.insertMany(exercisesToInsert);
    console.log(`Successfully added ${exercisesToInsert.length} default exercises.`);

    mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
