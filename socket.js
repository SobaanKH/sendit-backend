const {
  rooms,
  createRoom,
  joinRoom,
  getRoomBySocket,
  deleteRoom,
} = require("./roomManager");

function generateCode() {
  return Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();
}

function registerSocketHandlers(io) {
  io.on("connection", (socket) => {
    console.log("CONNECTED:", socket.id);

    /* CREATE ROOM */
    socket.on("create-room", () => {
      let code;

      do {
        code = generateCode();
      } while (rooms.has(code));

      createRoom(code, socket.id);

      socket.join(code);

      socket.emit("room-created", {
        code,
      });

      console.log("Room created:", code);
    });

    /* JOIN ROOM */
    socket.on("join-room", ({ code }) => {
      const result = joinRoom(code, socket.id);

      if (result.error) {
        socket.emit("join-error", {
          message: result.error,
        });

        return;
      }

      socket.join(code);

      console.log(`${socket.id} joined ${code}`);

      socket.emit("join-success");

      io.to(code).emit("receiver-joined");
    });

    /* FILE META */
    socket.on("file-meta", ({ code, meta }) => {
      socket.to(code).emit("file-meta", {
        meta,
      });
    });

    /* FILE CHUNK */
    socket.on(
      "file-chunk",
      ({ code, chunk, chunkIndex }, callback) => {
        socket.to(code).emit("file-chunk", {
          chunk,
          chunkIndex,
        });

        if (callback) {
          callback();
        }
      }
    );

    /* FILE DONE */
    socket.on("file-done", ({ code }) => {
      socket.to(code).emit("file-done");
    });

    /* CANCEL */
    socket.on("transfer-cancelled", ({ code }) => {
      socket.to(code).emit(
        "transfer-cancelled"
      );

      deleteRoom(code);
    });

    /* DISCONNECT */
    socket.on("disconnect", () => {
      console.log(
        "Disconnected:",
        socket.id
      );

      setTimeout(() => {
        const roomData =
          getRoomBySocket(socket.id);

        if (!roomData) return;

        const { code, room } = roomData;

        const senderAlive =
          io.sockets.sockets.get(
            room.sender
          );

        const receiverAlive =
          io.sockets.sockets.get(
            room.receiver
          );

        if (
          senderAlive ||
          receiverAlive
        ) {
          return;
        }

        socket.to(code).emit(
          "peer-disconnected"
        );

        deleteRoom(code);

        console.log(
          "Room deleted:",
          code
        );
      }, 5000);
    });
  });
}

module.exports = {
  registerSocketHandlers,
};