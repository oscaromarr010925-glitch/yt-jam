let player;
let currentRoom = null;
let ignoreEvents = false;

// 🔗 cambia esto por tu dominio railway/render
const socket = io(window.location.origin);

function onYouTubeIframeAPIReady() {
  player = new YT.Player("player", {
    width: 640,
    height: 360,
    videoId: "",
    events: {
      onReady,
      onStateChange
    }
  });
}

function join() {
  currentRoom = document.getElementById("room").value;
  socket.emit("joinRoom", currentRoom);
}

function loadVideo() {
  const id = document.getElementById("video").value;
  player.loadVideoById(id);

  socket.emit("sync", { room: currentRoom, action: "load", value: id });
}

function onReady() {
  socket.on("sync", ({ action, value }) => {
    ignoreEvents = true;

    if (action === "play") player.playVideo();
    if (action === "pause") player.pauseVideo();
    if (action === "seek") player.seekTo(value, true);
    if (action === "load") player.loadVideoById(value);

    setTimeout(() => ignoreEvents = false, 200);
  });
}

function onStateChange(e) {
  if (ignoreEvents) return;

  if (e.data === YT.PlayerState.PLAYING)
    socket.emit("sync", { room: currentRoom, action: "play" });

  if (e.data === YT.PlayerState.PAUSED)
    socket.emit("sync", { room: currentRoom, action: "pause" });
}

setInterval(() => {
  if (player && !ignoreEvents) {
    socket.emit("sync", {
      room: currentRoom,
      action: "seek",
      value: player.getCurrentTime()
    });
  }
}, 2000);
