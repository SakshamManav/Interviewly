const mongoose = require("mongoose");
const mongoURI = process.env.MONGOURI;

async function databaseConnect() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Database connected successfully')
  } catch (error) {
    console.log("Unable to connect to database", error);
  }
}

module.exports = databaseConnect;