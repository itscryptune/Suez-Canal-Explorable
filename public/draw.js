const pictures = {};
let picturesReady = false;

const pen = "#606064";

async function loadPictures(names) {
  await Promise.all(names.map(async name => {
    const image = new Image();
    image.src = "assets/" + name;
    await image.decode();
    pictures[name] = image;
  }));

  picturesReady = true;
}

function penPath(ctx, points, color = pen, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);

  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }

  ctx.stroke();
}

function penLine(ctx, x1, y1, x2, y2, color = pen, width = 1.5) {
  penPath(ctx, [[x1, y1], [x2, y2]], color, width);
}

function wordWidth(name, height) {
  const image = pictures["ink/" + name + ".png"];
  return image.width / image.height * height;
}

function word(ctx, name, x, y, height = 18, align = "left") {
  const image = pictures["ink/" + name + ".png"];
  const width = wordWidth(name, height);

  if (align === "center") x -= width / 2;
  if (align === "right") x -= width;

  ctx.drawImage(image, x, y - height / 2, width, height);
}

function inkNumber(ctx, value, x, y, height = 18, align = "left", metres = false) {
  const digits = String(value);
  let width = 0;

  for (const digit of digits) {
    width += wordWidth("numbers/" + digit, height) + 2;
  }

  if (metres) width += wordWidth("numbers/m", height * 0.66) + 4;
  if (align === "center") x -= width / 2;
  if (align === "right") x -= width;

  for (const digit of digits) {
    word(ctx, "numbers/" + digit, x, y, height);
    x += wordWidth("numbers/" + digit, height) + 2;
  }

  if (metres) word(ctx, "numbers/m", x + 2, y + height * 0.13, height * 0.66);
}

function measure(ctx, x, top, bottom, color = pen) {
  if (bottom - top < 2) return;

  penLine(ctx, x, top, x, bottom, color, 1.8);
  penPath(ctx, [[x - 5, top + 8], [x, top], [x + 5, top + 8]], color, 1.8);
  penPath(ctx, [[x - 5, bottom - 8], [x, bottom], [x + 5, bottom - 8]], color, 1.8);
  penLine(ctx, x - 11, top, x + 11, top, color);
  penLine(ctx, x - 11, bottom, x + 11, bottom, color);
}

function drawDraft(draft, depth, safe) {
  if (!picturesReady) return;

  const ctx = document.getElementById("draftDrawing").getContext("2d");
  const waterline = 156;
  const scale = 6;
  const floor = waterline + depth * scale;
  const bottom = waterline + draft * scale;
  const hullHeight = 25 * scale;
  const deck = bottom - hullHeight;

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  const canal = depth === 8 ? "draft-1869.png" : "draft-2015.png";
  ctx.drawImage(pictures[canal], 0, 0, ctx.canvas.width, ctx.canvas.height);

  // The hull stays the same size and moves down as the draft increases.
  ctx.drawImage(pictures["ship-bow.png"], 238, deck, 164, hullHeight);

  const rows = Math.min(4, Math.ceil((draft - 3) / 5));

  for (let row = 0; row < rows; row++) {
    const width = 120 - row * 8;
    const x = 320 - width / 2 + (row % 2 ? 2 : -2);
    ctx.drawImage(pictures["cargo-row.png"], x, deck - 12 - row * 20, width, 23);
  }

  measure(ctx, 429, waterline, bottom, safe ? pen : "#bd594d");

  const draftLabel = depth === 24
    ? Math.max(waterline + 13, waterline + draft * scale / 2 - 12)
    : waterline - 39;

  word(ctx, "draft/draft", 444, draftLabel, 19);
  inkNumber(ctx, draft, 444, draftLabel + 23, 20, "left", true);

  if (!safe) {
    const y = Math.min(bottom + 2, floor);
    penPath(ctx, [[271, y], [300, y - 1], [340, y + 1], [370, y]], "#bd594d", 2.8);
  }
}
