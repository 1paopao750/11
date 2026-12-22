// A 1440 × 540 ticket face. All artwork uses the same coordinates as its UVs.
export function paintPass(ctx, page) {
  const paper = '#fbf6e9', ink = '#151416', red = '#ff494e';
  ctx.save();
  ctx.clearRect(0, 0, 1440, 540);
  ctx.beginPath();
  ctx.roundRect(0, 0, 1440, 540, 26);
  ctx.moveTo(1135, 0);
  ctx.arc(1110, 0, 25, 0, Math.PI);
  ctx.moveTo(1085, 540);
  ctx.arc(1110, 540, 25, Math.PI, 2 * Math.PI);
  ctx.clip('evenodd');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1440, 540);
  ctx.fillStyle = red;
  ctx.fillRect(1110, 0, 330, 540);

  // Fit the ink bounds rather than the em square so the type stays aligned
  // across different local sans-serif and Chinese font fallbacks.
  function text(value, x, y, width, height, color, family = '"Arial Black", Arial, sans-serif') {
    ctx.save();
    ctx.font = '900 180px ' + family;
    ctx.textBaseline = 'alphabetic';
    const m = ctx.measureText(value);
    ctx.translate(x, y);
    ctx.scale(width / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
      height / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    ctx.fillStyle = color;
    ctx.fillText(value, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    ctx.restore();
  }

  function star(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  text('纷玩岛', 46, 37, 155, 51, ink, '"PingFang SC", "Microsoft YaHei", "Heiti TC", sans-serif');
  text('FENWANDAO', 226, 50, 279, 32, ink);
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.arc(862, 64, 12, 0, 2 * Math.PI);
  ctx.fill();
  text('LIVE PASS', 893, 51, 170, 26, ink, 'Arial, sans-serif');
  ctx.fillStyle = ink;
  ctx.fillRect(48, 116, 1015, 3);
  text('ENJOY', 48, 153, 506, 156, ink);
  star(639, 230, 76, red);
  text('THE', 48, 333, 218, 154, ink);
  text('SCENE', 293, 333, 410, 154, red);

  // Use the audience detail from the existing project board as a print layer.
  ctx.save();
  ctx.beginPath();
  ctx.rect(742, 153, 321, 334);
  ctx.clip();
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.arc(903, 310, 153, 0, Math.PI * 2);
  ctx.fill();
  star(902, 242, 43, paper);
  star(957, 212, 16, paper);
  if (page?.naturalWidth || page?.width) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(page, 51, 1542, 287, 299, 742, 153, 321, 334);
  }
  ctx.restore();

  // Perforation and an ornamental, non-scannable admission stub.
  ctx.fillStyle = ink;
  for (let y = 38; y < 504; y += 22) ctx.fillRect(1107, y, 6, 12);
  ctx.save();
  ctx.translate(1159, 492);
  ctx.rotate(-Math.PI / 2);
  text('ADMIT ONE', 0, 0, 444, 54, paper);
  ctx.fillStyle = ink;
  const bars = [3, 1, 1, 2, 4, 1, 2, 1, 2, 3, 1, 1, 3, 2, 1, 2, 4, 2, 1, 1, 2, 3];
  for (let x = 0, i = 0; x < 443; i += 2) {
    const w = 2.6 * bars[i % bars.length];
    ctx.fillRect(x, 82, Math.min(w, 444 - x), 150);
    x += w + 2.3 * bars[(i + 1) % bars.length];
  }
  ctx.restore();
  ctx.restore();
}
