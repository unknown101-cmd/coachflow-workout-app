const fs = require('fs');
const mongoose = require('mongoose');

const envFile = fs.readFileSync('.env.local', 'utf8');
const mongoUri = envFile.split('\n').find(line => line.startsWith('MONGODB_URI=')).split('=')[1].trim();

async function run() {
  await mongoose.connect(mongoUri);
  const db = mongoose.connection.db;
  const docs = await db.collection('clientroutines').find({}).toArray();
  console.log("Routines:", JSON.stringify(docs, null, 2));
  process.exit(0);
}
run();
