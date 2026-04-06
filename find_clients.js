const mongoose = require('mongoose');
async function run() {
  await mongoose.connect('mongodb://localhost:27017/coachflow');
  const docs = await mongoose.connection.db.collection('users').find({ role: 'CLIENT' }).toArray();
  console.log('CLIENTS:', docs.map(d => d.email).join(', '));
  process.exit(0);
}
run();
