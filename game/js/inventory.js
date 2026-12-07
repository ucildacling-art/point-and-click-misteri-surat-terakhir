/**
 * Inventory state, slot selection, hit-testing, and painterly 2D Canvas item icons.
 */
export const ITEM_DEFS = {
  brass_key: {
    id: 'brass_key',
    name: 'Kunci Kuningan',
    hint: 'Pakai pada Laci Meja',
  },
  final_letter: {
    id: 'final_letter',
    name: 'Surat Terakhir',
    hint: 'Klik untuk membaca surat',
  },
};

export const INVENTORY_SLOTS = ['brass_key', 'final_letter'];

export class InventorySystem {
  constructor() {
    this.items = new Set();
    this.selectedItemId = null;
    this.lastSlotRects = [];
  }

  reset() {
    this.items.clear();
    this.selectedItemId = null;
  }

  addItem(itemId) {
    this.items.add(itemId);
  }

  hasItem(itemId) {
    return this.items.has(itemId);
  }

  selectItem(itemId) {
    if (!this.items.has(itemId)) return false;
    this.selectedItemId = this.selectedItemId === itemId ? null : itemId;
    return true;
  }

  clearSelection() {
    this.selectedItemId = null;
  }

  computeSlotRects(stripRect) {
    const gap = 12;
    const padX = 12;
    const padY = 18;
    const slotW = Math.floor((stripRect.w - padX * 2 - gap) / 2);
    const slotH = stripRect.h - padY - 10;
    return INVENTORY_SLOTS.map((itemId, index) => ({
      itemId,
      index,
      x: stripRect.x + padX + index * (slotW + gap),
      y: stripRect.y + padY,
      w: slotW,
      h: slotH,
    }));
  }

  hitTestSlot(px, py, stripRect) {
    const rects = this.lastSlotRects.length ? this.lastSlotRects : this.computeSlotRects(stripRect);
    for (const rect of rects) {
      if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
        return rect.itemId;
      }
    }
    return null;
  }

  /** Renders the 2-slot inventory strip on the bottom right with clear item icons and labels. */
  draw(ctx, stripRect, time, hoveredSlotId = null) {
    const { x, y, w, h } = stripRect;
    ctx.save();

    ctx.fillStyle = 'rgba(18, 11, 8, 0.94)';
    this.roundRect(ctx, x, y, w, h, 10);
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#d7a44b';
    ctx.stroke();

    ctx.fillStyle = '#e7b964';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('INVENTARIS', x + 14, y + 4);

    const rects = this.computeSlotRects(stripRect);
    this.lastSlotRects = rects;

    for (const slot of rects) {
      const owned = this.items.has(slot.itemId);
      const selected = owned && this.selectedItemId === slot.itemId;
      const hovered = owned && hoveredSlotId === slot.itemId;
      const def = ITEM_DEFS[slot.itemId];

      ctx.save();
      this.roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      if (selected) {
        ctx.fillStyle = 'rgba(122, 82, 24, 0.55)';
      } else if (owned) {
        ctx.fillStyle = hovered ? 'rgba(66, 46, 26, 0.9)' : 'rgba(40, 27, 19, 0.9)';
      } else {
        ctx.fillStyle = 'rgba(24, 16, 12, 0.8)';
      }
      ctx.fill();

      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.strokeStyle = selected ? '#ffd773' : hovered ? '#e5b865' : 'rgba(215, 164, 75, 0.35)';
      ctx.stroke();

      ctx.fillStyle = 'rgba(240, 216, 172, 0.6)';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`[${slot.index + 1}]`, slot.x + 7, slot.y + 6);

      if (selected) {
        ctx.fillStyle = '#ffe082';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('TERPILIH', slot.x + slot.w - 7, slot.y + 6);
      }

      const iconCx = slot.x + slot.w * 0.5;
      const iconCy = slot.y + slot.h * 0.44;
      if (owned) {
        if (slot.itemId === 'brass_key') {
          this.drawKeyIcon(ctx, iconCx, iconCy, time, selected);
        } else {
          this.drawLetterIcon(ctx, iconCx, iconCy, time, selected);
        }
        ctx.fillStyle = selected ? '#fff1c1' : '#f4e4c7';
        ctx.font = 'bold 15px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(def.name, iconCx, slot.y + slot.h - 7);
      } else {
        ctx.strokeStyle = 'rgba(180, 145, 95, 0.28)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(iconCx, iconCy, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(191, 169, 136, 0.45)';
        ctx.font = '13px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText('Kosong', iconCx, slot.y + slot.h - 8);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawKeyIcon(ctx, cx, cy, time, selected) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.35 + (selected ? Math.sin(time * 4) * 0.05 : 0));

    ctx.shadowColor = 'rgba(255, 206, 84, 0.45)';
    ctx.shadowBlur = selected ? 14 : 6;

    const gold = ctx.createLinearGradient(-26, -12, 28, 12);
    gold.addColorStop(0, '#ffe694');
    gold.addColorStop(0.5, '#d79b30');
    gold.addColorStop(1, '#8c5a14');

    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(-16, 0, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillRect(-6, -2.5, 32, 5);
    ctx.fillRect(14, 2, 4, 9);
    ctx.fillRect(21, 2, 4, 11);

    ctx.fillStyle = '#fff7d1';
    ctx.beginPath();
    ctx.arc(-19, -3, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawLetterIcon(ctx, cx, cy, time, selected) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(selected ? Math.sin(time * 4) * 0.04 : -0.05);

    ctx.shadowColor = 'rgba(244, 214, 152, 0.35)';
    ctx.shadowBlur = selected ? 14 : 6;

    ctx.fillStyle = '#f2e1be';
    ctx.strokeStyle = '#9d743e';
    ctx.lineWidth = 2;
    ctx.fillRect(-25, -16, 50, 32);
    ctx.strokeRect(-25, -16, 50, 32);

    ctx.beginPath();
    ctx.moveTo(-25, -16);
    ctx.lineTo(0, 3);
    ctx.lineTo(25, -16);
    ctx.stroke();

    ctx.fillStyle = '#b42c24';
    ctx.beginPath();
    ctx.arc(0, 3, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5be8c';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#ffd59a';
    ctx.beginPath();
    ctx.arc(0, 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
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
