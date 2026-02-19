const Interview = require("../model/interview");

const interviewSocket = (io, socket) => {
  socket.on("join-room", async ({ roomId }) => {
    const interview = await Interview.findOne({ roomId });
    if (!interview) return;
    if(interview.status === 'completed') {
      socket.emit('interview-status-msg', {
        msg:'interview is completed',
      })
      return;
    }
    if(interview.status === "scheduled"){
        interview.status = "ongoing";
        await interview.save();
    }
    const userId = socket.user.userId;
    console.log(socket.user.userId);
    const allowed =
      interview.interviewerId.toString() === userId ||
      interview.candidateId.toString() === userId;

    if (!allowed) return;

    socket.join(roomId);

    const room = io.sockets.adapter.rooms.get(roomId);
    const roomSize = room ? room.size : 0;
    socket.to(roomId).emit("user-joined", {
      userId,
    });
    console.log("user joined", roomId);
    socket.emit("joined-room", { roomId,  shouldCreateOffer:roomSize === 2 });
  });

  socket.on("leave-room", ({ roomId }) => {
    socket.leave(roomId);
    socket.to(roomId).emit("user-left", socket.user.id);
  });

  socket.on("msg", ({roomId, msg, time}) => {
     const userId = socket.user.userId;
    socket.to(roomId).emit("msg-recieved", {
       msg, userId, time: Date.now(),
    });
    console.log(`msg : ${msg}, userId : ${userId}, roomId: ${roomId}, time:${new Date(time).toLocaleString()}`);
  });


  // webrtc ---

  socket.on('webrtc-offer', ({roomId, offer})=>{
    socket.to(roomId).emit('webrtc-offer', {
      offer,
      userId:socket.user.userId
    })
  })

  socket.on('webrtc-answer', ({roomId, answer})=>{
    socket.to(roomId).emit('webrtc-answer',{
      answer,
      userId:socket.user.userId
    })
  })

  socket.on('ice-candidate', ({roomId, candidate})=>{
    socket.to(roomId).emit('ice-candidate',{
      candidate,
      userId:socket.user.userId
    })
  })

  // Handle interview end - notify all users in the room
  socket.on('end-interview', async ({roomId})=>{
    console.log(`Interview ending for room: ${roomId}`);
    // Broadcast to all users in the room including sender
    io.to(roomId).emit('interview-ended', {
      msg: 'Interview has been completed',
      roomId
    });
  })

};

module.exports = interviewSocket;