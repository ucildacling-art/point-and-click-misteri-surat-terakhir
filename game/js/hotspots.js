/**
 * Interactive hotspot definitions, state-aware prompts, and 3-step mystery puzzle logic.
 */
export const HOTSPOTS = [
  {
    id: 'desk',
    name: 'Laci Meja',
    kind: 'puzzle',
    rect: { x: 375, y: 318, w: 360, h: 172 },
    badgePos: { x: 565, y: 312 },
    walkX: 355,
    facing: 1,
    cursor: 'inspect',
  },
  {
    id: 'painting',
    name: 'Lukisan Mercusuar',
    kind: 'puzzle',
    rect: { x: 525, y: 92, w: 225, h: 176 },
    badgePos: { x: 632, y: 78 },
    walkX: 615,
    facing: 1,
    cursor: 'hand',
  },
  {
    id: 'bookshelf',
    name: 'Rak Buku & Jam',
    kind: 'clue',
    rect: { x: 860, y: 70, w: 345, h: 380 },
    badgePos: { x: 1030, y: 84 },
    walkX: 855,
    facing: 1,
    cursor: 'inspect',
  },
  {
    id: 'npc',
    name: 'Pak Darmo',
    kind: 'npc',
    rect: { x: 95, y: 248, w: 145, h: 245 },
    badgePos: { x: 168, y: 238 },
    walkX: 295,
    facing: -1,
    cursor: 'talk',
  },
];

export function getHotspotAt(px, py) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const r = h.rect;
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
      return h;
    }
  }
  return null;
}

export function getHotspotPrompt(hotspot, flags, selectedItemId) {
  if (!hotspot) return '';
  if (hotspot.id === 'desk') {
    if (flags.drawerUnlocked) {
      return flags.hasLetter ? 'Baca Ulang Surat Terakhir' : 'Periksa Laci Terbuka';
    }
    if (selectedItemId === 'brass_key') {
      return 'Gunakan Kunci \u2192 Laci Meja';
    }
    return flags.triedLockedDrawer ? 'Laci Masih Terkunci' : 'Periksa Laci Meja';
  }
  if (hotspot.id === 'painting') {
    if (!flags.paintingShifted) {
      return 'Geser Lukisan Mercusuar';
    }
    return flags.hasKey ? 'Ceruk Rahasia Kosong' : 'Ambil Kunci Kuningan';
  }
  if (hotspot.id === 'bookshelf') {
    return flags.readBookshelf ? 'Periksa Jam & Catatan' : 'Periksa Rak Buku & Jam';
  }
  if (hotspot.id === 'npc') {
    return 'Bicara dengan Pak Darmo';
  }
  return hotspot.name;
}

/**
 * Executes an interaction after Detektif Arka reaches the target hotspot.
 * Tracks story flags, NPC memory, audio cues, inventory updates, and score gains.
 */
export function resolveInteraction(hotspotId, flags, audio, dialogue, inventory) {
  let scoreDelta = 0;
  let openLetter = false;

  if (hotspotId === 'desk') {
    if (!flags.drawerUnlocked) {
      if (inventory.selectedItemId === 'brass_key') {
        flags.drawerUnlocked = true;
        flags.hasLetter = true;
        flags.stepsDone = Math.max(flags.stepsDone, 3);
        inventory.clearSelection();
        inventory.addItem('final_letter');
        audio.playDrawerOpen();
        setTimeout(() => audio.playPaperRustle(), 220);
        dialogue.show(
          'Detektif Arka',
          'Klik! Kunci kuningan cocok sempurna. Di dalam laci tergeletak "Surat Terakhir" bersegel lilin merah! Klik surat di inventaris untuk membacanya.',
          'arka',
        );
        scoreDelta = 250;
      } else {
        const firstTry = !flags.triedLockedDrawer;
        flags.triedLockedDrawer = true;
        flags.stepsDone = Math.max(flags.stepsDone, 1);
        audio.playLockedDrawer();
        if (inventory.hasItem('brass_key')) {
          dialogue.show(
            'Detektif Arka',
            'Laci mahoni ini terkunci rapat. Aku sudah punya Kunci Kuningan di inventaris — pilih kunci [1] lalu klik lagi laci ini.',
            'arka',
          );
        } else {
          dialogue.show(
            'Detektif Arka',
            'Laci meja ini terkunci rapat! Ada ukiran ombak dan menara pada lubangnya. Penjaga mercusuar pasti menyembunyikan kuncinya di ruangan ini.',
            'arka',
          );
        }
        if (firstTry) scoreDelta = 100;
      }
    } else {
      audio.playPaperRustle();
      openLetter = true;
    }
    return { scoreDelta, openLetter };
  }

  if (hotspotId === 'painting') {
    if (!flags.paintingShifted) {
      flags.paintingShifted = true;
      flags.hasKey = true;
      flags.stepsDone = Math.max(flags.stepsDone, 2);
      inventory.addItem('brass_key');
      audio.playPaintingSlide();
      setTimeout(() => audio.playKeyFound(), 240);
      dialogue.show(
        'Detektif Arka',
        'Lukisan bergeser dengan derit berat! Di ceruk dinding tersembunyi Kunci Kuningan beserta goresan bertuliskan "Untuk laci kebenaran".',
        'arka',
      );
      scoreDelta = 200;
    } else {
      audio.playClick();
      dialogue.show(
        'Detektif Arka',
        'Ceruk rahasia di balik lukisan mercusuar kini kosong. Kunci Kuningan dari sini sudah kuamankan di inventaris.',
        'arka',
      );
    }
    return { scoreDelta, openLetter };
  }

  if (hotspotId === 'bookshelf') {
    audio.playClockChime();
    if (!flags.readBookshelf) {
      flags.readBookshelf = true;
      dialogue.show(
        'Catatan Buku Harian',
        'Jam dinding terhenti di pukul 04:45. Di sela buku log pelayaran terselip memo: "Saat badai memuncak, kusimpan kunci di balik cahaya lukisan mercusuar."',
        'clue',
      );
      scoreDelta = 120;
    } else {
      dialogue.show(
        'Catatan Buku Harian',
        'Tinta catatan masih segar: "Bila aku tak kembali sebelum fajar, laci meja kerja menyimpan kesaksian terakhir tentang lampu suar yang sengaja dipadamkan."',
        'clue',
      );
    }
    return { scoreDelta, openLetter };
  }

  if (hotspotId === 'npc') {
    audio.playClick();
    if (flags.hasLetter) {
      dialogue.show(
        'Pak Darmo',
        'Kau berhasil menemukan surat Tuan Wirawan, Detektif! Cepat klik Surat Terakhir di inventaris dan baca isinya sebelum fajar menyingsing.',
        'darmo',
      );
    } else if (flags.hasKey) {
      dialogue.show(
        'Pak Darmo',
        'Kunci kuningan di tanganmu itu milik Tuan Wirawan! Pilih kunci itu di inventaris, lalu gunakan untuk membuka Laci Meja yang terkunci.',
        'darmo',
      );
    } else if (flags.readBookshelf) {
      dialogue.show(
        'Pak Darmo',
        'Jadi catatan log menyebut lukisan mercusuar? Pantas saja Tuan Wirawan selalu menatap lukisan berbingkai emas itu setiap kali mengunci ruangannya.',
        'darmo',
      );
    } else if (flags.triedLockedDrawer) {
      dialogue.show(
        'Pak Darmo',
        'Sudah kuduga laci itu terkunci. Coba periksa Rak Buku & Jam di kanan ruangan — Tuan Wirawan sering mencatat rahasianya di buku log pelayaran.',
        'darmo',
      );
    } else {
      dialogue.show(
        'Pak Darmo',
        'Syukurlah kau tiba, Detektif Arka. Tuan Wirawan menghilang semalam, dan fajar sebentar lagi tiba. Mulailah dengan memeriksa Laci Meja kerjanya.',
        'darmo',
      );
    }
    if (!flags.talkedToDarmo) {
      flags.talkedToDarmo = true;
      scoreDelta = 50;
    }
    return { scoreDelta, openLetter };
  }

  return { scoreDelta, openLetter };
}
