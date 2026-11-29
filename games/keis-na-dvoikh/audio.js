(function (root) {
  'use strict';

  const chords = [[130.81, 196, 293.66], [110, 164.81, 261.63], [87.31, 130.81, 220], [98, 146.83, 246.94]];
  const effects = { click: [360], good: [480, 640], wrong: [220], open: [392, 523, 659] };
  let context;
  let effectBus;
  let ambient;
  let interval;
  let chord = 0;
  let enabled = false;
  let phase;

  function tone(destination, frequency, volume, offset, length, attack = 0.02, type = 'sine') {
    const start = context.currentTime + offset;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(volume, start + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(envelope).connect(destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  function phrase() {
    chords[chord].forEach((note, index) => tone(ambient, note, 0.013, index * 0.14, 5.6, 1.4));
    tone(ambient, chords[chord][2] * 2, 0.01, 2.2, 1.7, 0.14);
    for (const offset of [1, 3, 5]) tone(ambient, 470, 0.008, offset, 0.075, 0.006, 'triangle');
    chord = (chord + 1) % chords.length;
  }

  function stop() {
    clearInterval(interval);
    ambient?.disconnect();
    effectBus?.disconnect();
    interval = null;
    ambient = null;
    effectBus = null;
  }

  function refresh() {
    if (!enabled || context?.state !== 'running') return;
    if (!effectBus) {
      effectBus = context.createGain();
      effectBus.connect(context.destination);
    }
    if (phase !== 'play' || interval) return;
    ambient = context.createGain();
    ambient.gain.value = 0.6;
    ambient.connect(context.destination);
    phrase();
    interval = setInterval(phrase, 5500);
  }

  function sync(audible, screen, gesture = false) {
    enabled = audible && !document.hidden;
    if (!enabled || phase !== screen) stop();
    phase = screen;

    if (enabled && gesture) {
      const Audio = root.AudioContext || root.webkitAudioContext;
      if (!context && Audio) {
        try { context = new Audio(); }
        catch { return; }
      }
      if (context?.state === 'suspended') context.resume().then(refresh).catch(() => {});
    }
    refresh();
  }

  function effect(kind) {
    if (!effectBus || context.state !== 'running') return;
    effects[kind].forEach((note, index) => tone(effectBus, note, 0.035, index * 0.09, 0.18, 0.015, 'triangle'));
  }

  root.CaseAudio = { sync, effect };
})(globalThis);
