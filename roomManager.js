const rooms = new Map();

function createRoom(code, socketId) {
  rooms.set(code, {
    sender: socketId,
    receiver: null,
  });
}

function joinRoom(code, socketId) {
  const room = rooms.get(code);

  if (!room) {
    return { error: "Invalid code" };
  }

  if (room.receiver) {
    return { error: "Room is full" };
  }

  room.receiver = socketId;

  return {
    success: true,
    room,
  };
}

function getRoomBySocket(socketId) {
  for (const [code, room] of rooms.entries()) {
    if (
      room.sender === socketId ||
      room.receiver === socketId
    ) {
      return {
        code,
        room,
      };
    }
  }

  return null;
}

function deleteRoom(code) {
  rooms.delete(code);
}

module.exports = {
  rooms,
  createRoom,
  joinRoom,
  getRoomBySocket,
  deleteRoom,
};