const items = [
  { src: "cola.png", url: "https://www.coca-cola.com" },
  { src: "pepsi.png", url: "https://www.pepsi.com" },
  { src: "icecream.png", url: "https://www.benjerry.com" },
  { src: "quddle.png", url: "https://example.com/quddle" }
];

let currentIndex = 0;

function showImage() {
  const container = document.getElementById("video-container");
  const item = items[currentIndex];

  const img = document.createElement("img");
  img.src = item.src;
  img.classList.add("pop-image");

  img.addEventListener("click", () => {
    window.open(item.url, "_blank");
  });

  container.appendChild(img);

  setTimeout(() => {
    if (img.parentElement) {
      img.remove();
    }
  }, 3000);

  currentIndex = (currentIndex + 1) % items.length;
}

setTimeout(showImage, 1000);
setInterval(showImage, 4000);
