const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io'); // O cualquier biblioteca WebSocket
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();
  const httpServer = createServer(server);

  // Configurar WebSocket en el mismo servidor
  const io = new Server(httpServer);

  io.on('connection', (socket) => {
    console.log('Cliente conectado');
    socket.on('message', (msg) => {
      console.log('Mensaje recibido:', msg);
    });
  });

  // Manejar las solicitudes HTTP de Next.js
  server.all('*', (req, res) => {
    return handle(req, res);
  });

  httpServer.listen(3000, () => {
    console.log('Servidor escuchando en http://localhost:3000');
  });
});