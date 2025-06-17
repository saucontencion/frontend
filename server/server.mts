import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";

import onWebrtcSignal from "./server-events/onWebrtcSignal.mjs";
import onCall from "./server-events/onCall.mjs";
import answerCall from "./server-events/answerCall.mjs";

interface User {
  socketId: string;
}


const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handle);
  const io = new Server(httpServer);
  let onlineUsers: User[] = [];

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);
    
    socket.on('addNewUser',(socketId,isSocketConnected)=>{      
      socketId && !onlineUsers.some(user => user == socketId.id) &&isSocketConnected&& onlineUsers.push({
        socketId})      
      if (!isSocketConnected) {
        onlineUsers = onlineUsers.filter(user => user.socketId !== socket.id)        
      }
      io.emit('getUsers',onlineUsers)
    })
    socket.on("join-room", ({ room, username }) => {
      socket.join(room);
      console.log(`User ${username} joined room ${room}`);
      socket.to(room).emit("user_joined", `${username} joined room `);
    });
    

    socket.on("message", ({ room, message, sender }) => {
      console.log(`Message from ${sender} in room ${room}: ${message}`);
      socket.to(room).emit("message", { sender, message });
    });

    socket.on('disconnect',()=>{
      console.log('socketid disconect' ,socket.id);
   
      onlineUsers = onlineUsers.filter(user => user.socketId !== socket.id)
      io.emit('getUsers',onlineUsers)
    })
    socket.on('webrtcSignal',(data)=> {
      onWebrtcSignal(io,socket, data)
    });
    socket.on('call',(participants) => {
      onCall(io, participants);
    })
    socket.on('answerCall',(participants) => {
      answerCall(io, participants);
    })

  });

  httpServer.listen(port, () => {
    console.log(`Server running on http://${hostname}:${port}`);
  });
});
