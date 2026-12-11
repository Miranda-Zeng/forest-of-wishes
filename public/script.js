const socket = io();
socket.on('connect', function () {
  console.log('Connected to server!');
});

const wishSound = new Audio("sounds/open-wish.mp3");
const uploadSound = new Audio("sounds/upload-wish.mp3");
uploadSound.volume = 0.4;
wishSound.volume = 0.4;


let brushColor = null;
let myLocation = null;
let uploadedPhoto = null;

function setup() {
  let canvas = createCanvas(350,420);
  canvas.parent("canva");
  background("#FFF8EF");

  canvas.elt.addEventListener("pointerdown", startDrawing);
  canvas.elt.addEventListener("pointermove", keepDrawing);
  canvas.elt.addEventListener("pointerup", stopDrawing);
  canvas.elt.addEventListener("pointercancel", stopDrawing);
}

let drawing = false;
let lastX, lastY;
let activePointer = null;

function startDrawing(event) {
  if (brushColor === null) return;
  if (drawing || event.button !== 0) return;

  drawing = true;
  activePointer = event.pointerId;
  lastX = event.offsetX;
  lastY = event.offsetY;
  event.currentTarget.setPointerCapture(event.pointerId);
}

function keepDrawing(event) {
  if (!drawing || event.pointerId !== activePointer) return;

  let x = event.offsetX;
  let y = event.offsetY;

  stroke(brushColor);
  strokeWeight(8);
  strokeCap(ROUND);

  line(lastX, lastY, x, y);

  lastX = x;
  lastY = y;
}

function stopDrawing(event) {
  if (event.pointerId !== activePointer) return;

  drawing = false;
  activePointer = null;
}


function changeColor(color) {
  brushColor = color;
}

function clearCanvas() {
  background("#FFF8EF");
}

function finishTree() {
  let wish = document.getElementById("wish").value;
  if (wish.trim() === "") {
    alert("Please write a wish first!");
    return;
  }
  if (document.getElementById("photoPage").style.display === "block") {
    if (!uploadedPhoto) {
      alert("Please choose a photo first!");
      return;
    }
    document.getElementById("treePreview").src = uploadedPhoto;
  } else {
    let canvas = document.querySelector("#canva canvas");
    document.getElementById("treePreview").src = canvas.toDataURL("image/png");
  }
  document.getElementById("wishPreview").textContent = wish;
  document.getElementById("preview").style.display = "flex";
}

function closePreview() {
  document.getElementById("preview").style.display = "none";
}

function showForest(){
  document.getElementById("preview").style.display = "none";
  document.getElementById("forest").style.display = "block";
  document.getElementById("drawingPage").style.display = "none";
  document.body.style.backgroundColor = "#F5EBC0";
}

function uploadTree() {
  let image = document.getElementById("treePreview").src;
  let wish = document.getElementById("wish").value.trim();
  uploadSound.currentTime = 0;
  uploadSound.play().catch(function (error) {
    console.log("Audio error:", error.message);
  });
  socket.emit("newTree", { image: image, wish: wish, location: myLocation });
  showForest();
}

function addTree(data) {
  let newTree = document.createElement("img");
  newTree.src = data.image;
  newTree.className = "forestTree";
  newTree.addEventListener("click", function () {
    forestPaused = true;
    wishSound.pause();
    wishSound.currentTime = 0;
    wishSound.play().catch(function (error) {
      console.log("Sound unavailable:", error.message);
    });
    document.getElementById("message").textContent = data.wish;
    document.getElementById("giftTree").src = data.image;
    document.getElementById("treePopup").style.display = "flex";
    let distanceText = document.getElementById("distance");
    if (data.location && myLocation) {
      let km = calculateDistance(
        data.location.lat,
        data.location.lon,
        myLocation.lat,
        myLocation.lon
      );
      distanceText.textContent = "This wish traveled about " + km + " km to reach you.";
    } else {
      distanceText.textContent = "From somewhere in the world 🌎";
    }

  });
  document.getElementById("trees").appendChild(newTree);
}

function closeCard() {
  document.getElementById("treePopup").style.display = "none";
  forestPaused = false;
  wishSound.pause();
  wishSound.currentTime = 0;
}

function drawAnother() {
  document.getElementById("forest").style.display = "none";
  document.getElementById("drawingPage").style.display = "block";
  clearCanvas();
  document.getElementById("wish").value = "";
  brushColor = null;
  backToDrawing();
  document.body.style.backgroundColor = "#E9D9EC";
}

socket.on("treeResponse", function (data) {
  addTree(data);
})

socket.on("treeHistory", function (history) {
  document.getElementById("trees").innerHTML = "";
  history.forEach(function (data) {
    addTree(data);
  });
});

function getLocation() {
  navigator.geolocation.getCurrentPosition(
    function (position) {
      myLocation = {
        lat: Math.round(position.coords.latitude),
        lon: Math.round(position.coords.longitude)
      };
      document.getElementById("locationbtn").textContent = "Location Shared ✓";
    },
    function (error) {
      console.log(error.message);
      alert("Location unavailable. You can still upload your tree!");
    }
  );
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;

  let dLat = (lat2 - lat1) * Math.PI / 180;
  let dLon = (lon2 - lon1) * Math.PI / 180;

  let a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

let direction = 1;
let forestPaused = false;

function moveForest() {
  let forest = document.getElementById("trees");

  if (!forestPaused && forest.scrollWidth > forest.clientWidth) {
    let maxScroll = forest.scrollWidth - forest.clientWidth;

    forest.scrollLeft += 0.5 * direction;

    if (forest.scrollLeft >= maxScroll) {
      direction = -1;
    } else if (forest.scrollLeft <= 0) {
      direction = 1;
    }
  }

  requestAnimationFrame(moveForest);
}

moveForest();

let trees = document.getElementById("trees");

trees.addEventListener("touchstart", function () {
  forestPaused = true;
});

trees.addEventListener("touchend", function () {
  forestPaused = false;
});


function showPhotoPage() {
  document.getElementById("canva").style.display = "none";
  document.getElementById("colors").style.display = "none";
  document.getElementById("photobtn").style.display = "none";

  document.getElementById("photoPage").style.display = "block";
}

function backToDrawing() {
  uploadedPhoto = null;
  document.getElementById("photoInput").value = "";
  document.getElementById("photoPreview").style.display = "none";
  document.getElementById("canva").style.display = "flex";
  document.getElementById("colors").style.display = "flex";
  document.getElementById("photobtn").style.display = "block";
  document.getElementById("photoPage").style.display = "none";
}

function loadPhoto(file) {
  if (!file) return;
  let img = new Image();
  let url = URL.createObjectURL(file);
  img.onload = function () {
    let scale = Math.min(1, 600 / Math.max(img.width, img.height));
    let canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    let ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    uploadedPhoto = canvas.toDataURL("image/jpeg", 0.8);
    document.getElementById("photoPreview").src = uploadedPhoto;
    document.getElementById("photoPreview").style.display = "block";
    URL.revokeObjectURL(url);
  };
  img.onerror = function () {
    URL.revokeObjectURL(url);
    alert("Unable to open this photo. Please try another one.");
  };
  img.src = url;
}