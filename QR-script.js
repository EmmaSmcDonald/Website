const canvas = document.getElementById("qr-canvas");
const ctx = canvas.getContext("2d");
const input = document.getElementById("text-input");
const placeholder = document.getElementById("placeholder-qr");
const primaryColour = document.getElementById("colour-foreground");
const secondaryColour = document.getElementById("colour-background");
const transparentToggle = document.getElementById("transparent-toggle");
const overlay = document.getElementById("bg-overlay");

let currentSVG = "";//used to store the generated QR code as an svg
let qrGenerated = false;

document.getElementById("generate-btn").addEventListener("click", () => {
  generateQR();
  qrGenerated = true;
});
document.getElementById("export-svg-btn").addEventListener("click", exportSVG);
document.getElementById("export-png-btn").addEventListener("click", exportPNG);
document.getElementById("export-jpg-btn").addEventListener("click", exportJPG);
document.getElementById("export-pdf-btn").addEventListener("click", exportPDF);

transparentToggle.addEventListener("change", () => {
  const isTransparent = transparentToggle.checked;
  secondaryColour.disabled = isTransparent;
  overlay.style.display = isTransparent ? "block" : "none";
});

function generateQR()//used to generate a qr code by passing in parameters from the site into
{
  const text = input.value.trim();
  if (!text) return;

  const fg = primaryColour.value;
  const bg = secondaryColour.value;
  const transparent = transparentToggle.checked;

  const size = 300;
  const border = 4;

  placeholder.style.display = "none";
  canvas.style.display = "block";
  canvas.width = canvas.height = size;
  ctx.clearRect(0, 0, size, size);

  const qr = qrcodegen.QrCode.encodeText(text, qrcodegen.QrCode.Ecc.MEDIUM);
  const scale = size / (qr.size + border * 2);

  if (!transparent) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
  }

  ctx.fillStyle = fg;
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.getModule(x, y)) {
        ctx.fillRect(
          (x + border) * scale,
          (y + border) * scale,
          scale,
          scale
        );
      }
    }
  }

  //make svg version and store it incase we need it
  const viewBox = qr.size + border * 2;
  const svgParts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBox} ${viewBox}" shape-rendering="crispEdges">`,
    !transparent ? `<rect width="100%" height="100%" fill="${bg}"/>` : ""
  ];

  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.getModule(x, y)) {
        svgParts.push(`<rect x="${x + border}" y="${y + border}" width="1" height="1" fill="${fg}"/>`);
      }
    }
  }

  svgParts.push(`</svg>`);
  currentSVG = svgParts.join("\n");
}

//check if we have already made a QR code or not so that the user doesnt just press download straight away
function checkQR() {
  if (!qrGenerated) {
    alert("QR code not yet generated");
    return false;
  }
  return true;
}

//save the file as a .svg
function exportSVG() {
  if (!checkQR() || !currentSVG) return;
  const blob = new Blob([currentSVG], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  download(url, "qr-code.svg");
}

//save the file as a .png
function exportPNG() {
  if (!checkQR()) return;
  const url = canvas.toDataURL("image/png");
  download(url, "qr-code.png");
}

//save the file as a .jpg
function exportJPG() {
  if (!checkQR()) return;
  const url = canvas.toDataURL("image/jpeg", 1.0);
  download(url, "qr-code.jpg");
}

//convert the svg to a pdf then save the file as a pdf
function exportPDF() {
  if (!checkQR()) return;
  const imgData = canvas.toDataURL("image/png");
  const pdf = new window.jspdf.jsPDF();
  pdf.addImage(imgData, 'PNG', 10, 10, 180, 180);
  pdf.save("qr-code.pdf");
}

function download(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

//paste from the clipboard to the text input box
document.getElementById("paste-button").addEventListener("click", async () => {
  try {
    input.value = await navigator.clipboard.readText();
  } catch (err) {
    alert("Unable to Paste");
    console.error("Paste error:", err);
  }
});
