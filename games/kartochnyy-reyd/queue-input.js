'use strict';

// Индексы вставки относятся к очереди до переноса. Списки берём до удаления
// источника: при переносе карты слева от повтора индекс самого блока изменится.
const RAID_QUEUE = (() => {
  function bind({ program, editing, changed }) {
    const strip = document.getElementById('program');
    const hint = document.getElementById('program-hint');
    let press = null;
    let suppressClick = false;

    const list = parent => parent === '' ? program() : program()[Number(parent)].repeat;
    function restriction(source, parent) {
      if (parent !== '') {
        if (source.card === '×') return 'Повтор можно поставить только в основную очередь';
        if (parent !== source.parent && list(parent).length >= 3) return 'В повторе уже три карты';
      }
      if (source.parent && parent !== source.parent && list(source.parent).length === 1) {
        return 'Оставь хотя бы одну карту в повторе';
      }
      return '';
    }

    function destination(x, y) {
      const hit = document.elementFromPoint(x, y);
      if (!hit || !strip.contains(hit)) return null;
      const container = hit.closest('.repeat-children') || strip;
      // У каждой границы есть промежуток, даже у заполненного повтора.
      // Ближайшая граница работает и над картой, и между кнопками.
      const gaps = Array.from(container.children).filter(el => el.matches('.gap'));
      let nearest;
      let distance = Infinity;
      for (const gap of gaps) {
        const rect = gap.getBoundingClientRect();
        const dx = x - (rect.left + rect.width / 2);
        const dy = Math.max(rect.top - y, y - rect.bottom, 0);
        const score = dx * dx + dy * dy * 4;
        if (score < distance) {
          nearest = gap;
          distance = score;
        }
      }
      return nearest;
    }

    function cancel() {
      if (!press) return;
      const { source, ghost, marker, originalHint, pointer } = press;
      press = null;
      if (source.hasPointerCapture(pointer)) source.releasePointerCapture(pointer);
      if (!ghost) return;
      ghost.remove();
      marker?.classList.remove('drop-here');
      source.classList.remove('drag-source');
      document.body.classList.remove('dragging');
      hint.textContent = originalHint;
    }

    function update(event) {
      const { clientX: x, clientY: y } = event;
      const move = press;
      if (!move.ghost) {
        if (Math.hypot(x - move.x, y - move.y) < 6) return;
        suppressClick = true;
        move.source.setPointerCapture(move.pointer);
        document.body.classList.add('dragging');
        move.source.classList.add('drag-source');
        move.ghost = document.createElement('div');
        move.ghost.className = 'drag-ghost';
        move.ghost.setAttribute('aria-hidden', 'true');
        const card = RAID_DATA.cards[move.card];
        move.ghost.innerHTML = RAID_ART.icon(card.icon) + '<span></span>';
        move.ghost.lastChild.textContent = card.label;
        document.body.append(move.ghost);
      }
      move.ghost.style.transform = 'translate(' + (x + 15) + 'px,' + (y + 13) + 'px)';
      move.marker?.classList.remove('drop-here');
      const slot = destination(x, y);
      const reason = slot ? restriction(move, slot.dataset.parent) : '';
      move.marker = reason ? null : slot;
      move.marker?.classList.add('drop-here');
      move.ghost.classList.toggle('invalid', !move.marker);
      hint.textContent = reason || (slot ? 'Отпусти карту у метки' : 'Отпусти здесь, чтобы отменить');
    }

    window.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      cancel();
      suppressClick = false;
      if (!editing()) return;
      const head = event.target.closest('.repeat-head');
      const source = event.target.closest('.program-card, .hand-card') || head?.querySelector('.program-card');
      if (!source || source.disabled) return;
      press = {
        source, pointer: event.pointerId, x: event.clientX, y: event.clientY,
        card: source.dataset.card || source.dataset.add,
        parent: source.dataset.parent, index: Number(source.dataset.remove),
        originalHint: hint.textContent
      };
    });
    window.addEventListener('pointermove', event => {
      if (press?.pointer !== event.pointerId) return;
      if (event.buttons & 1) update(event);
      else cancel();
    });
    window.addEventListener('pointerup', event => {
      if (press?.pointer !== event.pointerId) return;
      update(event);
      const { marker, parent, index, card } = press;
      cancel();
      if (!marker || !editing()) return;
      const to = list(marker.dataset.parent);
      let at = Number(marker.dataset.insert);
      let item = card === '×' ? { repeat: [] } : card;
      if (parent !== undefined) {
        const from = list(parent);
        if (from === to && index < at) at--;
        if (from === to && index === at) return;
        [item] = from.splice(index, 1);
      }
      to.splice(at, 0, item);
      changed(card === '×' && parent === undefined ? { parent: String(at), index: 0 } : null);
    });
    window.addEventListener('click', event => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    for (const name of ['pointercancel', 'lostpointercapture']) {
      window.addEventListener(name, event => {
        if (press?.pointer === event.pointerId) cancel();
      });
    }
    window.addEventListener('blur', () => {
      if (press) suppressClick = true;
      cancel();
    });
  }

  return { bind };
})();
