const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const cookie = require("cookie");
const interviewSocket = require("./interview"); 
const codeEditor = require("./CodeEditor");

const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:3000", 
        "http://192.168.29.16:3000", 
        "https://toxic-sir-amsterdam-supplied.trycloudflare.com",
        "https://interviewly-lake.vercel.app"
      ],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const cookies = socket.handshake.headers.cookie;
      if (!cookies) {
        console.log("no cookies");
        return next(new Error("No cookies"));
      }

      const parsedCookies = cookie.parse(cookies);
      const token = parsedCookies.token;
      //   console.log(token)
      if (!token) {
        console.log("no token");
        return next(new Error("No token"));
      }

      const decoded = jwt.verify(token, process.env.jwt_secret);
      socket.user = decoded;

      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    interviewSocket(io, socket);
    codeEditor(io,socket);
  });
};

module.exports = { setupSocket };
