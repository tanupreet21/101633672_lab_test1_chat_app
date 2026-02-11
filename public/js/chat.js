const user = JSON.parse(localStorage.getItem("chat_user") || null);
if (!user) {
  window.location.href = "/view/login.html";
}

const socket = io();
let currentRoom = null;

// If the private mode is active, we send private messages
let privateModeUser = null;

$("#me").text(user.username);

// register user for private messaging routing
socket.emit("register_user", { username: user.username });

// Rooms list
const ROOMS = ["devops", "cloud computing", "covid19", "sports", "nodeJS"];
ROOMS.forEach((r) =>
  $("#roomSelect").append(`<option value="${r}">${r}</option>`)
);

// load users for dropdown
async function loadUsers() {
  const res = await fetch("/api/users");
  const users = await res.json();
  $("#userSelect").empty();
  users
    .filter((u) => u.username !== user.username)
    .forEach((u) =>
      $("#userSelect").append(
        `<option value="${u.username}">${u.username}</option>`
      )
    );
}

loadUsers();

function addMsg({ from_user, message, room, to_user, date_sent }, type) {
  const isMe = from_user === user.username;
  const klass = type === "system" ? "system" : isMe ? "me" : "other";

  const meta = [];
  if (room) meta.push(`#${room}`);
  if (to_user) meta.push(`→ ${to_user}`);
  const metaText = meta.length
    ? ` <small class="text-muted">(${meta.join(" ")})</small>`
    : "";

  const time = date_sent ? new Date(date_sent).toLocaleString() : "";
  const html = `
      <div class="msg ${klass}">
        <div><b>${from_user || "System"}</b>${metaText}</div>
        <div>${escapeHtml(message)}</div>
        <small class="text-muted">${time}</small>
      </div>`;
  $("#chatBox").append(html);
  $("#chatBox").scrollTop($("#chatBox")[0].scrollHeight);
}

function escapeHtml(str) {
  return String(str).replace(
    /[&<>"']/g,
    (s) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      }[s])
  );
}

// join room
$("#joinBtn").on("click", async () => {
  privateModeUser = null;
  $("#chatBox").empty();

  const room = $("#roomSelect").val();
  socket.emit("join_room", { username: user.username, room });

  // load history
  const res = await fetch(`/api/messages/group/${encodeURIComponent(room)}`);
  const msgs = await res.json();
  msgs.forEach((m) => addMsg(m, "group"));
});

// leave room
$("#leaveBtn").on("click", () => {
  privateModeUser = null;
  socket.emit("leave_room", { username: user.username });
  currentRoom = null;
  $("#currentRoom").text("None");
});

// load private chat
$("#loadPrivateBtn").on("click", async () => {
  $("#chatBox").empty();
  privateModeUser = $("#userSelect").val();
  $("#currentRoom").text(`Private with ${privateModeUser}`);

  const res = await fetch(
    `/api/messages/private?u1=${encodeURIComponent(
      user.username
    )}&u2=${encodeURIComponent(privateModeUser)}`
  );
  const msgs = await res.json();
  msgs.forEach((m) => addMsg(m, "private"));
});

socket.on("joined_room", ({ room }) => {
  currentRoom = room;
  $("#currentRoom").text(room);
});

socket.on("left_room", ({ message }) => {
  addMsg({ from_user: "System", message }, "system");
});

// incoming group messages
socket.on("group_message", (msg) => {
  // only show if you are currently in that room
  if (currentRoom && msg.room === currentRoom && !privateModeUser)
    addMsg(msg, "group");
});

// incoming private messages
socket.on("private_message", (msg) => {
  // show if private mode matches OR if message is to me (so I see it)
  if (
    privateModeUser === msg.from_user ||
    privateModeUser === msg.to_user ||
    msg.to_user === user.username
  ) {
    addMsg(msg, "private");
  }
});

// system info
socket.on("system", (data) =>
  addMsg({ from_user: "System", message: data.message }, "system")
);

// typing indicator
let typingTimeout = null;

$("#messageInput").on("input", () => {
  if (!currentRoom || privateModeUser) return;

  socket.emit("typing", {
    username: user.username,
    room: currentRoom,
    isTyping: true,
  });
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit("typing", {
      username: user.username,
      room: currentRoom,
      isTyping: false,
    });
  }, 600);
});

socket.on("typing", ({ username, isTyping }) => {
  if (!currentRoom || privateModeUser) return;
  if (isTyping) $("#typingIndicator").text(`${username} is typing...`);
  else $("#typingIndicator").text("");
});

// send message
$("#sendBtn").on("click", () => sendMessage());
$("#messageInput").on("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const message = $("#messageInput").val().trim();
  if (!message) return;

  if (privateModeUser) {
    socket.emit("private_message", {
      from_user: user.username,
      to_user: privateModeUser,
      message,
    });
  } else {
    if (!currentRoom)
      return addMsg(
        { from_user: "System", message: "Join a room first." },
        "system"
      );
    socket.emit("group_message", {
      from_user: user.username,
      room: currentRoom,
      message,
    });
    socket.emit("typing", {
      username: user.username,
      room: currentRoom,
      isTyping: false,
    });
  }

  $("#messageInput").val("");
}

// logout
$("#logoutBtn").on("click", () => {
  localStorage.removeItem("chat_user");
  window.location.href = "/view/login.html";
});
