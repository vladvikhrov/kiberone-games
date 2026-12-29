// Сервер одной локальной группы. Команды тьютора привязаны к ревизии.
class Lesson {
  constructor(snapshot, persist, now = Date.now) {
    this.state = snapshot || { rev: 0, phase: 'free' };
    this.persist = persist;
    this.now = now;
  }
  change(fields) {
    const next = { ...this.state, ...fields, rev: this.state.rev + 1 };
    this.persist(next);
    this.state = next;
  }
  sync() {
    if (this.state.phase !== 'free' && this.now() >= this.state.until)
      this.change({ phase: 'free', slot: null, pin: null });
    return this.state;
  }
  tutor(action, rev, version, online, pin) {
    const s = this.sync();
    if (rev !== s.rev) return s;
    if (action === 'assign' && s.phase === 'free' && online)
      this.change({ phase: 'waiting', version, until: this.now() + 60 * 60 * 1000, slot: null, pin });
    if (action === 'start' && s.phase === 'ready' && online && s.version === version)
      this.change({ phase: 'playing' });
    if (action === 'finish' && s.phase !== 'free') this.change({ phase: 'free', slot: null, pin: null });
    return this.state;
  }
  ready(slot, version, rev) {
    const s = this.sync();
    if (rev === s.rev && s.phase === 'waiting' && s.version === version && [1, 2, 3].includes(slot))
      this.change({ slot, phase: 'ready' });
  }
}
module.exports = Lesson;
