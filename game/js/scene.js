/**
 * Painterly 2D Canvas renderer for Misteri Surat Terakhir.
 * Draws the atmospheric pre-dawn lighthouse study, characters, lighting, hotspots, overlays, and cursor.
 */
import { HOTSPOTS, getHotspotPrompt } from './hotspots.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const DIALOGUE_RECT = { x: 18, y: 582, w: 840, h: 126 };
export const INVENTORY_RECT = { x: 874, y: 582, w: 388, h: 126 };

export class SceneRenderer {
  constructor() {
    this.dust = Array.from({ length: 34 }, (_, i) => ({
      x: 110 + ((i * 197) % 1080),
      y: 90 + ((i * 131) % 410),
      r: 1.1 + (i % 3) * 0.7,
      speed: 8 + (i % 5) * 4,
      phase: i * 0.85,
    }));
    this.buttons = {};
  }

  getButtonRects() {
    return this.buttons;
  }

  render(ctx, state, dialogue, inventory) {
    const time = state.animTime;
    const isDawn = state.phase === 'finale';
    this.buttons = {};

    ctx.save();
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    this.drawRoomBackdrop(ctx, time, isDawn);
    this.drawWindow(ctx, time, isDawn);
    this.drawPainting(ctx, state, time);
    this.drawBookshelfAndClock(ctx, state, time);
    this.drawFloorAndRug(ctx, isDawn);
    this.drawDesk(ctx, state, time, isDawn);
    this.drawPakDarmo(ctx, time);
    this.drawDetektifArka(ctx, state.arka, time);
    this.drawLampVolumetricGlow(ctx, time, isDawn);
    this.drawDustMotes(ctx, time);

    if (state.phase === 'playing') {
      this.drawHotspotSignifiers(ctx, state, inventory, time);
    }

    this.drawTopHud(ctx, state, time);
    dialogue.draw(ctx, DIALOGUE_RECT, time);
    inventory.draw(ctx, INVENTORY_RECT, time, state.hoveredSlotId);

    if (state.phase === 'title') {
      this.drawTitleOverlay(ctx, time);
    } else if (state.phase === 'letter') {
      this.drawLetterOverlay(ctx, time);
    } else if (state.phase === 'finale') {
      this.drawFinaleOverlay(ctx, state, time);
    }

    if (state.pointer.visible && !state.isStaticShot) {
      this.drawCustomCursor(ctx, state, inventory);
    }
    ctx.restore();
  }

  drawRoomBackdrop(ctx, time, isDawn) {
    const wallGrad = ctx.createLinearGradient(0, 48, 0, 442);
    if (isDawn) {
      wallGrad.addColorStop(0, '#3e291d');
      wallGrad.addColorStop(0.6, '#583b27');
      wallGrad.addColorStop(1, '#2a1a12');
    } else {
      wallGrad.addColorStop(0, '#211510');
      wallGrad.addColorStop(0.6, '#342217');
      wallGrad.addColorStop(1, '#1a100b');
    }
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 48, CANVAS_W, 396);

    ctx.strokeStyle = 'rgba(15, 8, 5, 0.35)';
    ctx.lineWidth = 2;
    for (let x = 24; x < CANVAS_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 48);
      ctx.lineTo(x, 440);
      ctx.stroke();
    }

    // Wooden wainscoting on lower wall
    ctx.fillStyle = '#24160e';
    ctx.fillRect(0, 322, CANVAS_W, 118);
    ctx.fillStyle = '#4e331d';
    ctx.fillRect(0, 318, CANVAS_W, 7);
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 2;
    for (let x = 20; x < CANVAS_W; x += 110) {
      ctx.strokeRect(x, 336, 92, 92);
    }

    // Subtle warm radial glow behind the study desk
    const lampPulse = 0.94 + Math.sin(time * 2.6) * 0.04;
    const wallGlow = ctx.createRadialGradient(425, 290, 20, 460, 300, 440 * lampPulse);
    wallGlow.addColorStop(0, 'rgba(255, 190, 86, 0.25)');
    wallGlow.addColorStop(0.55, 'rgba(220, 130, 48, 0.09)');
    wallGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = wallGlow;
    ctx.fillRect(0, 48, CANVAS_W, 400);
  }

  drawWindow(ctx, time, isDawn) {
    const wx = 258;
    const wy = 74;
    const ww = 196;
    const wh = 232;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh);
    ctx.lineTo(wx, wy + 78);
    ctx.arc(wx + ww * 0.5, wy + 78, ww * 0.5, Math.PI, 0);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.closePath();

    const skyGrad = ctx.createLinearGradient(0, wy, 0, wy + wh);
    if (isDawn) {
      skyGrad.addColorStop(0, '#4d5d82');
      skyGrad.addColorStop(0.5, '#d17b54');
      skyGrad.addColorStop(1, '#f4ba6a');
    } else {
      skyGrad.addColorStop(0, '#091124');
      skyGrad.addColorStop(0.6, '#142645');
      skyGrad.addColorStop(1, '#263e5c');
    }
    ctx.fillStyle = skyGrad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Distant sea horizon
    ctx.fillStyle = isDawn ? '#26445f' : '#081426';
    ctx.fillRect(wx, wy + 168, ww, 70);

    // Silhouette cliff & distant lighthouse
    ctx.fillStyle = '#070b14';
    ctx.beginPath();
    ctx.moveTo(wx + 110, wy + 178);
    ctx.lineTo(wx + 135, wy + 144);
    ctx.lineTo(wx + 196, wy + 150);
    ctx.lineTo(wx + 196, wy + 178);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d7d2c6';
    ctx.fillRect(wx + 146, wy + 92, 16, 56);
    ctx.fillStyle = '#9e2e25';
    ctx.fillRect(wx + 146, wy + 108, 16, 11);
    ctx.fillRect(wx + 146, wy + 128, 16, 10);
    ctx.fillStyle = '#222';
    ctx.fillRect(wx + 144, wy + 84, 20, 9);

    // Sweeping lighthouse beam
    const beamAngle = -0.35 + Math.sin(time * 0.9) * 0.25;
    ctx.save();
    ctx.translate(wx + 154, wy + 88);
    ctx.rotate(beamAngle);
    const beamGrad = ctx.createLinearGradient(0, 0, -180, 0);
    beamGrad.addColorStop(0, isDawn ? 'rgba(255, 240, 175, 0.55)' : 'rgba(255, 232, 148, 0.65)');
    beamGrad.addColorStop(1, 'rgba(255, 232, 148, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(-180, -32);
    ctx.lineTo(-180, 32);
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (!isDawn) {
      ctx.strokeStyle = 'rgba(180, 210, 255, 0.24)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 16; i++) {
        const rx = wx + ((i * 29 + Math.floor(time * 45)) % ww);
        const ry = wy + ((i * 43 + Math.floor(time * 160)) % wh);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 14);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Window frame & mullions
    ctx.strokeStyle = '#3a2214';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx + ww * 0.5, wy);
    ctx.lineTo(wx + ww * 0.5, wy + wh);
    ctx.moveTo(wx, wy + 118);
    ctx.lineTo(wx + ww, wy + 118);
    ctx.moveTo(wx, wy + 178);
    ctx.lineTo(wx + ww, wy + 178);
    ctx.stroke();

    ctx.fillStyle = '#472c1a';
    ctx.fillRect(wx - 10, wy + wh - 4, ww + 20, 14);
    ctx.restore();
  }

  drawPainting(ctx, state, time) {
    const baseX = 528;
    const baseY = 96;
    const pw = 188;
    const ph = 166;
    const shift = state.paintingShift * 124;

    ctx.save();
    // Recessed secret compartment revealed behind painting
    ctx.fillStyle = '#0c0704';
    ctx.fillRect(baseX + 8, baseY + 24, 114, 118);
    ctx.strokeStyle = '#5a3c24';
    ctx.lineWidth = 3;
    ctx.strokeRect(baseX + 8, baseY + 24, 114, 118);

    // Brass hook and unclipped scratched hint text inside niche
    ctx.strokeStyle = '#e2af54';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(baseX + 65, baseY + 66, 7, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(240, 212, 160, 0.85)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Laci kebenaran', baseX + 65, baseY + 114);

    if (!state.flags.hasKey && state.paintingShift > 0.35) {
      ctx.fillStyle = '#ffd56b';
      ctx.beginPath();
      ctx.arc(baseX + 65, baseY + 86, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Painting itself, shifted smoothly to the right when moved
    const px = baseX + shift;
    const py = baseY;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(px + 8, py + 10, pw, ph);

    const frameGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
    frameGrad.addColorStop(0, '#c8953c');
    frameGrad.addColorStop(0.5, '#f2cb77');
    frameGrad.addColorStop(1, '#7c5319');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(px, py, pw, ph);

    const cx = px + 14;
    const cy = py + 14;
    const cw = pw - 28;
    const ch = ph - 28;
    const sky = ctx.createLinearGradient(cx, cy, cx, cy + ch);
    sky.addColorStop(0, '#1c324a');
    sky.addColorStop(0.58, '#4e6375');
    sky.addColorStop(1, '#122234');
    ctx.fillStyle = sky;
    ctx.fillRect(cx, cy, cw, ch);

    // Painted waves and cliffside lighthouse inside the canvas
    ctx.fillStyle = '#1b354b';
    ctx.fillRect(cx, cy + ch * 0.65, cw, ch * 0.35);
    ctx.fillStyle = '#2b241f';
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy + ch * 0.72);
    ctx.lineTo(cx + 76, cy + ch * 0.56);
    ctx.lineTo(cx + 105, cy + ch * 0.75);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f2e6cf';
    ctx.fillRect(cx + 66, cy + 28, 18, 56);
    ctx.fillStyle = '#c43a2e';
    ctx.fillRect(cx + 66, cy + 42, 18, 13);
    ctx.fillRect(cx + 66, cy + 66, 18, 11);
    ctx.fillStyle = '#ffe58f';
    ctx.beginPath();
    ctx.arc(cx + 75, cy + 24, 6 + Math.sin(time * 2.5) * 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#5f3b14';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.restore();
  }

  drawBookshelfAndClock(ctx, state, time) {
    const bx = 865;
    const by = 72;
    const bw = 205;
    const bh = 372;

    ctx.save();
    ctx.fillStyle = '#2d1a0f';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#5a3820';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx, by, bw, bh);

    const shelfYs = [152, 238, 326, 412];
    const spineColors = ['#7c2d23', '#274c47', '#6c5124', '#373e61', '#5a2b42', '#7e4822'];
    shelfYs.forEach((sy, rowIdx) => {
      ctx.fillStyle = '#472a18';
      ctx.fillRect(bx + 6, sy, bw - 12, 10);

      let cursorX = bx + 14;
      for (let i = 0; i < 8; i++) {
        const bookW = 16 + ((i + rowIdx) % 3) * 4;
        const bookH = 48 + ((i * 7 + rowIdx * 5) % 20);
        if (cursorX + bookW > bx + bw - 14) break;
        ctx.fillStyle = spineColors[(i + rowIdx * 2) % spineColors.length];
        ctx.fillRect(cursorX, sy - bookH, bookW, bookH);
        ctx.fillStyle = 'rgba(235, 194, 112, 0.55)';
        ctx.fillRect(cursorX + 2, sy - bookH + 8, bookW - 4, 3);
        ctx.fillRect(cursorX + 2, sy - 10, bookW - 4, 2);
        cursorX += bookW + 4;
      }
    });

    // Brass spyglass resting on top shelf
    ctx.fillStyle = '#cfa048';
    ctx.fillRect(bx + 132, by + 64, 54, 9);
    ctx.fillStyle = '#8b5e21';
    ctx.fillRect(bx + 145, by + 62, 18, 13);

    // Highlighted logbook when inspected
    if (state.flags.readBookshelf) {
      ctx.fillStyle = '#f2deb6';
      ctx.fillRect(bx + 22, by + 232, 34, 14);
    }

    // Antique wall pendulum clock to the right of bookcase
    const cx = 1146;
    const cy = 148;
    ctx.fillStyle = '#331d11';
    ctx.fillRect(cx - 46, cy - 58, 92, 256);
    ctx.strokeStyle = '#7b502a';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 46, cy - 58, 92, 256);

    // Clock dial with hour tick marks
    ctx.fillStyle = '#f4e6ca';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#d39f42';
    ctx.stroke();

    ctx.strokeStyle = '#5a3d24';
    ctx.lineWidth = 2;
    for (let h = 0; h < 12; h++) {
      const ang = (h / 12) * Math.PI * 2;
      const innerR = h % 3 === 0 ? 24 : 27;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
      ctx.lineTo(cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 30);
      ctx.stroke();
    }

    // Clock hands frozen at 04:45
    ctx.strokeStyle = '#1d130d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 15, cy + 12);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 23, cy);
    ctx.stroke();
    ctx.fillStyle = '#1d130d';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();

    // Swinging brass pendulum
    const swing = Math.sin(time * 2.2) * 0.16;
    ctx.save();
    ctx.translate(cx, cy + 44);
    ctx.rotate(swing);
    ctx.strokeStyle = '#d7a44b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 118);
    ctx.stroke();
    ctx.fillStyle = '#eec165';
    ctx.beginPath();
    ctx.arc(0, 124, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  drawFloorAndRug(ctx, isDawn) {
    const floorGrad = ctx.createLinearGradient(0, 438, 0, 582);
    floorGrad.addColorStop(0, isDawn ? '#3d2517' : '#2a180f');
    floorGrad.addColorStop(1, '#140b07');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 438, CANVAS_W, 146);

    ctx.strokeStyle = 'rgba(10, 5, 2, 0.55)';
    ctx.lineWidth = 2;
    for (let y = 464; y <= 564; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }
    for (let i = -3; i <= 12; i++) {
      const topX = 640 + i * 110;
      const botX = 640 + i * 165;
      ctx.beginPath();
      ctx.moveTo(topX, 438);
      ctx.lineTo(botX, 582);
      ctx.stroke();
    }

    // Woven burgundy-and-gold rug under the desk & detective
    ctx.save();
    ctx.fillStyle = '#5c1f1a';
    ctx.beginPath();
    ctx.moveTo(260, 470);
    ctx.lineTo(940, 470);
    ctx.lineTo(1035, 558);
    ctx.lineTo(190, 558);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#cfa04b';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(240, 198, 118, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(286, 482);
    ctx.lineTo(918, 482);
    ctx.lineTo(996, 546);
    ctx.lineTo(226, 546);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  drawDesk(ctx, state, time, isDawn) {
    const dx = 375;
    const dy = 332;
    const dw = 358;
    const dh = 156;

    ctx.save();
    // Floor shadow under desk
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(dx + dw * 0.5, dy + dh + 6, dw * 0.52, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Desk body
    const deskGrad = ctx.createLinearGradient(dx, dy, dx, dy + dh);
    deskGrad.addColorStop(0, '#5a361d');
    deskGrad.addColorStop(1, '#2b170c');
    ctx.fillStyle = deskGrad;
    ctx.fillRect(dx + 14, dy + 16, dw - 28, dh - 16);

    // Desk top surface
    ctx.fillStyle = '#734525';
    ctx.fillRect(dx, dy, dw, 22);
    ctx.strokeStyle = '#331c0e';
    ctx.lineWidth = 2;
    ctx.strokeRect(dx, dy, dw, 22);

    // Desk legs
    ctx.fillStyle = '#25130a';
    ctx.fillRect(dx + 18, dy + 22, 22, dh - 22);
    ctx.fillRect(dx + dw - 40, dy + 22, 22, dh - 22);

    // Animated center drawer (Laci Meja)
    const pull = state.drawerOpen * 16;
    const lx = dx + 106;
    const ly = dy + 38 + pull * 0.45;
    const lw = 146;
    const lh = 56;

    if (state.drawerOpen > 0.05) {
      ctx.fillStyle = '#180d07';
      ctx.fillRect(lx, dy + 34, lw, lh);
      if (!state.flags.hasLetter) {
        ctx.fillStyle = '#f5e2ba';
        ctx.fillRect(lx + 24, dy + 42, 92, 34);
      } else {
        ctx.fillStyle = 'rgba(255, 224, 152, 0.25)';
        ctx.fillRect(lx + 8, dy + 38, lw - 16, lh - 10);
      }
    }

    ctx.fillStyle = state.flags.drawerUnlocked ? '#6b4225' : '#57341b';
    ctx.fillRect(lx, ly, lw, lh);
    ctx.strokeStyle = '#cfa14b';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, ly, lw, lh);

    // Brass handle & keyhole
    ctx.fillStyle = '#e5b860';
    ctx.beginPath();
    ctx.arc(lx + lw * 0.5, ly + lh * 0.5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(lx + lw * 0.5 - 18, ly + 14, 36, 5);
    ctx.fillStyle = state.flags.drawerUnlocked ? '#52c47d' : '#1b110b';
    ctx.fillRect(lx + lw * 0.5 - 2, ly + lh * 0.5 - 3, 4, 9);

    // Brass oil lamp on left corner of desk
    const lampX = dx + 52;
    const lampY = dy;
    ctx.fillStyle = '#b9862f';
    ctx.fillRect(lampX - 16, lampY - 8, 32, 8);
    ctx.fillRect(lampX - 4, lampY - 46, 8, 38);
    ctx.fillStyle = isDawn ? '#ffefba' : '#ffd26a';
    ctx.beginPath();
    ctx.arc(lampX, lampY - 50, 11 + Math.sin(time * 5) * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#25523b';
    ctx.beginPath();
    ctx.moveTo(lampX - 24, lampY - 46);
    ctx.lineTo(lampX - 15, lampY - 68);
    ctx.lineTo(lampX + 15, lampY - 68);
    ctx.lineTo(lampX + 24, lampY - 46);
    ctx.closePath();
    ctx.fill();

    // Scattered sea charts, inkwell, and compass on desk surface
    ctx.fillStyle = '#e8d7b4';
    ctx.fillRect(dx + 140, dy - 4, 86, 6);
    ctx.fillRect(dx + 244, dy - 6, 62, 7);
    ctx.fillStyle = '#1b1f29';
    ctx.fillRect(dx + 216, dy - 14, 14, 14);
    ctx.strokeStyle = '#efe0c0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dx + 224, dy - 12);
    ctx.lineTo(dx + 236, dy - 30);
    ctx.stroke();

    ctx.restore();
  }

  drawPakDarmo(ctx, time) {
    const px = 166;
    const py = 472;
    const sway = Math.sin(time * 1.9) * 2.5;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(px, py + 8, 44, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots & trousers
    ctx.fillStyle = '#1b222c';
    ctx.fillRect(px - 22, py - 58, 16, 62);
    ctx.fillRect(px + 4, py - 58, 16, 62);

    // Raincoat / heavy sailor coat silhouette
    ctx.fillStyle = '#273a48';
    ctx.beginPath();
    ctx.moveTo(px - 34, py - 46);
    ctx.lineTo(px - 24, py - 146);
    ctx.lineTo(px + 24, py - 146);
    ctx.lineTo(px + 34, py - 46);
    ctx.closePath();
    ctx.fill();

    // Rim highlight on coat facing lamp
    ctx.strokeStyle = 'rgba(245, 198, 115, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Head & white beard with calm weathered eyes
    ctx.fillStyle = '#d7b28a';
    ctx.beginPath();
    ctx.arc(px, py - 166, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c221b';
    ctx.beginPath();
    ctx.arc(px - 6, py - 167, 2.2, 0, Math.PI * 2);
    ctx.arc(px + 7, py - 167, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfe5ea';
    ctx.beginPath();
    ctx.arc(px, py - 152, 18, 0, Math.PI);
    ctx.fill();

    // Fisherman cap
    ctx.fillStyle = '#182430';
    ctx.beginPath();
    ctx.arc(px - 1, py - 175, 22, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(px - 22, py - 177, 48, 6);

    // Hand-held lantern with warm glow
    const lx = px + 38;
    const ly = py - 88 + sway;
    ctx.strokeStyle = '#d7a44b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px + 20, py - 118);
    ctx.lineTo(lx, ly - 16);
    ctx.stroke();

    const lGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 48);
    lGlow.addColorStop(0, 'rgba(255, 214, 112, 0.55)');
    lGlow.addColorStop(1, 'rgba(255, 180, 60, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath();
    ctx.arc(lx, ly, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd56f';
    ctx.fillRect(lx - 7, ly - 10, 14, 20);
    ctx.strokeStyle = '#7c5319';
    ctx.strokeRect(lx - 8, ly - 12, 16, 24);
    ctx.restore();
  }

  drawDetektifArka(ctx, arka, time) {
    const ax = arka.x;
    const ay = arka.y;
    const walking = arka.walking;
    const bob = walking ? Math.abs(Math.sin(time * 12)) * 5 : Math.sin(time * 2.2) * 1.5;
    const stride = walking ? Math.sin(time * 12) * 12 : 0;

    ctx.save();
    ctx.translate(ax, ay);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(arka.facing, 1);

    // Legs with walk animation
    ctx.fillStyle = '#1b1410';
    ctx.fillRect(-16 + stride * 0.5, -62, 13, 66);
    ctx.fillRect(4 - stride * 0.5, -62, 13, 66);

    // Trench coat silhouette
    ctx.fillStyle = '#4c3829';
    ctx.beginPath();
    ctx.moveTo(-30, -48 - bob);
    ctx.lineTo(-22, -158 - bob);
    ctx.lineTo(24, -158 - bob);
    ctx.lineTo(34, -48 - bob);
    ctx.closePath();
    ctx.fill();

    // Coat belt, lapel accent & warm gold rim light
    ctx.fillStyle = '#2d1e15';
    ctx.fillRect(-26, -108 - bob, 54, 8);
    ctx.fillStyle = '#3b291d';
    ctx.beginPath();
    ctx.moveTo(-10, -158 - bob);
    ctx.lineTo(4, -130 - bob);
    ctx.lineTo(14, -158 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(247, 200, 110, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Head, determined gaze & collar
    ctx.fillStyle = '#e0ba90';
    ctx.beginPath();
    ctx.arc(2, -176 - bob, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(10, -178 - bob, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Iconic Detective Fedora
    ctx.fillStyle = '#231812';
    ctx.fillRect(-30, -192 - bob, 62, 7);
    ctx.beginPath();
    ctx.moveTo(-20, -192 - bob);
    ctx.lineTo(-14, -214 - bob);
    ctx.lineTo(18, -214 - bob);
    ctx.lineTo(24, -192 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d7a44b';
    ctx.fillRect(-18, -196 - bob, 40, 4);

    // Magnifying glass held forward
    ctx.strokeStyle = '#cfa048';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(18, -118 - bob);
    ctx.lineTo(40, -134 - bob);
    ctx.stroke();
    ctx.fillStyle = 'rgba(182, 224, 248, 0.35)';
    ctx.beginPath();
    ctx.arc(46, -140 - bob, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawLampVolumetricGlow(ctx, time, isDawn) {
    ctx.save();
    const flicker = 0.92 + Math.sin(time * 4.5) * 0.05;
    const cone = ctx.createRadialGradient(427, 290, 12, 465, 360, 320 * flicker);
    cone.addColorStop(0, isDawn ? 'rgba(255, 228, 154, 0.32)' : 'rgba(255, 196, 92, 0.28)');
    cone.addColorStop(0.6, 'rgba(235, 148, 52, 0.09)');
    cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(140, 80, 680, 480);

    // Moonlight or dawn shaft from coastal window
    const winBeam = ctx.createLinearGradient(280, 120, 490, 520);
    winBeam.addColorStop(0, isDawn ? 'rgba(255, 200, 122, 0.22)' : 'rgba(140, 182, 240, 0.14)');
    winBeam.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = winBeam;
    ctx.beginPath();
    ctx.moveTo(264, 150);
    ctx.lineTo(448, 150);
    ctx.lineTo(540, 520);
    ctx.lineTo(295, 520);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawDustMotes(ctx, time) {
    ctx.save();
    for (const d of this.dust) {
      const y = ((d.y - time * d.speed) % 420 + 420) % 420 + 70;
      const x = d.x + Math.sin(time * 1.4 + d.phase) * 14;
      const alpha = 0.2 + 0.25 * Math.sin(time * 2 + d.phase);
      ctx.fillStyle = `rgba(255, 224, 155, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawHotspotSignifiers(ctx, state, inventory, time) {
    const showAll = state.showAllHotspots || state.hintTimer > 0;
    const focused = state.focusedHotspotIndex >= 0 ? HOTSPOTS[state.focusedHotspotIndex]?.id : null;

    for (const h of HOTSPOTS) {
      const hovered = state.hoveredHotspotId === h.id || focused === h.id;
      const active = hovered || (showAll && h.id !== 'npc');
      const pulse = 0.65 + Math.sin(time * 4 + h.badgePos.x * 0.01) * 0.35;

      // Subtle brass shimmer dot so every usable hotspot looks interactive at a glance
      ctx.save();
      ctx.fillStyle = `rgba(255, 214, 108, ${(0.35 + pulse * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(h.badgePos.x, h.badgePos.y + 18, hovered ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();

      if (hovered) {
        ctx.strokeStyle = 'rgba(255, 214, 108, 0.92)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
        ctx.setLineDash([]);
      } else if (showAll && h.id !== 'npc') {
        ctx.strokeStyle = `rgba(255, 210, 104, ${(0.45 + pulse * 0.3).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
        ctx.setLineDash([]);
      }

      if (active) {
        const label = hovered
          ? getHotspotPrompt(h, state.flags, inventory.selectedItemId)
          : h.name;
        ctx.font = 'bold 16px Georgia, "Times New Roman", serif';
        const textW = ctx.measureText(label).width;
        const bw = textW + 26;
        const bh = 32;
        const bx = Math.max(12, Math.min(CANVAS_W - bw - 12, h.badgePos.x - bw * 0.5));
        const by = h.badgePos.y - bh * 0.5;

        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 10;
        ctx.fillStyle = hovered ? 'rgba(22, 13, 8, 0.97)' : 'rgba(22, 13, 8, 0.92)';
        this.roundRect(ctx, bx, by, bw, bh, 7);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = hovered ? 2.5 : 1.8;
        ctx.strokeStyle = hovered ? '#ffe082' : '#d7a44b';
        ctx.stroke();

        ctx.fillStyle = hovered ? '#fff6d6' : '#f5dfb2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + bw * 0.5, by + bh * 0.5 + 1);
      }
      ctx.restore();
    }
  }

  drawTopHud(ctx, state) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 9, 6, 0.9)';
    ctx.fillRect(0, 0, CANVAS_W, 48);
    ctx.strokeStyle = '#b98639';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.lineTo(CANVAS_W, 48);
    ctx.stroke();

    ctx.fillStyle = '#f5ca70';
    ctx.font = 'bold 20px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MISTERI SURAT TERAKHIR', 20, 24);

    // 3-step progress pill
    const steps = Math.min(3, state.flags.stepsDone);
    ctx.fillStyle = 'rgba(42, 28, 19, 0.95)';
    this.roundRect(ctx, 355, 9, 250, 30, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(215, 164, 75, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#e8d7ba';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Progres Misteri: ${steps} / 3`, 480, 25);

    const mins = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
    const secs = String(Math.floor(state.elapsedSec % 60)).padStart(2, '0');
    ctx.fillStyle = '#f4e2c2';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Waktu ${mins}:${secs}   |   Skor ${state.score}`, 972, 25);

    const hintBtn = { x: 992, y: 8, w: 126, h: 32 };
    const muteBtn = { x: 1130, y: 8, w: 130, h: 32 };
    this.buttons.hint = hintBtn;
    this.buttons.mute = muteBtn;

    this.drawHudButton(ctx, hintBtn, 'Petunjuk [H]', state.hintTimer > 0 || state.showAllHotspots);
    this.drawHudButton(ctx, muteBtn, state.muted ? 'Suara: Mati' : 'Suara: Hidup', false);
    ctx.restore();
  }

  drawHudButton(ctx, rect, label, active) {
    ctx.save();
    ctx.fillStyle = active ? '#875b1d' : '#2e1e14';
    this.roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 6);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = active ? '#ffe082' : '#d7a44b';
    ctx.stroke();

    ctx.fillStyle = '#faecd2';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 1);
    ctx.restore();
  }

  drawTitleOverlay(ctx, time) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 6, 4, 0.72)';
    ctx.fillRect(0, 48, CANVAS_W, 534);

    const card = { x: 280, y: 120, w: 720, h: 372 };
    ctx.fillStyle = 'rgba(22, 14, 10, 0.96)';
    this.roundRect(ctx, card.x, card.y, card.w, card.h, 14);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d7a44b';
    ctx.stroke();

    ctx.fillStyle = '#e7b962';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KISAH MISTERI POINT-AND-CLICK ORISINAL', 640, card.y + 42);

    ctx.fillStyle = '#fff0cf';
    ctx.font = 'bold 46px Georgia, "Times New Roman", serif';
    ctx.fillText('Misteri Surat Terakhir', 640, card.y + 98);

    ctx.fillStyle = '#dfc8a2';
    ctx.font = '19px Georgia, "Times New Roman", serif';
    ctx.fillText('Tuan Wirawan, penjaga mercusuar tua, menghilang menjelang subuh.', 640, card.y + 158);
    ctx.fillText('Bantu Detektif Arka menelusuri ruang kerja ini, menemukan kunci', 640, card.y + 188);
    ctx.fillText('tersembunyi, dan membaca surat terakhirnya sebelum fajar tiba.', 640, card.y + 218);

    const btn = { x: 485, y: card.y + 266, w: 310, h: 58 };
    this.buttons.start = btn;
    const pulse = 0.92 + Math.sin(time * 4) * 0.08;
    ctx.fillStyle = `rgba(186, 126, 38, ${pulse.toFixed(2)})`;
    this.roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ffe29a';
    ctx.stroke();

    ctx.fillStyle = '#1b1008';
    ctx.font = 'bold 22px Georgia, "Times New Roman", serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('Klik untuk Mulai Investigasi', 640, btn.y + btn.h * 0.5);
    ctx.restore();
  }

  drawLetterOverlay(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 6, 4, 0.78)';
    ctx.fillRect(0, 48, CANVAS_W, 534);

    const p = { x: 255, y: 74, w: 770, h: 482 };
    const paperGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    paperGrad.addColorStop(0, '#f7ebd1');
    paperGrad.addColorStop(1, '#e4cf9f');
    ctx.fillStyle = paperGrad;
    this.roundRect(ctx, p.x, p.y, p.w, p.h, 10);
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = '#9c7138';
    ctx.stroke();

    // Wax seal with lighthouse emblem at top right of parchment
    ctx.fillStyle = '#a82820';
    ctx.beginPath();
    ctx.arc(p.x + p.w - 64, p.y + 56, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#df9c6c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#f2be8c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(p.x + p.w - 64, p.y + 56, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f7d19b';
    ctx.fillRect(p.x + p.w - 67, p.y + 47, 6, 18);

    ctx.fillStyle = '#3c2414';
    ctx.font = 'bold 26px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText('Surat Terakhir Penjaga Mercusuar', 640, p.y + 46);

    const lines = [
      'Untuk siapa pun yang masih terjaga sebelum fajar,',
      '',
      'Jika laci ini terbuka, artinya penyelidik yang jujur telah tiba.',
      'Malam tadi lampu suar tidak padam karena badai — seseorang',
      'memutus pasokan minyak dari ruang kontrol bawah untuk menenggelamkan',
      'kapal kargo yang membawa bukti penyelundupan dermaga timur.',
      '',
      'Aku telah menyembunyikan katup cadangan dan catatan pelayaran',
      'di menara suar agar kapal fajar tetap berlabuh dengan selamat.',
      'Serahkan surat ini kepada Kepala Pelabuhan bersama Pak Darmo.',
      '',
      '— Wirawan, Penjaga Mercusuar Tanjung Senja',
    ];
    ctx.font = '19px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left';
    lines.forEach((line, idx) => {
      ctx.fillText(line, p.x + 56, p.y + 96 + idx * 26);
    });

    const finishBtn = { x: 385, y: p.y + p.h - 68, w: 280, h: 48 };
    const backBtn = { x: 685, y: p.y + p.h - 68, w: 210, h: 48 };
    this.buttons.finishLetter = finishBtn;
    this.buttons.closeLetter = backBtn;

    ctx.fillStyle = '#6f221b';
    this.roundRect(ctx, finishBtn.x, finishBtn.y, finishBtn.w, finishBtn.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#d7a44b';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fff1d0';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Selesaikan Kasus', finishBtn.x + finishBtn.w * 0.5, finishBtn.y + 24);

    ctx.fillStyle = '#47301d';
    this.roundRect(ctx, backBtn.x, backBtn.y, backBtn.w, backBtn.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#9b743f';
    ctx.stroke();
    ctx.fillStyle = '#f3e1c0';
    ctx.fillText('Tutup Surat', backBtn.x + backBtn.w * 0.5, backBtn.y + 24);
    ctx.restore();
  }

  drawFinaleOverlay(ctx, state) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 8, 5, 0.65)';
    ctx.fillRect(0, 48, CANVAS_W, 534);

    const card = { x: 300, y: 108, w: 680, h: 396 };
    ctx.fillStyle = 'rgba(22, 14, 10, 0.96)';
    this.roundRect(ctx, card.x, card.y, card.w, card.h, 14);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f0c05e';
    ctx.stroke();

    ctx.fillStyle = '#f6cb6a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FAJAR MENYINGSING DI TANJUNG SENJA', 640, card.y + 42);

    ctx.fillStyle = '#fff2d6';
    ctx.font = 'bold 44px Georgia, "Times New Roman", serif';
    ctx.fillText('Misteri Terpecahkan!', 640, card.y + 98);

    ctx.fillStyle = '#e8d4b2';
    ctx.font = '19px Georgia, "Times New Roman", serif';
    ctx.fillText('Surat terakhir Tuan Wirawan berhasil diserahkan tepat waktu.', 640, card.y + 154);
    ctx.fillText('Lampu suar kembali menyala memandu kapal pulang.', 640, card.y + 184);

    const mins = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
    const secs = String(Math.floor(state.elapsedSec % 60)).padStart(2, '0');
    ctx.fillStyle = 'rgba(54, 35, 22, 0.95)';
    this.roundRect(ctx, card.x + 80, card.y + 216, card.w - 160, 74, 10);
    ctx.fill();
    ctx.strokeStyle = '#cfa048';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffd984';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`Waktu: ${mins}:${secs}   \u2022   Skor Akhir: ${state.score}`, 640, card.y + 245);
    ctx.fillStyle = '#e5cfa7';
    ctx.font = '15px sans-serif';
    ctx.fillText('Bukti ditemukan: Kunci Kuningan & Surat Terakhir (3/3 Langkah)', 640, card.y + 273);

    const btn = { x: 485, y: card.y + 314, w: 310, h: 54 };
    this.buttons.restart = btn;
    ctx.fillStyle = '#be8229';
    this.roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffe29a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#1b1008';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('Mulai Ulang Investigasi', 640, btn.y + btn.h * 0.5);
    ctx.restore();
  }

  drawCustomCursor(ctx, state, inventory) {
    const { x, y } = state.pointer;
    ctx.save();
    ctx.translate(x, y);

    if (inventory.selectedItemId === 'brass_key') {
      ctx.strokeStyle = '#ffe082';
      ctx.fillStyle = '#d79b30';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-6, -4, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(0, -5.5, 16, 3.5);
      ctx.fillRect(10, -2, 3, 5);
    } else if (state.hoveredHotspotId) {
      ctx.strokeStyle = '#ffe082';
      ctx.fillStyle = 'rgba(255, 224, 130, 0.25)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(7, 7);
      ctx.lineTo(15, 15);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f8e6c2';
      ctx.strokeStyle = '#2d1a0f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(5, 14);
      ctx.lineTo(10, 21);
      ctx.lineTo(13, 19);
      ctx.lineTo(8, 12);
      ctx.lineTo(14, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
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
