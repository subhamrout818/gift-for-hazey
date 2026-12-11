const moods = { flower: "✿", heart: "♡", star: "✦" };
const state = { mood: "flower", color: "#eca6b6", size: 36, image: null, originalImage: null, removedImage: null, removeRequest: 0, hovered: false };
const glyph = document.querySelector("#cursor-glyph");
const spot = document.querySelector("#cursor-spot");
const trail = document.querySelector("#cursor-trail");
const canvas = document.querySelector("#preview-canvas");
const slider = document.querySelector("#size-slider");
const starterCursor = new Image();
starterCursor.src = "assets/hazey-flower-cursor.png";
const meCursor = new Image();
meCursor.src = "assets/me-cutout.png";
const anyaCursors = { normal: new Image(), hover: new Image() };
anyaCursors.normal.src = "assets/anya-normal.png";
anyaCursors.hover.src = "assets/anya-hover.png";

function updateCursor() {
  spot.style.setProperty("--rose", state.color);
  glyph.style.color = state.color;
  const previewSize = Math.min(95, Math.max(58, 58 + (state.size - 24) * .92));
  spot.style.width = `${previewSize}px`;
  spot.style.height = `${previewSize}px`;
  const imageSource = state.mood === "flower" ? starterCursor.src : state.mood === "me" ? "assets/me-cutout.png" : state.mood === "anya" ? `assets/anya-${state.hovered ? "hover" : "normal"}.png` : state.mood === "custom" ? state.image : null;
  document.body.classList.toggle("anya-active", state.mood === "anya");
  document.querySelector("#global-anya-image").src = state.mood === "anya" && state.hovered ? "assets/anya-hover.png" : "assets/anya-normal.png";
  if (imageSource) {
    const alt = state.mood === "flower" ? "Hazey flower cursor" : state.mood === "me" ? "Your photo cutout cursor" : state.mood === "anya" ? "Anya cursor" : "Your custom cursor";
    glyph.innerHTML = `<img src="${imageSource}" alt="${alt}" />`;
    spot.classList.add("custom");
  } else {
    glyph.textContent = moods[state.mood] || moods.flower;
    spot.classList.remove("custom");
  }
  spot.classList.toggle("photo", state.mood === "me");
  spot.classList.toggle("anya", state.mood === "anya");
  trail.style.width = `${state.size}px`;
  trail.style.height = `${state.size}px`;
  trail.classList.toggle("photo", state.mood === "me");
  trail.classList.toggle("anya", state.mood === "anya");
  document.querySelector("#hover-target").hidden = state.mood !== "anya";
  document.querySelector("#anya-downloads").hidden = state.mood !== "anya";
  document.querySelector("#bg-options").hidden = state.mood !== "custom" || !state.originalImage;
  document.querySelector("#download").querySelector("span").textContent = state.mood === "anya" ? "Download Anya normal cursor" : "Download cursor for Windows";
  document.querySelector("#download-hint").innerHTML = state.mood === "anya" ? 'Set this one as <b>Normal Select</b>; the little hover version is below <span>♡</span>' : 'A ready-to-use <b>.cur</b> file, made just for you <span>♡</span>';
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
  state.hovered = false;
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

const mediaPipeBase = "https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747";
let selfieSegmentation = null;
let selfieSegmentationPromise = null;

function loadSelfieSegmentation() {
  if (selfieSegmentation) return Promise.resolve(selfieSegmentation);
  if (!selfieSegmentationPromise) {
    selfieSegmentationPromise = new Promise((resolve, reject) => {
      if (window.SelfieSegmentation) return resolve();
      const script = document.createElement("script");
      script.src = `${mediaPipeBase}/selfie_segmentation.js`;
      script.crossOrigin = "anonymous";
      script.onload = resolve;
      script.onerror = () => reject(new Error("Could not load the background remover."));
      document.head.appendChild(script);
    }).then(async () => {
      const model = new window.SelfieSegmentation({ locateFile: file => `${mediaPipeBase}/${file}` });
      model.setOptions({ modelSelection: 1 });
      await model.initialize();
      selfieSegmentation = model;
      return model;
    }).catch(error => {
      selfieSegmentationPromise = null;
      throw error;
    });
  }
  return selfieSegmentationPromise;
}

function removeImageBackground(source) {
  return new Promise(async (resolve, reject) => {
    try {
      const model = await loadSelfieSegmentation();
      const image = new Image();
      image.onload = async () => {
        try {
          model.onResults(results => {
            const width = results.image.width || image.naturalWidth;
            const height = results.image.height || image.naturalHeight;
            const output = document.createElement("canvas");
            output.width = width;
            output.height = height;
            const context = output.getContext("2d");
            context.drawImage(results.image, 0, 0, width, height);
            context.globalCompositeOperation = "destination-in";
            context.filter = "blur(1px)";
            context.drawImage(results.segmentationMask, 0, 0, width, height);
            context.filter = "none";
            context.globalCompositeOperation = "source-over";
            output.toBlob(blob => blob ? resolve(blob) : reject(new Error("Could not create a transparent image.")), "image/png");
          });
          await model.send({ image });
        } catch (error) { reject(error); }
      };
      image.onerror = () => reject(new Error("Could not open this image."));
      image.src = source;
    } catch (error) { reject(error); }
  });
}

document.querySelectorAll('input[name="bg-mode"]').forEach(input => input.addEventListener("change", async event => {
  if (!state.originalImage) return;
  if (event.target.value === "keep") {
    state.removeRequest++;
    state.image = state.originalImage;
    document.querySelector("#bg-status").textContent = "Keeping the whole picture.";
    updateCursor();
    return;
  }

  if (state.removedImage) {
    state.image = state.removedImage;
    document.querySelector("#bg-status").textContent = "Background removed. Choose Keep full picture to switch back.";
    updateCursor();
    return;
  }

  const request = ++state.removeRequest;
  document.querySelector("#bg-status").textContent = "Removing background… first use loads the model; your image stays on this device.";
  document.querySelector('input[name="bg-mode"][value="remove"]').disabled = true;
  try {
    const cutout = await removeImageBackground(state.originalImage);
    if (request !== state.removeRequest) return;
    if (state.removedImage) URL.revokeObjectURL(state.removedImage);
    state.removedImage = URL.createObjectURL(cutout);
    state.image = state.removedImage;
    document.querySelector("#bg-status").textContent = "Background removed. Choose Keep full picture to switch back.";
    updateCursor();
  } catch (error) {
    if (request === state.removeRequest) {
      document.querySelector('input[name="bg-mode"][value="keep"]').checked = true;
      document.querySelector("#bg-status").textContent = "Could not remove the background. Check your internet connection and try again.";
      state.image = state.originalImage;
      updateCursor();
    }
  } finally {
    document.querySelector('input[name="bg-mode"][value="remove"]').disabled = false;
  }
}));

document.querySelector("#image-upload").addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return;
  state.removeRequest++;
  [...new Set([state.image, state.originalImage, state.removedImage].filter(Boolean))].forEach(url => URL.revokeObjectURL(url));
  state.originalImage = URL.createObjectURL(file);
  state.removedImage = null;
  state.image = state.originalImage;
  state.mood = "custom";
  document.querySelector('input[name="bg-mode"][value="keep"]').checked = true;
  document.querySelector('input[name="bg-mode"][value="remove"]').disabled = false;
  document.querySelector("#bg-status").textContent = "Your picture stays on your device.";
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

document.addEventListener("pointermove", event => {
  const cursor = document.querySelector("#global-anya-cursor");
  cursor.style.left = `${event.clientX}px`;
  cursor.style.top = `${event.clientY}px`;
  cursor.classList.add("visible");
  const hoverable = event.target.closest("a,button,input,select,textarea,label,[role='button'],[data-hover-target]");
  const hovered = state.mood === "anya" && Boolean(hoverable);
  if (hovered !== state.hovered) {
    state.hovered = hovered;
    updateCursor();
  }
});
window.addEventListener("blur", () => document.querySelector("#global-anya-cursor").classList.remove("visible"));
document.addEventListener("mouseleave", () => document.querySelector("#global-anya-cursor").classList.remove("visible"));

function downloadStaticCursor(path, filename) {
  const link = document.createElement("a");
  link.href = path;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function downloadCursor(variant = "normal") {
  if (state.mood === "flower") return downloadStaticCursor("assets/cursors/flower.cur", "hazey-flower.cur");
  if (state.mood === "me") return downloadStaticCursor("assets/cursors/me.cur", "me-cursor.cur");
  if (state.mood === "anya") return downloadStaticCursor(`assets/cursors/anya-${variant}.cur`, `anya-cursor-${variant}.cur`);
  makeCursorFile(variant);
}

function makeCursorFile(variant = "normal") {
  const size = 128;
  const output = document.createElement("canvas");
  output.width = size; output.height = size;
  const context = output.getContext("2d");
  let image = null;
  if (state.mood === "flower") image = starterCursor;
  if (state.mood === "me") image = meCursor;
  if (state.mood === "anya") image = anyaCursors[variant];
  if (state.mood === "custom") image = glyph.querySelector("img");
  if (image) {
    if (!image.complete || !image.naturalWidth) {
      document.querySelector("#download-hint").textContent = "Cursor image is still loading — click download again in a moment.";
      return;
    }
    const scale = Math.min(108 / image.naturalWidth, 108 / image.naturalHeight);
    const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
    save(output, variant);
    return;
  }
  context.fillStyle = state.color;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `96px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  context.fillText(moods[state.mood] || moods.flower, 64, 64);
  save(output, variant);
}
function save(canvas, variant) {
  const width = canvas.width;
  const height = canvas.height;
  const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    for (let channel = 0; channel < 3; channel++) {
      pixels[i + channel] = Math.max(0, Math.min(255, Math.round((pixels[i + channel] - 128) * 1.12 + 115)));
    }
    pixels[i + 3] = Math.min(255, Math.round(pixels[i + 3] * 1.35));
  }
  const xorStride = width * 4;
  const andStride = Math.ceil(width / 32) * 4;
  const xorBytes = xorStride * height;
  const andBytes = andStride * height;
  const dibBytes = 40 + xorBytes + andBytes;
  const file = new ArrayBuffer(22 + dibBytes);
  const view = new DataView(file);
  view.setUint16(0, 0, true);
  view.setUint16(2, 2, true);
  view.setUint16(4, 1, true);
  view.setUint8(6, width === 256 ? 0 : width);
  view.setUint8(7, height === 256 ? 0 : height);
  view.setUint8(8, 0);
  view.setUint8(9, 0);
  const hotspot = state.mood === "flower" ? 8 : 64;
  view.setUint16(10, hotspot, true);
  view.setUint16(12, hotspot, true);
  view.setUint32(14, dibBytes, true);
  view.setUint32(18, 22, true);
  const dibOffset = 22;
  view.setUint32(dibOffset, 40, true);
  view.setInt32(dibOffset + 4, width, true);
  view.setInt32(dibOffset + 8, height * 2, true);
  view.setUint16(dibOffset + 12, 1, true);
  view.setUint16(dibOffset + 14, 32, true);
  view.setUint32(dibOffset + 16, 0, true);
  view.setUint32(dibOffset + 20, xorBytes, true);
  const xorOffset = dibOffset + 40;
  const andOffset = xorOffset + xorBytes;
  for (let y = 0; y < height; y++) {
    const sourceY = height - 1 - y;
    for (let x = 0; x < width; x++) {
      const source = (sourceY * width + x) * 4;
      const target = xorOffset + y * xorStride + x * 4;
      view.setUint8(target, pixels[source + 2]);
      view.setUint8(target + 1, pixels[source + 1]);
      view.setUint8(target + 2, pixels[source]);
      view.setUint8(target + 3, pixels[source + 3]);
      if (pixels[source + 3] < 128) {
        const maskIndex = andOffset + y * andStride + Math.floor(x / 8);
        view.setUint8(maskIndex, view.getUint8(maskIndex) | (0x80 >> (x % 8)));
      }
    }
  }
  const link = document.createElement("a");
  link.download = state.mood === "anya" ? `anya-cursor-${variant}.cur` : state.mood === "me" ? "me-cursor.cur" : `hazey-cursor-${state.mood}.cur`;
  link.href = URL.createObjectURL(new Blob([file], { type: "application/octet-stream" }));
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
document.querySelector("#download").addEventListener("click", () => downloadCursor("normal"));
document.querySelector("#download-hover").addEventListener("click", () => downloadCursor("hover"));

document.querySelector("#reset").addEventListener("click", () => {
  state.mood = "flower"; state.color = "#eca6b6"; state.size = 36;
  state.hovered = false;
  state.removeRequest++;
  [...new Set([state.image, state.originalImage, state.removedImage].filter(Boolean))].forEach(url => URL.revokeObjectURL(url));
  state.image = null;
  state.originalImage = null;
  state.removedImage = null;
  document.querySelectorAll(".mood").forEach(item => item.classList.toggle("active", item.dataset.mood === "flower"));
  document.querySelectorAll(".swatch").forEach(item => item.classList.toggle("active", item.dataset.color === state.color));
  document.querySelector("#hex-label").textContent = state.color.toUpperCase();
  document.querySelector("#custom-color").value = state.color;
  document.querySelector("#size-value").textContent = "36";
  document.querySelector("#image-upload").value = "";
  document.querySelector('input[name="bg-mode"][value="keep"]').checked = true;
  document.querySelector('input[name="bg-mode"][value="remove"]').disabled = false;
  document.querySelector("#bg-status").textContent = "Your picture stays on your device.";
  document.querySelector(".upload b").textContent = "Bring your own picture";
  document.querySelector(".upload small").textContent = "PNG, GIF or JPG · just for this preview";
  slider.value = 36; slider.style.background = "linear-gradient(to right,#d99da7 30%,#eee7e3 30%)";
  updateCursor();
});

const themeToggle = document.querySelector("#theme-toggle");
function applyTheme(theme) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.querySelector(".theme-icon").textContent = dark ? "☀" : "☾";
  themeToggle.querySelector(".theme-label").textContent = dark ? "Light mode" : "Dark mode";
  document.querySelector('meta[name="theme-color"]').content = dark ? "#19171d" : "#fbf7f4";
  try { localStorage.setItem("giftForHazey.theme", dark ? "dark" : "light"); } catch {}
}
themeToggle.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
applyTheme(document.documentElement.dataset.theme || "light");
updateCursor();
