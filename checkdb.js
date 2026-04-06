const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config({ path: ".env.local" });

const UserSchema = new mongoose.Schema({
  email: String,
  role: String,
});

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected");
  const User = mongoose.models.User || mongoose.model("User", UserSchema);
  const users = await User.find({});
  console.log("Users:");
  for (let u of users) {
    console.log(u.email, u.role, u._id);
  }

  const db = mongoose.connection.db;
  const docs = await db.collection('clientroutines').find({}).toArray();
  console.log("Routines:", JSON.stringify(docs, null, 2));

  process.exit(0);
}
run();
