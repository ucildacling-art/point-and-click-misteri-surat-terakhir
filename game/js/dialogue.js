/**
 * Dialogue state, typewriter pacing, speaker portraits, and bottom dialogue panel rendering.
 */
export class DialogueSystem {
  constructor() {
    this.speaker = 'Detektif Arka';
    this.portrait = 'arka';
    this.fullText = '';
    this.visibleChars = 0;
    this.speed = 64;
    this.active = false;
  }

  show(speaker, text, portrait = 'arka', instant = false) {
    this.speaker = speaker;
    this.portrait = portrait;
    this.fullText = text;
    this.visibleChars = instant ? text.length : 0;
    this.active = true;
  }

  clear() {
    this.active = false;
    this.fullText = '';
    this.visibleChars = 0;
  }

  isComplete() {
    return !this.active || this.visibleChars >= this.fullText.length;
  }

  revealAll() {
    this.visibleChars = this.fullText.length;
  }

  update(dt) {
    if (!this.active || this.visibleChars >= this.fullText.length) return;
    this.visibleChars = Math.min(this.fullText.length, this.visibleChars + this.speed * dt);
  }

  getShownText() {
    return this.fullText.slice(0, Math.floor(this.visibleChars));
  }

  /** Draws the lower-left dialogue panel with portrait medallion, speaker name, and wrapped lines. */
  draw(ctx, rect, time) {
    const { x, y, w, h } = rect;
    ctx.save();

    ctx.fillStyle = 'rgba(18, 11, 8, 0.94)';
    this.roundRectPath(ctx, x, y, w, h, 10);
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#d7a44b';
    ctx.stroke();

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(245, 214, 152, 0.28)';
    this.roundRectPath(ctx, x + 5, y + 5, w - 10, h - 10, 7);
    ctx.stroke();

    const cx = x + 58;
    const cy = y + h * 0.5;
    this.drawPortraitMedallion(ctx, cx, cy, 38, this.portrait);

    const textX = x + 112;
    const textMaxW = w - 134;

    ctx.fillStyle = '#f2c166';
    ctx.font = 'bold 18px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(this.speaker.toUpperCase(), textX, y + 14);

    const shown = this.getShownText();
    ctx.fillStyle = '#faf0dc';
    ctx.font = '21px Georgia, "Times New Roman", serif';
    const lines = this.wrapText(ctx, shown, textMaxW);
    const lineHeight = 26;
    lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, textX, y + 41 + idx * lineHeight);
    });

    if (this.active && this.isComplete()) {
      const bob = Math.sin(time * 5) * 2;
      ctx.fillStyle = '#e7b55a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Lanjut \u25BC', x + w - 16, y + h - 22 + bob);
    }

    ctx.restore();
  }

  drawPortraitMedallion(ctx, cx, cy, r, portrait) {
    ctx.save();
    const grad = ctx.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, r);
    if (portrait === 'darmo') {
      grad.addColorStop(0, '#5f462c');
      grad.addColorStop(1, '#23160f');
    } else if (portrait === 'clue') {
      grad.addColorStop(0, '#4f5534');
      grad.addColorStop(1, '#1d2113');
    } else {
      grad.addColorStop(0, '#5a3d27');
      grad.addColorStop(1, '#211510');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#d7a44b';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.clip();

    if (portrait === 'darmo') {
      ctx.fillStyle = '#293542';
      ctx.fillRect(cx - 26, cy + 12, 52, 30);
      ctx.fillStyle = '#d8b38b';
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dfe5ea';
      ctx.beginPath();
      ctx.arc(cx, cy + 11, 13, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#1f2b38';
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 15, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(cx - 17, cy - 7, 34, 5);
    } else if (portrait === 'clue') {
      ctx.fillStyle = '#e6d3a7';
      ctx.fillRect(cx - 16, cy - 18, 32, 36);
      ctx.strokeStyle = '#7b5426';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 16, cy - 18, 32, 36);
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 8);
      ctx.lineTo(cx + 9, cy - 8);
      ctx.moveTo(cx - 9, cy);
      ctx.lineTo(cx + 9, cy);
      ctx.moveTo(cx - 9, cy + 8);
      ctx.lineTo(cx + 4, cy + 8);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4f3a29';
      ctx.fillRect(cx - 26, cy + 12, 52, 30);
      ctx.fillStyle = '#deb98e';
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#261a14';
      ctx.fillRect(cx - 22, cy - 9, 44, 5);
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 9);
      ctx.lineTo(cx - 9, cy - 23);
      ctx.lineTo(cx + 9, cy - 23);
      ctx.lineTo(cx + 13, cy - 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d7a44b';
      ctx.fillRect(cx - 11, cy - 12, 22, 3);
    }
    ctx.restore();
  }

  wrapText(ctx, text, maxWidth) {
    if (!text) return [];
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
