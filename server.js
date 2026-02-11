require("dotenv").config();
const path = require("path");
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const connectDb = require("./config/db");
const GroupMessage = require("./models/GroupMessage");
const PrivateMessage = require("./models/PrivateMessage");

const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
const messageRoutes = require("./routes/messages");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/view", express.static(path.join(__dirname, "view")));

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/messages", messageRoutes);

// Default page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "view","login.html"));
});

const ROOMS = ["devops", "cloud computing", "covid19", "sports", "nodeJS"];

// store username in socketIdMap for private messaging
const onlineUsers = new Map();

io.on("connection", (socket) => {
    // client should send username
    // client emits register_user after login
    socket.on("register_user", ({username}) => {
        if (!username) return;
        onlineUsers.set(username, socket.id);
        io.emit("online_users", Array.from(onlineUsers.keys())); // broadcast online users to everyone using io.emit
    });

    // join room
    socket.on("join_room", async ({ username, room}) => {
        if( !username || !room ) return;
        if (!ROOMS.includes(room)) return;

        //leave previous room if stored
        if (socket.data.room) {
            socket.leave(socket.data.room);
            socket.to(socket.data.room).emit("system", { message: `${username} left ${socket.data.room}`});
            // socket.to(room).emit(..) sends to everyone in that room except the sender
        }

        socket.join(room);
        socket.data.room = room;
        socket.data.username = username;

        // io.emit(...) - send to all connected users
        // socket.emit(...) - send to only this user
        socket.emit("rooms_list", ROOMS); // send list to this user
        socket.emit("joined_room", {room}); // tell this user they joined
        socket.to(room).emit("system", { message: `${username} joined ${room}`}); // tell other people in room
    });

    // leave room
    socket.on("leave_room", ({username}) => {
        const room = socket.data.room;
        if (!room) return;

        socket.leave(room);
        socket.to(room).emit("system", { message : `${username} left ${room}`});

        socket.data.room = null;
        socket.emit("left_room", { message: " You left the room"});
    });

    // group message
    socket.on("group_message", async ({ from_user, room, message}) => {
        if( !from_user || !room || !message) return;
        if(!ROOMS.includes(room)) return;

        const saved = await GroupMessage.create({ from_user, room, message});
        io.to(room).emit("group_message", saved); // send to all sockets in that room including the sender
    });

    // private message
    socket.on("private_message", async ({ from_user, to_user, message}) => {
        if (!from_user || !to_user || !message) return;

        // save message in db
        const saved = await PrivateMessage.create({ from_user, to_user, message});

        //send the message back to sender (so that sender sees it immediately)
        socket.emit("private_message", saved);

        // Deliver to receiver if online
        // if receiver is offline, message will be saved in db and they can see it later
        const toSocketId = onlineUsers.get(to_user);
        if(toSocketId) {
            io.to(toSocketId).emit("private_message", saved);
        }
    })

    // typing indicator (room)
    socket.on("typing", ({ username, room, isTyping}) => {
        if(!room) return;
        socket.to(room).emit("typing", { username, isTyping: !!isTyping}); // tell everyone except the sender
        // !!isTyping forces it to true/false
    })

    // When user closed tab/ lose connection, remove them from online map & broadcast the updated list
    socket.on("disconnect", () => {
        const username = socket.data.username;
        if ( username) {
            onlineUsers.delete(username);
        }
        io.emit("online_users", Array.from(onlineUsers.keys()));
    })
});


const PORT = process.env.PORT || 3000;
(async () => {
    await connectDb(process.env.DB_URL);
    server.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    })
})();