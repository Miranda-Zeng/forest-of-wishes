'use strict';

const socketIO = require('socket.io');
const express = require('express');
const path = require('path');
const fs = require('fs');
const app = module.exports.app = express();
const port = process.env.PORT || 3000;

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, '/index.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

const server = app.listen(port, () => {
  console.log("Listening on port: " + port);
});

const io = socketIO(server);

const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "trees.json");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]");
}

let treeHistory = JSON.parse(
  fs.readFileSync(dataFile, "utf8")
);

io.on('connection', function (socket) {
  console.log('Client connected:', socket.id);

  socket.emit('treeHistory', treeHistory);

  socket.on('newTree', function (data) {
    treeHistory.push(data);
    try {
      fs.writeFileSync(dataFile + ".tmp", JSON.stringify(treeHistory));
      fs.renameSync(dataFile + ".tmp", dataFile);
    } catch (error) {
      treeHistory.pop();
      console.error("Unable to save tree:", error);
      return;
    }
    io.emit('treeResponse', data);
  });

  socket.on('disconnect', function () {
    console.log('Client disconnected');
  });
});
