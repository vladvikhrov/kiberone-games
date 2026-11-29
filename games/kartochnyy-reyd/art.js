'use strict';

const RAID_ART = (() => {
  function svg(box, content) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box + '" aria-hidden="true" focusable="false">' +
      content + '</svg>';
  }

  const icons = {
    dash: '<path d="M3 16h12m-5-6 6 6-6 6m9-12 6 6-6 6"/>',
    shield: '<path d="m16 3 11 5v9c0 6-11 12-11 12S5 23 5 17V8Z"/>',
    repeat: '<path d="M7 10h17l-5-5m6 17H8l5 5M5 16v-6m22 6v6"/><text x="16" y="20" text-anchor="middle" stroke-width=".5" fill="currentColor" font-size="12">2</text>',
    sensor: '<path d="m16 3 13 25H3Z"/><path d="M16 11v7m0 5h.1"/>',
    step: '<path d="M5 16h20m-8-8 8 8-8 8"/>',
    left: '<path d="M24 25v-8a7 7 0 0 0-7-7H7m6-6-6 6 6 6"/>',
    right: '<path d="M8 25v-8a7 7 0 0 1 7-7h10m-6-6 6 6-6 6"/>',
    pulse: '<path d="M19 3 7 18h8l-2 11 12-15h-8l2-11Z"/>',
    play: '<path d="m11 6 16 10-16 10Z" fill="currentColor"/>',
    retry: '<path d="M6 13a11 11 0 1 1 2 11M6 5v8h8"/>',
    lock: '<rect x="8" y="13" width="16" height="13" rx="3"/><path d="M12 13V9a4 4 0 0 1 8 0v4"/>',
    alert: '<path d="m16 4 13 23H3Z"/><path d="M16 12v6m0 4h.01"/>',
    check: '<path d="m7 16 6 6L26 9"/>',
    radar: '<path d="M16 3 28 10v12l-12 7-12-7V10Z"/><circle cx="16" cy="16" r="5"/><path d="m16 16 10-10"/>',
    plus: '<path d="M16 9v14M9 16h14"/>',
  };
  const starPath = 'm16 2 4.2 8.6 9.5 1.4-6.9 6.7 1.6 9.5-8.4-4.5-8.4 4.5 1.6-9.5L2.3 12l9.5-1.4Z';

  function icon(name) {
    return svg('0 0 32 32', '<g fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">' +
      icons[name] + '</g>');
  }

  function sensorSignal(signal) {
    if (signal === 'red') {
      return svg('0 0 32 32', '<path d="m16 3 13 24H3Z" fill="#ff9786" stroke="#402f3b" stroke-width="2.5" stroke-linejoin="round"/>');
    }
    return svg('0 0 32 32', '<circle cx="16" cy="16" r="12" fill="#a8f3bd" stroke="#1c413e" stroke-width="2.5"/>');
  }

  function star() {
    return svg('0 0 32 32', '<path d="' + starPath + '" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>');
  }

  const robot = `
    <ellipse cx="63" cy="104" rx="43" ry="9" fill="#0a1922" opacity=".30"/>
    <path d="M24 73h25v26H28l-8-8zm52 0h25l4 18-8 8H76z" fill="#113644" stroke="#0b2634" stroke-width="4"/>
    <path d="M24 79h23v10H23zm54 0h23l2 10H78z" fill="#48707a"/>
    <path d="M40 64h45v31H40z" fill="#75c9bf" stroke="#0b2634" stroke-width="4"/>
    <path d="M51 76h23v12H51z" fill="#153c48"/>
    <path d="M56 80h12v4H56z" fill="#ffc55b"/>
    <path d="M56 28V15h13" fill="none" stroke="#153c48" stroke-width="5" stroke-linecap="round"/>
    <circle cx="70" cy="15" r="6" fill="#ffc55b" stroke="#0b2634" stroke-width="3"/>
    <path d="m25 38 14-14h47l15 13v31L88 79H39L25 65z" fill="#f8e9b9" stroke="#0b2634" stroke-width="4" stroke-linejoin="round"/>
    <path d="M85 26v13l14 1v26L85 77V66H40l-12-4v-9l12 4h45V39z" fill="#dfad62"/>
    <path d="M35 38h46l7 7v16l-7 6H35l-7-6V45z" fill="#102b35" stroke="#0b2634" stroke-width="3"/>
    <path d="M42 46h10v12H42zm22 0h10v12H64z" rx="2" fill="#96f5df"/>
    <path d="M90 49h11v11H90z" fill="#f08056" stroke="#0b2634" stroke-width="3"/>
    <path d="M43 31h27" stroke="#fff6db" stroke-width="4" stroke-linecap="round"/>
  `;

  function scout() {
    return svg('0 0 128 116', robot);
  }

  function battery(bonus = false) {
    const face = bonus ? '#b69af7' : '#ffce66';
    const edge = bonus ? '#7758b9' : '#df9234';
    const light = bonus ? '#eadbff' : '#fff1ab';
    return `
      <ellipse cx="49" cy="80" rx="29" ry="7" fill="#133a44" opacity=".20"/>
      <path d="M40 20v-8h19v8" fill="${light}" stroke="#172e3a" stroke-width="4" stroke-linejoin="round"/>
      <path d="M29 22h36l7 8v39l-7 7H29l-6-7V28z" fill="${edge}" stroke="#172e3a" stroke-width="4" stroke-linejoin="round"/>
      <path d="M30 24h30v43H30l-5-4V29z" fill="${face}"/>
      <path d="m49 30-13 19h10l-4 14 15-19H47z" fill="#263946"/>
      <path d="M31 30v9" stroke="${light}" stroke-width="4" stroke-linecap="round"/>
    `;
  }

  function drone(quiet) {
    return `
      <ellipse cx="48" cy="77" rx="34" ry="7" fill="#133a44" opacity=".27"/>
      <path d="M12 42h19m34 0h19M19 41v-9m58 9v-9" stroke="#182f39" stroke-width="5" stroke-linecap="round"/>
      <path d="M8 31h23m34 0h23" stroke="${quiet ? '#91a7ac' : '#4d3f79'}" stroke-width="5" stroke-linecap="round"/>
      <path d="m28 39 10-10h20l11 10v21L58 69H38l-10-9z" fill="${quiet ? '#9cacaa' : '#b197e3'}" stroke="#222f40" stroke-width="4" stroke-linejoin="round"/>
      <rect x="36" y="41" width="25" height="15" rx="5" fill="#272f48"/>
      <path d="M43 49h11" stroke="${quiet ? '#89989b' : '#ffc168'}" stroke-width="${quiet ? 3 : 6}" stroke-linecap="round"/>
      <path d="M43 61h11" stroke="#f5e5ff" stroke-width="2" stroke-linecap="round"/>
    `;
  }

  const exit = `
    <ellipse cx="49" cy="81" rx="34" ry="8" fill="#123b43" opacity=".25"/>
    <path d="M21 73V31l12-15h30l12 15v42H63V37l-6-7H39l-6 7v36z" fill="#67c7b8" stroke="#123846" stroke-width="4" stroke-linejoin="round"/>
    <path d="M33 73V37l6-7h18l6 7v36z" fill="#1f5060"/>
    <path d="M38 43h20m-20 8h20m-20 8h20" stroke="#62b5aa" stroke-width="2"/>
    <path d="m41 63 7-8 7 8m-14-9 7-8 7 8" fill="none" stroke="#b1f5d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17 72h62v8H17z" fill="#a8d39d" stroke="#123846" stroke-width="4" stroke-linejoin="round"/>
  `;

  function beacon(on) {
    return `
      <ellipse cx="48" cy="80" rx="34" ry="7" fill="#123b43" opacity=".25"/>
      <path d="M24 75h48l-6-12H30z" fill="#cbb1ef" stroke="#28364d" stroke-width="4" stroke-linejoin="round"/>
      <path d="m34 63 7-33h14l7 33z" fill="#765cac" stroke="#28364d" stroke-width="4"/>
      <path d="M43 53h10m-8-10h6" stroke="#dbcef4" stroke-width="3" stroke-linecap="round"/>
      <circle cx="48" cy="26" r="10" fill="${on ? '#a2f5cf' : '#ffcf65'}" stroke="#28364d" stroke-width="4"/>
      <path d="M28 31a20 20 0 0 1 4-16m36 16a20 20 0 0 0-4-16M21 36a28 28 0 0 1 3-24m51 24a28 28 0 0 0-3-24" fill="none" stroke="${on ? '#71dca8' : '#926fcb'}" stroke-width="3" stroke-linecap="round"/>
    `;
  }

  function rescueDrone() {
    return `<circle cx="48" cy="49" r="35" fill="#e8d1ef" stroke="#775886" stroke-width="3" stroke-dasharray="4 5"/>${drone(false)}`;
  }

  function gate(open) {
    return `
      <path d="M15 80h66" stroke="#3d4d53" stroke-width="7" stroke-linecap="round"/>
      <path d="M15 77V32l12-15h42l12 15v45H68V36H28v41Z" fill="#617986" stroke="#263a47" stroke-width="4" stroke-linejoin="round"/>
      ${open
        ? '<path d="M28 36h40v11H28Z" fill="#9de1ad" stroke="#385e61" stroke-width="3"/><path d="m38 60 10-8 10 8m-20 8 10-8 10 8" fill="none" stroke="#d8f3bc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
        : '<path d="M28 36h40v40H28Z" fill="#784f60" stroke="#3e3344" stroke-width="3"/><path d="M32 67 64 39m-21 36 21-18" stroke="#ffae81" stroke-width="6"/><circle cx="48" cy="52" r="7" fill="#e18a6f" stroke="#523c50" stroke-width="3"/>'}
      <circle cx="48" cy="26" r="5" fill="${open ? '#a7f2ac' : '#ffad89'}"/>
    `;
  }

  const wall = `
    <path d="M13 65 50 53 85 64 49 83Z" fill="#345b68" opacity=".25"/>
    <path d="m16 37 31 13 34-13v28L47 80 16 67Z" fill="#537481" stroke="#2c4c5b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M47 50v30l34-15V37Z" fill="#375968" stroke="#2c4c5b" stroke-width="3" stroke-linejoin="round"/>
    <path d="m16 37 35-15 30 15-34 14z" fill="#87a6a8" stroke="#2c4c5b" stroke-width="3" stroke-linejoin="round"/>
    <path d="m27 36 15-6m-17 26 11 4m22-1 12-5" stroke="#c7d0bb" stroke-opacity=".63" stroke-width="3" stroke-linecap="round"/>
  `;

  function object(name, inactive = false) {
    const drawings = {
      battery: () => battery(),
      bonus: () => battery(true),
      drone: () => drone(inactive),
      rescue: rescueDrone,
      gate: () => gate(inactive),
      exit: () => exit,
      beacon: () => beacon(inactive),
      wall: () => wall,
      patrol: () => `
        <ellipse cx="48" cy="79" rx="37" ry="7" fill="#393341" opacity=".25"/>
        <path d="M15 68h66l6 8-8 7H17l-8-7Z" fill="#583f5a" stroke="#302b3b" stroke-width="4" stroke-linejoin="round"/>
        <path d="M25 66V42l12-13h35l8 12v25Z" fill="#866080" stroke="#302b3b" stroke-width="4" stroke-linejoin="round"/>
        <path d="M34 43h35v13H34Z" fill="#352c3e" stroke="#302b3b" stroke-width="3"/>
        <path d="M39 49h22" stroke="#ff9b8b" stroke-width="5" stroke-linecap="round"/>
        <path d="M42 28V16m-6 6h12M30 75h36" fill="none" stroke="#e3bed0" stroke-width="4" stroke-linecap="round"/>
      `,
      gap: () => '<path d="m10 30 20 8-8 12 18 9-13 15m58-44-20 8 8 12-18 9 13 15" fill="none" stroke="#679298" stroke-width="4"/>',
      laser: () => '<path d="M16 76V19m64 57V19" stroke="#69445e" stroke-width="9"/><path d="M16 28h64M16 47h64M16 66h64" stroke="#ff9e96" stroke-width="5"/><path d="M16 28h64M16 47h64M16 66h64" stroke="#ffe7c5" stroke-width="2"/>',
      sensor: () => '<circle cx="48" cy="49" r="22" fill="#294f58" stroke="#a8e7cb" stroke-width="4"/><path d="M38 49h20m-10-10v20" stroke="#a8e7cb" stroke-width="4"/>',
    };
    return svg('0 0 96 92', drawings[name]());
  }

  function objective(name, count) {
    const base = `
      <path d="M35 111h190M49 111l31-24h100l31 24M74 111l15-24m97 24-15-24" fill="none" stroke="#aebd9e" opacity=".65"/>
      <path d="M19 37V17h20m182 0h20v20M19 95v20h20m182 0h20V95" fill="none" stroke="#8da592" stroke-width="2"/>
    `;
    const picture = {
      battery: `<g transform="translate(77 6) scale(1.1)">${battery()}</g>
        <path d="M81 43h-11m124 0h-11M83 63l-7 6m110-6 7 6" stroke="#da9535" stroke-width="3" stroke-linecap="round"/>`,
      exit: `<g transform="translate(73 -1) scale(1.17)">${exit}</g>
        <path d="m52 60 8 8-8 8m156-16 8 8-8 8" fill="none" stroke="#568b71" stroke-width="3" stroke-linecap="round"/>`,
      batteries: `<g transform="translate(70 20) scale(.76)">${battery()}</g>
        ${count === 2 ? '<g transform="translate(28 20) scale(.76)">' + battery() + '</g>' : ''}
        <path d="M137 58h19m-6-6 6 6-6 6" fill="none" stroke="#568b71" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(156 7)">${exit}</g>`,
      rescue: `<g transform="translate(18 29) scale(.7)">${rescueDrone()}</g>
        <g transform="translate(94 29) scale(.72)">${gate(false)}</g>
        <g transform="translate(174 27) scale(.76)">${exit}</g>
        <path d="m87 58 6 6-6 6m80-12 6 6-6 6" fill="none" stroke="#568b71" stroke-width="3" stroke-linecap="round"/>`,
      beacon: `<g transform="translate(27 23) scale(.91)">${drone(false)}</g>
        <path d="M120 58h20m-6-6 6 6-6 6" fill="none" stroke="#576457" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(146 14)">${beacon(false)}</g>`,
    };
    return svg('0 0 260 132', base + picture[name]);
  }

  function startScene() {
    return svg('0 0 760 600', `
      <defs>
        <pattern id="scene-grid" width="34" height="34" patternUnits="userSpaceOnUse">
          <path d="M34 0H0v34" fill="none" stroke="#5a9189" stroke-width="1" opacity=".30"/>
        </pattern>
      </defs>
      <rect x="82" y="54" width="600" height="480" rx="130" fill="#143943"/>
      <rect x="82" y="54" width="600" height="480" rx="130" fill="url(#scene-grid)"/>
      <circle cx="396" cy="277" r="206" fill="none" stroke="#8bbaaa" stroke-width="2" stroke-dasharray="4 9" opacity=".48"/>
      <circle cx="396" cy="277" r="173" fill="#20565b" stroke="#316b68" stroke-width="2"/>
      <path d="m89 401 262-93 300 75-256 113Z" fill="#0b232c"/>
      <path d="m89 387 306 71 256-88v38l-256 102-306-71Z" fill="#2b555d" stroke="#0b2029" stroke-width="5" stroke-linejoin="round"/>
      <path d="M395 459v51l256-102v-38Z" fill="#21434e" stroke="#0b2029" stroke-width="5" stroke-linejoin="round"/>
      <path d="m89 387 257-99 305 82-256 89Z" fill="#90bfb3" stroke="#0b2029" stroke-width="5" stroke-linejoin="round"/>
      <path d="m165 359 305 73m-219-105 305 75m-376 8 252-99m-155 123 253-97" fill="none" stroke="#4e8b83" stroke-width="3"/>
      <path d="m182 386 75 18 128-48 86 22 81-29" fill="none" stroke="#f9e8aa" stroke-width="6" stroke-dasharray="5 13" stroke-linecap="round"/>
      <g transform="translate(213 86) scale(2.85)">${robot}</g>
      <g transform="translate(550 262) scale(1.09)">${battery()}</g>
      <g transform="translate(123 188) rotate(-10)">
        <rect width="93" height="96" rx="13" fill="#294851" stroke="#112831" stroke-width="4"/>
        <rect width="93" height="88" rx="13" fill="#e7efe0" stroke="#112831" stroke-width="4"/>
        <path d="M24 45h43m-16-16 16 16-16 16" fill="none" stroke="#22665e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g transform="translate(560 110) rotate(12)">
        <rect width="84" height="92" rx="13" fill="#523c72" stroke="#142a33" stroke-width="4"/>
        <rect width="84" height="84" rx="13" fill="#d5bdf2" stroke="#142a33" stroke-width="4"/>
        <path d="m46 20-20 27h16l-4 17 21-29H44z" fill="#5f4a98"/>
      </g>
      <path d="M667 255v26m-13-13h26M93 145v20m-10-10h20M512 68v22m-11-11h22" stroke="#fac66d" stroke-width="4" stroke-linecap="round"/>
    `);
  }

  function abilityScene(name) {
    const face = name === 'sensor' ? '#f3c7b4' : '#cdeb9e';
    const highlight = name === 'sensor' ? '#fbe0cd' : '#e5f1c7';
    const ink = name === 'sensor' ? '#784d45' : '#386257';
    const diagrams = {
      dash: `<path d="M48 188h55v22H48zm107-33h48v22h-48z" fill="#669269" stroke="#214b42" stroke-width="4" stroke-linejoin="round"/>
        <path d="M61 175q33-75 117-59m-15-11 15 11-16 7" fill="none" stroke="${ink}" stroke-width="4" stroke-dasharray="5 8" stroke-linecap="round"/>
        <g transform="translate(81 85) scale(.65)">${robot}</g>`,
      repeat: `<g fill="none" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M66 99h120l-12-10m12 122H66l12 10"/>
        <rect x="56" y="122" width="62" height="66" rx="9" fill="#deeee0"/>
        <rect x="134" y="122" width="62" height="66" rx="9" fill="#deeee0"/>
        <path d="M72 155h30m-10-10 10 10-10 10m58-10h30m-10-10 10 10-10 10"/>
        </g>`,
      sensor: `<path d="m77 81 28 47H49Z" fill="#ff9786" stroke="#714557" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="173" cy="105" r="23" fill="#a8e7bb" stroke="#3c7663" stroke-width="4"/>
        <g transform="translate(73 137) scale(.82)">${robot}</g>`,
    };
    return svg('0 0 650 590', `
      <circle cx="325" cy="294" r="224" fill="#173e43"/>
      <circle cx="325" cy="294" r="221" fill="none" stroke="#557b68" stroke-width="2" stroke-dasharray="4 9"/>
      <circle cx="325" cy="294" r="172" fill="#20544d"/>
      <path d="M324 33v50m0 426v49M61 295h49m425 0h52M141 113l34 34m302 302 35 35m0-369-35 35M174 449l-34 34" stroke="#71977a" stroke-width="3" stroke-linecap="round"/>
      <g transform="translate(200 102) rotate(10 130 180)">
        <rect x="7" y="11" width="252" height="377" rx="24" fill="#0d2429"/>
        <rect width="252" height="370" rx="24" fill="${face}" stroke="#122e31" stroke-width="5"/>
        <rect x="16" y="16" width="220" height="336" rx="14" fill="none" stroke="#658554" stroke-width="2"/>
        <path d="M37 62h178v188H37z" fill="${highlight}"/>
        <path d="M37 83V62h21m136 0h21v21M37 229v21h21m136 0h21v-21" fill="none" stroke="#658554" stroke-width="3"/>
        ${diagrams[name]}
        <path d="M44 265h164" stroke="${ink}" stroke-width="2" opacity=".5"/>
        <g transform="translate(90 276) scale(2.25)" color="${ink}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</g>
      </g>
      <path d="M103 202v29m-15-15h30m420 143v25m-12-12h24M481 79v26m-13-13h26" stroke="#ffcf73" stroke-width="4" stroke-linecap="round"/>
      <path d="M124 364h54m-66 16h61m-49 16h30" stroke="#86b18a" stroke-width="4" stroke-linecap="round"/>
    `);
  }

  function scoutBadge() {
    return svg('0 0 660 610', `
      <circle cx="330" cy="304" r="254" fill="#153640" stroke="#65827a" stroke-width="2" stroke-dasharray="3 9"/>
      <path d="M330 34v28m0 484v28M60 304h28m484 0h28" stroke="#789885" stroke-width="4" stroke-linecap="round"/>
      <path d="m288 457 42 42 42-42 48 117-64-21-26 39-26-39-64 21Z" fill="#234955" stroke="#0d2834" stroke-width="6" stroke-linejoin="round"/>
      <path d="m330 61 199 126v237L330 545 131 424V187Z" fill="#0c2630" stroke="#10303a" stroke-width="11" stroke-linejoin="round"/>
      <path d="m330 50 199 126v237L330 534 131 413V176Z" fill="#cd9052" stroke="#0d2834" stroke-width="7" stroke-linejoin="round"/>
      <path d="m330 58 190 121v223L330 520 140 402V179Z" fill="#f7c674"/>
      <path d="m330 83 169 106v198L330 491 161 387V189Z" fill="#284f54" stroke="#fff0ba" stroke-width="5" stroke-linejoin="round"/>
      <path d="m330 102 151 97v177L330 469 179 376V199Z" fill="#25444b" stroke="#62877d" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="330" cy="282" r="123" fill="#2d6262" stroke="#76a79a" stroke-width="2" stroke-dasharray="3 8"/>
      <path d="m201 349 128-45 126 43-124 59Z" fill="#152d38"/>
      <path d="m201 338 128-45 126 43-124 59Z" fill="#8cb5a1" stroke="#183944" stroke-width="4" stroke-linejoin="round"/>
      <path d="m229 349 125-45m-104 55 127-47m-105 58 128-50m-104 60 127-52" stroke="#588a7d" stroke-width="2"/>
      <g transform="translate(207 154) scale(1.87)">${robot}</g>
      <g transform="translate(400 240) scale(.68)">${drone(false)}</g>
      <g transform="translate(308 409) scale(1.4)"><path d="${starPath}" fill="#ffda82" stroke="#203d49" stroke-width="1.8" stroke-linejoin="round"/></g>
      <path d="M77 175v29m-14-15h28m496 211v29m-14-15h28M506 89v22m-11-11h22M106 469v22m-11-11h22" stroke="#facd7e" stroke-width="4" stroke-linecap="round"/>
    `);
  }

  return { icon, star, sensorSignal, scout, object, objective, startScene, abilityScene, scoutBadge };
})();
