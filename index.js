const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const { registerSocketHandlers } = require("./socket");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "https://senditui.vercel.app",
    methods: ["GET", "POST"],
  },

  maxHttpBufferSize: 1e6,

  pingTimeout: 60000,
  pingInterval: 25000,
});

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.send("File Transfer Server Running");
});

registerSocketHandlers(io);

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});