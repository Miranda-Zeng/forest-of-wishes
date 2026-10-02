let socket = io();

// target slider
// let slider = document.querySelector('#rotation-slider');
// console.log(slider);

let selectedEmoji = "😃";

const emojiButtons = document.querySelectorAll(".emoji-button");
const emojiSpace = document.querySelector("#emoji-space");


emojiButtons.forEach(function(button){
    button.addEventListener("click", function(){
        selectedEmoji = button.textContent;
        emojiButtons.forEach(function(item){
            item.classList.remove("selected");
          });
        button.classList.add("selected");
    });
});

emojiSpace.addEventListener("click", function(e){
    const data = {emoji:selectedEmoji, x:e.offsetX, y:e.offsetY};
    socket.emit("emoji", data);  
})

socket.on("emojiResponse", function(data){
    const emoji = document.createElement("div");
    emoji.classList.add("placed-emoji");
    emoji.textContent = data.emoji;
    emoji.style.left = data.x + "px";
    emoji.style.top = data.y + "px";
    emojiSpace.appendChild(emoji);
})