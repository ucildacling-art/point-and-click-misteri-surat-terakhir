/**
 * Main game controller, loop, input handling, and deterministic ?shot= showcase presets.
 */
import { AudioEngine } from './audio.js';
import { DialogueSystem } from './dialogue.js';
import { InventorySystem } from './inventory.js';
import { HOTSPOTS, getHotspotAt, resolveInteraction } from './hotspots.js';
import { CANVAS_W, CANVAS_H, INVENTORY_RECT, DIALOGUE_RECT, SceneRenderer } from './scene.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const audio = new AudioEngine();
const dialogue = new DialogueSystem();
const inventory = new InventorySystem();
const renderer = new SceneRenderer();

function createInitialState() {
  return {
    phase: 'title',
    animTime: 0,
    elapsedSec: 0,
    score: 0,
    muted: audio.isMuted(),
    showAllHotspots: false,
    hintTimer: 0,
    isStaticShot: false,
    paintingShift: 0,
    drawerOpen: 0,
    hoveredHotspotId: null,
    hoveredSlotId: null,
    focusedHotspotIndex: -1,
    stepAudioCooldown: 0,
    arka: {
      x: 345,
      y: 492,
      targetX: 345,
      facing: 1,
      walking: false,
      pendingHotspotId: null,
    },
    flags: {
      triedLockedDrawer: false,
      readBookshelf: false,
      paintingShifted: false,
      hasKey: false,
      drawerUnlocked: false,
      hasLetter: false,
      talkedToDarmo: false,
      stepsDone: 0,
    },
    pointer: { x: 640, y: 360, visible: false },
  };
}

let state = createInitialState();

function resetGame() {
  const keepMuted = audio.isMuted();
  inventory.reset();
  state = createInitialState();
  state.muted = keepMuted;
  state.phase = 'playing';
  dialogue.show(
    'Detektif Arka',
    'Fajar segera tiba. Aku harus memeriksa Laci Meja, Lukisan Mercusuar, atau berbicara dengan Pak Darmo.',
    'arka',
  );
}

function pointInRect(px, py, rect) {
  return rect && px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function toCanvasCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

function walkAndInteract(hotspot) {
  state.arka.targetX = hotspot.walkX;
  state.arka.pendingHotspotId = hotspot.id;
  if (Math.abs(state.arka.x - hotspot.walkX) < 10) {
    state.arka.x = hotspot.walkX;
    state.arka.facing = hotspot.facing;
    state.arka.walking = false;
    state.arka.pendingHotspotId = null;
    triggerHotspot(hotspot.id);
  } else {
    state.arka.walking = true;
    state.arka.facing = hotspot.walkX >= state.arka.x ? 1 : -1;
  }
}

function triggerHotspot(hotspotId) {
  const hotspot = HOTSPOTS.find((h) => h.id === hotspotId);
  if (hotspot) state.arka.facing = hotspot.facing;
  const result = resolveInteraction(hotspotId, state.flags, audio, dialogue, inventory);
  state.score += result.scoreDelta;
  if (result.openLetter) {
    state.phase = 'letter';
  }
}

function finishInvestigation() {
  if (state.phase === 'finale') return;
  state.phase = 'finale';
  state.score += 300;
  audio.playVictory();
  dialogue.show(
    'Pak Darmo',
    'Lampu suar telah menyala kembali! Terima kasih, Detektif Arka — kau menyelamatkan pelabuhan Tanjung Senja.',
    'darmo',
  );
}

function handleCanvasClick(px, py) {
  const btns = renderer.getButtonRects();
  if (pointInRect(px, py, btns.mute)) {
    state.muted = audio.toggleMute();
    return;
  }
  if (pointInRect(px, py, btns.hint) && state.phase === 'playing') {
    audio.playHintPing();
    state.hintTimer = 5;
    return;
  }

  if (state.phase === 'title') {
    if (pointInRect(px, py, btns.start) || py > 48) {
      audio.playClick();
      resetGame();
    }
    return;
  }

  if (state.phase === 'letter') {
    if (pointInRect(px, py, btns.finishLetter)) {
      finishInvestigation();
    } else if (pointInRect(px, py, btns.closeLetter)) {
      audio.playPaperRustle();
      state.phase = 'playing';
      dialogue.show(
        'Detektif Arka',
        'Surat terakhir Tuan Wirawan mengungkap segalanya. Klik surat di inventaris kapan saja untuk menyelesaikan kasus.',
        'arka',
      );
    }
    return;
  }

  if (state.phase === 'finale') {
    if (pointInRect(px, py, btns.restart)) {
      audio.playClick();
      resetGame();
    }
    return;
  }

  // Click inside dialogue box skips typewriter reveal
  if (pointInRect(px, py, DIALOGUE_RECT) && !dialogue.isComplete()) {
    dialogue.revealAll();
    return;
  }

  // Click inside inventory strip
  if (pointInRect(px, py, INVENTORY_RECT)) {
    const slotId = inventory.hitTestSlot(px, py, INVENTORY_RECT);
    if (slotId && inventory.hasItem(slotId)) {
      audio.playClick();
      if (slotId === 'final_letter') {
        audio.playPaperRustle();
        state.phase = 'letter';
      } else {
        inventory.selectItem(slotId);
      }
    }
    return;
  }

  const hit = getHotspotAt(px, py);
  if (hit) {
    audio.playClick();
    walkAndInteract(hit);
    return;
  }

  // Walk on floor if clicked in walkable room region
  if (py >= 435 && py <= 568) {
    state.arka.targetX = Math.max(265, Math.min(930, px));
    state.arka.pendingHotspotId = null;
    state.arka.walking = true;
    state.arka.facing = state.arka.targetX >= state.arka.x ? 1 : -1;
    audio.playStep();
  }
}

function setupDeterministicShot(shotName) {
  state.isStaticShot = true;
  state.animTime = 2.4;
  inventory.reset();

  if (shotName === 'title') {
    state.phase = 'title';
    dialogue.show(
      'Detektif Arka',
      'Ruang kerja penjaga mercusuar ini menyimpan rahasia sebelum fajar.',
      'arka',
      true,
    );
    return;
  }

  if (shotName === 'scene') {
    state.phase = 'playing';
    state.elapsedSec = 42;
    state.score = 550;
    state.showAllHotspots = true;
    state.paintingShift = 1;
    state.drawerOpen = 1;
    state.arka.x = 345;
    state.arka.y = 514;
    state.arka.targetX = 345;
    state.arka.facing = 1;
    state.flags = {
      triedLockedDrawer: true,
      readBookshelf: true,
      paintingShifted: true,
      hasKey: true,
      drawerUnlocked: true,
      hasLetter: true,
      talkedToDarmo: true,
      stepsDone: 3,
    };
    inventory.addItem('brass_key');
    inventory.addItem('final_letter');
    inventory.selectItem('brass_key');
    dialogue.show(
      'Detektif Arka',
      'Kunci kuningan di balik lukisan membuka Laci Meja! Surat terakhir Tuan Wirawan akhirnya ditemukan.',
      'arka',
      true,
    );
    return;
  }

  if (shotName === 'key') {
    state.phase = 'playing';
    state.elapsedSec = 28;
    state.score = 320;
    state.paintingShift = 1;
    state.hoveredHotspotId = 'desk';
    state.arka.x = 355;
    state.arka.y = 514;
    state.arka.targetX = 355;
    state.arka.facing = 1;
    state.flags = {
      triedLockedDrawer: true,
      readBookshelf: true,
      paintingShifted: true,
      hasKey: true,
      drawerUnlocked: false,
      hasLetter: false,
      talkedToDarmo: true,
      stepsDone: 2,
    };
    inventory.addItem('brass_key');
    inventory.selectItem('brass_key');
    dialogue.show(
      'Pak Darmo',
      'Kunci kuningan di tanganmu itu milik Tuan Wirawan! Gunakan kunci itu untuk membuka Laci Meja yang terkunci.',
      'darmo',
      true,
    );
    return;
  }

  if (shotName === 'letter') {
    state.phase = 'letter';
    state.elapsedSec = 51;
    state.score = 570;
    state.paintingShift = 1;
    state.drawerOpen = 1;
    state.arka.x = 505;
    state.flags.hasKey = true;
    state.flags.drawerUnlocked = true;
    state.flags.hasLetter = true;
    state.flags.stepsDone = 3;
    inventory.addItem('brass_key');
    inventory.addItem('final_letter');
    dialogue.show(
      'Detektif Arka',
      'Tulisan tangan Tuan Wirawan bergetar, namun pesannya sangat jelas.',
      'arka',
      true,
    );
    return;
  }

  if (shotName === 'finale') {
    state.phase = 'finale';
    state.elapsedSec = 58;
    state.score = 870;
    state.paintingShift = 1;
    state.drawerOpen = 1;
    state.arka.x = 485;
    state.flags.hasKey = true;
    state.flags.drawerUnlocked = true;
    state.flags.hasLetter = true;
    state.flags.stepsDone = 3;
    inventory.addItem('brass_key');
    inventory.addItem('final_letter');
    dialogue.show(
      'Pak Darmo',
      'Lampu suar telah menyala kembali! Terima kasih, Detektif Arka — kau menyelamatkan Tanjung Senja.',
      'darmo',
      true,
    );
  }
}

function update(dt) {
  if (state.isStaticShot) return;

  state.animTime += dt;
  if (state.phase === 'playing' || state.phase === 'letter') {
    state.elapsedSec += dt;
  }
  if (state.hintTimer > 0) {
    state.hintTimer = Math.max(0, state.hintTimer - dt);
  }

  const targetPaint = state.flags.paintingShifted ? 1 : 0;
  state.paintingShift += (targetPaint - state.paintingShift) * Math.min(1, dt * 6);

  const targetDrawer = state.flags.drawerUnlocked ? 1 : 0;
  state.drawerOpen += (targetDrawer - state.drawerOpen) * Math.min(1, dt * 6);

  if (state.arka.walking) {
    const diff = state.arka.targetX - state.arka.x;
    const step = 290 * dt;
    state.stepAudioCooldown -= dt;
    if (state.stepAudioCooldown <= 0) {
      audio.playStep();
      state.stepAudioCooldown = 0.28;
    }
    if (Math.abs(diff) <= step) {
      state.arka.x = state.arka.targetX;
      state.arka.walking = false;
      if (state.arka.pendingHotspotId) {
        const id = state.arka.pendingHotspotId;
        state.arka.pendingHotspotId = null;
        triggerHotspot(id);
      }
    } else {
      state.arka.x += Math.sign(diff) * step;
    }
  }

  dialogue.update(dt);
}

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = toCanvasCoords(ev.clientX, ev.clientY);
  state.pointer = { x, y, visible: true };
  if (state.phase === 'playing') {
    const hit = getHotspotAt(x, y);
    state.hoveredHotspotId = hit ? hit.id : null;
    state.hoveredSlotId = pointInRect(x, y, INVENTORY_RECT)
      ? inventory.hitTestSlot(x, y, INVENTORY_RECT)
      : null;
  } else {
    state.hoveredHotspotId = null;
    state.hoveredSlotId = null;
  }
});

canvas.addEventListener('pointerleave', () => {
  state.pointer.visible = false;
});

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = toCanvasCoords(ev.clientX, ev.clientY);
  state.pointer = { x, y, visible: true };
  handleCanvasClick(x, y);
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'm' || ev.key === 'M') {
    state.muted = audio.toggleMute();
  } else if ((ev.key === 'h' || ev.key === 'H') && state.phase === 'playing') {
    state.hintTimer = 5;
    audio.playClick();
  } else if (ev.key === '1' && state.phase === 'playing' && inventory.hasItem('brass_key')) {
    audio.playClick();
    inventory.selectItem('brass_key');
  } else if (ev.key === '2' && state.phase === 'playing' && inventory.hasItem('final_letter')) {
    audio.playPaperRustle();
    state.phase = 'letter';
  } else if (ev.key === 'Tab' && state.phase === 'playing') {
    ev.preventDefault();
    state.focusedHotspotIndex = (state.focusedHotspotIndex + 1) % HOTSPOTS.length;
    audio.playClick();
  } else if ((ev.key === 'Enter' || ev.key === ' ') && state.phase === 'title') {
    ev.preventDefault();
    resetGame();
  } else if ((ev.key === 'Enter' || ev.key === ' ') && state.phase === 'playing') {
    ev.preventDefault();
    if (!dialogue.isComplete()) {
      dialogue.revealAll();
    } else if (state.focusedHotspotIndex >= 0) {
      walkAndInteract(HOTSPOTS[state.focusedHotspotIndex]);
    }
  } else if (ev.key === 'Enter' && state.phase === 'letter') {
    finishInvestigation();
  } else if ((ev.key === 'r' || ev.key === 'R') && state.phase === 'finale') {
    resetGame();
  }
});

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
if (shotParam) {
  setupDeterministicShot(shotParam);
  renderer.render(ctx, state, dialogue, inventory);
  window.__GAME_READY__ = true;
} else {
  dialogue.show(
    'Detektif Arka',
    'Ruang kerja tua penjaga mercusuar. Klik Mulai Investigasi untuk mengungkap surat terakhirnya.',
    'arka',
    true,
  );
  window.__GAME_READY__ = true;
  let lastTs = performance.now();
  const loop = (ts) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    renderer.render(ctx, state, dialogue, inventory);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
