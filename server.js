'use strict';

const socketIO = require('socket.io');
const express = require('express');
const path = require('path');
const app = module.exports.app = express();
const port = process.env.PORT || 3000;

app.get('/', function(req, res) {
  res.sendFile(path.join(__dirname, '/index.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

const server = app.listen(port, () => {
  console.log("Listening on port: " + port);
});

const io = socketIO(server);

let treeHistory = [];

io.on('connection', function(socket) {
  console.log('Client connected:', socket.id);

  socket.emit('treeHistory', treeHistory);

  socket.on('newTree', function(data) {
    treeHistory.push(data);
    io.emit('treeResponse', data);
  });

  socket.on('disconnect', function() {
    console.log('Client disconnected');
  });
});
