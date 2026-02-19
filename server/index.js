const express = require("express");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const cors = require("cors");

// Load environment variables FIRST before requiring anything that uses them
dotenv.config();

const databaseConnecion = require("./db/db");

// console.log(process.env.MONGOURI)
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://192.168.29.16:3000', 
    'https://toxic-sir-amsterdam-supplied.trycloudflare.com',
    'https://interviewly-lake.vercel.app'
  ], 
  credentials: true
}));
databaseConnecion();

app.get("/", (req, res) => {
  res.send("Hello it is backend of Interviewly");
});

app.use("/auth", require("./routes/auth"));
app.use("/interview", require('./routes/interview'))

// app.listen(3001, () => {
//   console.log("Server is running on port - 3001");
// });

module.exports = app;