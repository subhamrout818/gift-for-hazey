const moods = { flower: "✿", heart: "♡", star: "✦" };
const state = { mood: "flower", color: "#eca6b6", size: 36, image: null };
const glyph = document.querySelector("#cursor-glyph");
const spot = document.querySelector("#cursor-spot");
const trail = document.querySelector("#cursor-trail");
const canvas = document.querySelector("#preview-canvas");
const slider = document.querySelector("#size-slider");
const starterCursor = new Image();
starterCursor.src = "assets/hazey-flower-cursor.png";

function updateCursor() {
  spot.style.setProperty("--rose", state.color);
  glyph.style.color = state.color;
  const previewSize = Math.min(95, Math.max(58, 58 + (state.size - 24) * .92));
  spot.style.width = `${previewSize}px`;
  spot.style.height = `${previewSize}px`;
  const imageSource = state.mood === "flower" ? starterCursor.src : state.mood === "hazey" ? "assets/hazey-photo.jpg" : state.mood === "custom" ? state.image : null;
  if (imageSource) {
    glyph.innerHTML = `<img src="${imageSource}" alt="${state.mood === "flower" ? "Hazey flower cursor" : state.mood === "hazey" ? "Hazey photo cursor" : "Your custom cursor"}" />`;
    spot.classList.add("custom");
  } else {
    glyph.textContent = moods[state.mood] || moods.flower;
    spot.classList.remove("custom");
  }
  spot.classList.toggle("photo", state.mood === "hazey");
  trail.style.width = `${state.size}px`;
  trail.style.height = `${state.size}px`;
  trail.classList.toggle("photo", state.mood === "hazey");
  if (imageSource) {
    trail.innerHTML = `<img src="${imageSource}" alt="" style="width:${state.size}px;height:${state.size}px;object-fit:contain" />`;
  } else {
    trail.textContent = moods[state.mood] || moods.flower;
    trail.style.fontSize = `${state.size}px`;
    trail.style.lineHeight = "1";
    trail.style.color = state.color;
  }
}

document.querySelectorAll(".mood").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".mood").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  state.mood = button.dataset.mood;
  if (state.mood === "custom" && !state.image) document.querySelector("#image-upload").click();
  updateCursor();
}));

document.querySelectorAll(".swatch").forEach(button => button.addEventListener("click", () => {
  if (!button.dataset.color) return;
  document.querySelectorAll(".swatch").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  state.color = button.dataset.color;
  document.querySelector("#hex-label").textContent = state.color.toUpperCase();
  document.querySelector("#custom-color").value = state.color;
  updateCursor();
}));

document.querySelector("#custom-color").addEventListener("input", event => {
  state.color = event.target.value;
  document.querySelectorAll(".swatch").forEach(item => item.classList.remove("active"));
  document.querySelector("#hex-label").textContent = state.color.toUpperCase();
  updateCursor();
});

slider.addEventListener("input", () => {
  state.size = Number(slider.value);
  document.querySelector("#size-value").textContent = state.size;
  const progress = ((state.size - slider.min) / (slider.max - slider.min)) * 100;
  slider.style.background = `linear-gradient(to right,#d99da7 ${progress}%,#eee7e3 ${progress}%)`;
  updateCursor();
});

document.querySelector("#image-upload").addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return;
  if (state.image) URL.revokeObjectURL(state.image);
  state.image = URL.createObjectURL(file);
  state.mood = "custom";
  document.querySelectorAll(".mood").forEach(item => item.classList.toggle("active", item.dataset.mood === "custom"));
  document.querySelector(".upload b").textContent = file.name;
  document.querySelector(".upload small").textContent = "Looking cute already · click to change";
  updateCursor();
});

canvas.addEventListener("pointermove", event => {
  const bounds = canvas.getBoundingClientRect();
  trail.style.left = `${event.clientX - bounds.left}px`;
  trail.style.top = `${event.clientY - bounds.top}px`;
  trail.classList.add("visible");
});
canvas.addEventListener("pointerleave", () => trail.classList.remove("visible"));

function makeCursorPng() {
  const size = 128;
  const output = document.createElement("canvas");
  output.width = size; output.height = size;
  const context = output.getContext("2d");
  const imageSource = state.mood === "flower" ? starterCursor.src : state.mood === "hazey" ? "assets/hazey-photo.jpg" : state.mood === "custom" ? state.image : null;
  if (imageSource) {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(108 / img.width, 108 / img.height);
      const width = img.width * scale, height = img.height * scale;
      context.drawImage(img, (size - width) / 2, (size - height) / 2, width, height);
      save(output);
    };
    img.src = imageSource;
    return;
  }
  context.fillStyle = state.color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `96px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  context.fillText(moods[state.mood] || moods.flower, 64, 64);
  save(output);
}
function save(canvas) {
  const link = document.createElement("a");
  link.download = `hazey-cursor-${state.mood}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
document.querySelector("#download").addEventListener("click", makeCursorPng);

document.querySelector("#reset").addEventListener("click", () => {
  state.mood = "flower"; state.color = "#eca6b6"; state.size = 36;
  if (state.image) URL.revokeObjectURL(state.image);
  state.image = null;
  document.querySelectorAll(".mood").forEach(item => item.classList.toggle("active", item.dataset.mood === "flower"));
  document.querySelectorAll(".swatch").forEach(item => item.classList.toggle("active", item.dataset.color === state.color));
  document.querySelector("#hex-label").textContent = state.color.toUpperCase();
  document.querySelector("#custom-color").value = state.color;
  document.querySelector("#size-value").textContent = "36";
  document.querySelector("#image-upload").value = "";
  document.querySelector(".upload b").textContent = "Bring your own picture";
  document.querySelector(".upload small").textContent = "PNG, GIF or JPG · just for this preview";
  slider.value = 36; slider.style.background = "linear-gradient(to right,#d99da7 30%,#eee7e3 30%)";
  updateCursor();
});
updateCursor();
