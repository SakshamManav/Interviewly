const Interview = require("../model/interview");
const codeEditor = (io, socket) => {
  const userId = socket.user.userId;
  socket.on("code-begin", (roomId) => {
    console.log("Code begins", roomId);
  });
  socket.on('code-change', ({roomId, codeSnapshot})=>{
    // console.log(codeSnapshot)
    socket.to(roomId).emit('code-changed',codeSnapshot)
  })
  socket.on("save-code", async ({roomId, codeSnapshot, language}) => {
    console.log(codeSnapshot)
    console.log(roomId)
    try {
      const interview = await Interview.findOne({ roomId: roomId });
      if (!interview) {
        socket.emit("code-error", "Interview not found");
        return;
      }
      interview.codeSnapshot = codeSnapshot;
      interview.codeLanguage = language;
      await interview.save();
      socket.emit("code-saved", "Code saved successfully");
      console.log("code saved")
    } catch (error) {
      socket.emit("Code-error", "There is some error while saving code ");
      console.log("some error occured", error)
    }
  });

  // Handle editor control changes
  socket.on('set-editor-control', ({ roomId, controlledBy }) => {
    console.log(`Editor control changed to: ${controlledBy} in room ${roomId}`);
    // Broadcast to all users in the room including sender
    io.to(roomId).emit('editor-control-changed', { controlledBy });
  });
};

module.exports = codeEditor;
