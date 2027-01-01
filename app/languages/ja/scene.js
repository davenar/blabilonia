/** The landscape of the season and the "well done" flower. */
export const season = () => {
  const d = new Date(),
    m = d.getMonth() + 1,
    g = d.getDate();
  return (m === 12 && g > 25) || (m === 1 && g < 16)
    ? 'capodanno'
    : m === 3 || m === 4
      ? 'primavera'
      : m > 5 && m < 9
        ? 'estate'
        : m === 10 || m === 11
          ? 'autunno'
          : m === 12 || m < 3
            ? 'inverno'
            : 'sereno';
};
let scn = 0;
export function scene() {
  const sk = 'sky' + ++scn,
    s = season(),
    P = {
      capodanno: ['#c8432a', '#f2b04a', '#f8d98a'],
      primavera: ['#8fb4cf', '#f3cfcb', '#f7e6d0'],
      estate: ['#13233f', '#2f4f7d', '#6a6f96'],
      autunno: ['#c76a35', '#eebd6c', '#f5dfae'],
      inverno: ['#5d7896', '#a9bccb', '#e4e2d8'],
      sereno: ['#5f93b8', '#b7d2d6', '#f2e6c6'],
    }[s],
    n = s === 'estate';
  const pc = { primavera: '#f4b3b5', autunno: '#b8371c', inverno: '#fff', capodanno: '#f7e3a5' }[s];
  let fx = '';
  if (n)
    for (const [x, y, c] of [
      [70, 38, '#f5c451'],
      [150, 24, '#f08a6b'],
      [300, 34, '#cfe0a0'],
    ]) {
      fx += `<g data-tocca="" data-mossa="scoppia" data-suono="botto" data-perno="${x},${y}" data-nome="Fuoco d’artificio">`;
      for (let a = 0; a < 12; a++)
        fx += `<path d="M${x} ${y}m${(5 * Math.cos(a * 0.524)).toFixed(1)} ${(5 * Math.sin(a * 0.524)).toFixed(1)}l${(13 * Math.cos(a * 0.524)).toFixed(1)} ${(13 * Math.sin(a * 0.524)).toFixed(1)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
      fx += '</g>';
    }
  else if (pc)
    for (let i = 0; i < 9; i++)
      fx += `<g transform="translate(${30 + i * 41} ${(i * 37) % 60})"><path class="pt" style="--d:${7 + (i % 4)}s;--w:-${i * 1.3}s" d="M0 0C-5-3-4-8 0-9C4-8 5-3 0 0Z" fill="${pc}"/></g>`;
  return `<svg class="scene" preserveAspectRatio="xMidYMid slice" viewBox="0 0 360 160" aria-hidden="true"><defs><linearGradient id="${sk}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset=".65" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></linearGradient></defs><rect width="360" height="160" fill="url(#${sk})"/>
  ${n ? '' : `<g data-tira="0,74" data-nome="Sole"><circle cx="250" cy="62" r="31" fill="${s === 'capodanno' ? '#fff0c0' : '#fbeed2'}"/></g>`}
  <path d="M34 142C96 128 128 78 152 44Q160 38 168 42L178 40Q184 40 190 46C214 80 250 128 318 142Z" fill="${n ? '#22375c' : '#3b5a7e'}"/><path d="M178 40Q184 40 190 46C214 80 250 128 318 142H196Z" fill="#000" opacity=".16"/>
  <path d="M152 44Q160 38 168 42L178 40Q184 40 190 46L207 70L196 65L189 78L178 66L168 80L160 67L147 74L137 68Z" fill="#f8efdc"/>
  <path d="M0 126Q40 108 84 122T176 124T270 120T360 128V160H0Z" fill="${n ? '#16283f' : '#4f6430'}"/><path d="M0 142Q60 128 130 140T260 138T360 142V160H0Z" fill="${n ? '#0f1c2e' : '#38491f'}"/>
  <g fill="none" stroke="#b5361d" stroke-linecap="round"><path d="M296 118Q316 124 336 118" stroke-width="5"/><path d="M301 129H331M305 124V152M327 124V152" stroke-width="4"/></g>${fx}</svg>`;
}
export const hana = () => {
  let d = '';
  for (let t = 0; t <= 15.7; t += 0.25) {
    const r = 2 + t * 1.45;
    d += (d ? 'L' : 'M') + (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1);
  }
  for (let t = 0.1; t <= 6.5; t += 0.07) {
    const r = 29 + 13 * Math.abs(Math.sin(3.5 * t));
    d += 'L' + (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1);
  }
  return `<svg class="hana" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`;
};
