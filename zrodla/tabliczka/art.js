/* Rysunki: bohaterowie, dodatki, wyspy. */
const COLORS = [['#ff6b57','#d63f36','#ffc2a8'],['#7a5cf0','#5338c4','#d5c8ff'],['#12a6a0','#0b7276','#a9ede0'],['#ff5fa2','#cf3479','#ffd0e4'],['#3d8bff','#1f5fd0','#c5dfff'],['#ffa51f','#d97706','#ffe6ad']];
const KINDS = ['smok','kot','lis','aksolotl','jednorożec','panda','klocek','robot'];
const GEAR = ['czapka','okulary','szalik','korona','muszka','kapelusz pirata','słuchawki','kwiat','peleryna','kapelusz maga','medal','aureola gwiazd'];
const INK = '#17324d';
const star = (x,y,r,c) => `<path transform="translate(${x} ${y}) scale(${r/10})" d="M0-10 2.9-3.6 9.8-3 4.6 1.6 6.1 8.4 0 4.8-6.1 8.4-4.6 1.6-9.8-3-2.9-3.6Z" fill="${c}"/>`;
function hero(p, mood='ok') {
  const [m,d,l] = COLORS[p.color%6], g = p.wear;
  const back = {
    smok:`<path d="M58 140C20 110 8 128 4 160c18-6 24 4 30 10 8-6 18-4 26 2zM142 140c38-30 50-12 54 20-18-6-24 4-30 10-8-6-18-4-26 2z" fill="${d}"/><path d="M70 40 56 8l30 18zM130 40l14-32-30 18z" fill="${l}"/><path d="m88 26 12-20 12 20z" fill="${d}"/>`,
    kot:`<path d="M146 200c44 4 44-40 28-52" fill="none" stroke="${d}" stroke-width="14" stroke-linecap="round"/><path d="M48 66 44 10l42 24zM152 66l4-56-42 24z" fill="${m}"/><path d="m56 46-3-22 18 11zM144 46l3-22-18 11z" fill="${l}"/>`,
    lis:`<path d="M140 206c50 6 62-44 40-74-6 22-34 26-46 50z" fill="${d}"/><path d="M180 132c12 16 13 36 5 50-6-8-14-8-20-18 8-10 13-18 15-32z" fill="#fff"/><path d="M46 72 36 4l52 30zM154 72l10-68-52 30z" fill="${m}"/><path d="m52 46-5-24 19 11zM148 46l5-24-19 11z" fill="${INK}"/>`,
    aksolotl:[[-1,30],[1,170]].map(([s,x])=>[-26,0,26].map(y=>`<path d="M${100+s*48} ${92+y*.5}Q${x} ${70+y} ${100+s*92} ${84+y*1.3}" fill="none" stroke="${d}" stroke-width="12" stroke-linecap="round"/>`).join('')).join(''),
    'jednorożec':`<path d="M146 60c40 20 34 60 20 96-8-10-18-14-28-14z" fill="${l}"/><path d="M52 58 48 22l28 18zM148 58l4-36-28 18z" fill="${m}"/><path d="M90 40 100-6l12 46z" fill="#ffd23f"/><path d="m93 24 14-8M91 36l18-9" stroke="#d99a00" stroke-width="3"/>`,
    panda:`<circle cx="52" cy="46" r="20" fill="${d}"/><circle cx="148" cy="46" r="20" fill="${d}"/>`,
    klocek:`<path d="M44 36V10h26v26zM130 36V10h26v26z" fill="${d}"/>`,
    robot:`<path d="M100 40V12" stroke="${d}" stroke-width="7"/><circle cx="100" cy="10" r="9" fill="#ffd23f"/><path d="M34 80h14v34H34zM152 80h14v34h-14z" fill="${d}"/>`
  }[p.kind];
  const box = p.kind==='robot';
  const head = p.kind==='klocek' ? `<path d="M40 34h120v104H40z" fill="${m}"/><path d="M40 34h30v20H40zM130 118h30v20h-30zM70 34h20v10H70zM40 104h16v18H40z" fill="${d}" opacity=".45"/><path d="M72 100h56v26H72z" fill="${l}"/><path d="M66 76h24v22H66zM110 76h24v22h-24z" fill="#fff"/>` : box ? `<rect x="44" y="38" width="112" height="100" rx="24" fill="${m}"/><rect x="58" y="62" width="84" height="54" rx="18" fill="#fff"/>` : `<ellipse cx="100" cy="90" rx="58" ry="54" fill="${m}"/>`;
  const muzzle = {
    lis:`<path d="M44 98c12-4 40 0 56 14 16-14 44-18 56-14-6 28-30 46-56 46s-50-18-56-46z" fill="#fff"/>`,
    kot:`<ellipse cx="100" cy="114" rx="26" ry="17" fill="${l}"/><path d="M34 104l28 5M34 122l28-5M166 104l-28 5M166 122l-28-5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    'jednorożec':`<ellipse cx="100" cy="118" rx="34" ry="22" fill="${l}"/><path d="M78 42c4-14 30-16 42 2-10 14-30 16-42-2z" fill="${d}"/>`,
    smok:`<ellipse cx="100" cy="118" rx="36" ry="20" fill="${l}"/><circle cx="90" cy="108" r="3" fill="${d}"/><circle cx="110" cy="108" r="3" fill="${d}"/>`,
    panda:`<ellipse cx="100" cy="92" rx="50" ry="44" fill="#fff"/><ellipse cx="76" cy="90" rx="17" ry="20" fill="${l}" transform="rotate(20 76 90)"/><ellipse cx="124" cy="90" rx="17" ry="20" fill="${l}" transform="rotate(-20 124 90)"/><ellipse cx="100" cy="105" rx="7" ry="5" fill="#17324d"/>`,
    aksolotl:'', klocek:'', robot:''
  }[p.kind];
  const eyes = mood==='wow' ? `<path d="M68 92q10-16 20 0M112 92q10-16 20 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` : `<g class="eyes"><circle cx="78" cy="88" r="10" fill="${INK}"/><circle cx="122" cy="88" r="10" fill="${INK}"/><circle cx="82" cy="84" r="3.6" fill="#fff"/><circle cx="126" cy="84" r="3.6" fill="#fff"/></g>`;
  const mouth = mood==='wow' ? `<path d="M86 110h28c0 22-28 22-28 0z" fill="${INK}"/><path d="M93 121q7-5 14 0-7 8-14 0z" fill="#ff7a88"/>` : `<path d="M88 113q12 12 24 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  const wear = {
    czapka:`<path d="M52 62c0-60 96-60 96 0z" fill="#e8364f"/><rect x="46" y="54" width="108" height="16" rx="8" fill="#fff"/><circle cx="100" cy="16" r="12" fill="#fff"/>`,
    okulary:`<g fill="#17324d"><rect x="56" y="74" width="40" height="28" rx="10"/><rect x="104" y="74" width="40" height="28" rx="10"/><path d="M94 80h12v7H94z"/></g><path d="m64 94 12-14M112 94l12-14" stroke="#7fd4ff" stroke-width="5" stroke-linecap="round"/>`,
    szalik:`<path d="M56 134q44 26 88 0l4 18q-48 26-96 0z" fill="#ffd23f"/><path d="m122 150 20-6 8 44-20 4z" fill="#f2b400"/>`,
    korona:`<path d="M62 52 56 8l24 20L100 0l20 28 24-20-6 44z" fill="#ffd23f"/><circle cx="100" cy="36" r="6" fill="#e8364f"/><circle cx="76" cy="40" r="4" fill="#3d8bff"/><circle cx="124" cy="40" r="4" fill="#3d8bff"/>`,
    muszka:`<path d="m100 148-32-16v34zM100 148l32-16v34z" fill="#e8364f"/><circle cx="100" cy="148" r="8" fill="#b51f38"/>`,
    'kapelusz pirata':`<path d="M36 56C50 0 150 0 164 56 140 40 60 40 36 56z" fill="#17324d"/><circle cx="100" cy="28" r="9" fill="#fff"/><path d="m86 38 28 8M114 38l-28 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    'słuchawki':`<path d="M44 90C36 14 164 14 156 90" fill="none" stroke="#17324d" stroke-width="10"/><rect x="32" y="74" width="22" height="40" rx="10" fill="#ffd23f"/><rect x="146" y="74" width="22" height="40" rx="10" fill="#ffd23f"/>`,
    kwiat:`<g transform="translate(140 48)">${[0,72,144,216,288].map(a=>`<ellipse rx="9" ry="13" cy="-14" transform="rotate(${a})" fill="#fff"/>`).join('')}<circle r="9" fill="#ffd23f"/></g>`,
    peleryna:`<path d="M68 138h64l-6 12H74z" fill="#ffd23f"/>`,
    'kapelusz maga':`<path d="M52 58 112-22l36 80z" fill="#5338c4"/><path d="M34 52q66 24 132 0v14q-66 24-132 0z" fill="#3a2596"/>${star(104,26,9,'#ffd23f')}`,
    medal:`<path d="m80 138 20 36 20-36" fill="none" stroke="#3d8bff" stroke-width="8"/><circle cx="100" cy="180" r="15" fill="#ffd23f"/>${star(100,180,9,'#fff')}`,
    'aureola gwiazd':[[46,34,9],[72,12,11],[100,2,13],[128,12,11],[154,34,9]].map(s=>star(...s,'#ffd23f')).join('')
  }[g]||'';
  const cape = g==='peleryna' ? `<path d="M70 138C40 160 30 200 26 222q74 14 148 0c-4-22-14-62-44-84z" fill="#e8364f"/>` : '';
  return `<svg class="hero" viewBox="-6 -26 212 256" aria-hidden="true"><ellipse cx="100" cy="222" rx="62" ry="8" fill="#0002"/>${cape}${back}
  <path d="M60 150q-22 14-20 34" stroke="${m}" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M140 150q22 14 20 34" stroke="${m}" stroke-width="18" stroke-linecap="round" fill="none"/>
  <rect x="70" y="196" width="24" height="26" rx="11" fill="${d}"/><rect x="106" y="196" width="24" height="26" rx="11" fill="${d}"/>
  <path d="M58 172q0-46 42-46t42 46q0 38-42 38t-42-38z" fill="${m}"/><ellipse cx="100" cy="178" rx="26" ry="25" fill="${l}"/>${head}${muzzle}${eyes}${mouth}${wear}</svg>`;
}
const DECOR = [
  `<path d="M2 0Q-8-34 6-58" stroke="#9a5b2c" stroke-width="7" fill="none"/><path d="M6-58q-30-14-38 8 20-8 38-8zM6-58q28-16 38 8-20-8-38-8zM6-58q-12-24-30-20 14 6 30 20zM6-58q10-24 28-20-14 6-28 20z" fill="#1c9a56"/>`,
  `<path d="M-30 0 0-46 30 0z" fill="#ff6b57"/><path d="M0-46 30 0H10z" fill="#d63f36"/><path d="m-8 0 8-26 8 26z" fill="#17324d"/><path d="M0-46v-14l14 6-14 6z" fill="#ffd23f"/>`,
  `<path d="m-12 0 4-54H8l4 54z" fill="#fff"/><path d="m-11-14 1-14h20l1 14zM-9-40l1-14H8l1 14z" fill="#e8364f"/><rect x="-9" y="-68" width="18" height="14" fill="#ffd23f"/><path d="m-13-68 13-12 13 12z" fill="#17324d"/>`,
  `<path d="m-14 0 5-44H9l5 44z" fill="#ffe6ad"/><path d="m-12-44 12-14 12 14z" fill="#d63f36"/><g fill="#fff" stroke="#17324d" stroke-width="1.5" transform="translate(0 -44)"><path d="M0 0 26-20l6 8zM0 0l20 26-8 6zM0 0l-26 20-6-8zM0 0l-20-26 8-6z"/></g>`,
  `<rect x="-20" y="-24" width="12" height="24" rx="5" fill="#fff"/><path d="M-36-20c0-30 44-30 44 0z" fill="#e8364f"/><circle cx="-22" cy="-30" r="4" fill="#fff"/><circle cx="-8" cy="-26" r="3" fill="#fff"/><rect x="12" y="-14" width="8" height="14" rx="4" fill="#fff"/><path d="M2-12c0-20 28-20 28 0z" fill="#ffa51f"/>`,
  `<path d="M-36 0-12-50h24L36 0z" fill="#7b4b3a"/><path d="M12-50 36 0H8z" fill="#5a3329"/><path d="M-12-50h24l-5 16-6-6-5 12z" fill="#ff6b57"/><path d="M-4-56q-10-12 2-20 14 2 6 20z" fill="#fff" opacity=".85"/>`,
  `<path d="m-24 0-6-26 12-16 10 18V0z" fill="#b79cff"/><path d="m-10 0-2-48 14-18 12 20V0z" fill="#7a5cf0"/><path d="M2-66 14-46V0H4z" fill="#5338c4"/><path d="m12 0 2-24 10-10 8 12-4 22z" fill="#d5c8ff"/>`,
  `<path d="M-34-14h66L22 2h-46z" fill="#9a5b2c"/><path d="M-2-14v-52" stroke="#5a3329" stroke-width="5"/><path d="M2-64q34 12 24 42H2z" fill="#fff"/><path d="M-6-58q-24 10-22 36h22z" fill="#ffd23f"/>`,
  `<path d="M-36 0-18-46-4-26 10-62 36 0z" fill="#dff6ff"/><path d="M10-62 36 0H14z" fill="#9fd8f0"/>`,
  `<path d="M0 0v-52M0-18h-18v-16M0-26h18v-18" stroke="#1c9a56" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cy="-58" r="6" fill="#ff5fa2"/>`,
  `<path d="M-14-8q-6-40 14-62 20 22 14 62z" fill="#fff"/><path d="M-8-52Q-4-64 0-70q4 6 8 18z" fill="#e8364f"/><circle cy="-36" r="6" fill="#3d8bff"/><path d="m-14-22-12 20 14-4zM14-22 26-2 12-6z" fill="#e8364f"/><path d="M-6-6h12L0 6z" fill="#ffa51f"/>`,
  `<path d="M-5 0h10l-2-32h-6z" fill="#7b4b3a"/><circle cx="-14" cy="-40" r="18" fill="#1c9a56"/><circle cx="14" cy="-42" r="18" fill="#178049"/><circle cy="-56" r="18" fill="#2fb86c"/><circle cx="-10" cy="-42" r="4" fill="#e8364f"/><circle cx="12" cy="-52" r="4" fill="#e8364f"/>`,
  `<path d="M-30 0v-30h12v8h8v-8h20v8h8v-8h12V0z" fill="#9aa9bd"/><path d="M-8-22h16v-34H-8z" fill="#b9c6d6"/><path d="m-12-56 12-16 12 16z" fill="#7a5cf0"/><path d="M-6 0v-12q6-8 12 0V0z" fill="#17324d"/>`,
  `<path d="M-26 0q0-14 26-14T26 0z" fill="#9a5b2c"/><path d="M-18-8c0-60 36-60 36 0-8 8-28 8-36 0z" fill="#12a6a0"/><circle cx="-5" cy="-32" r="5" fill="#a9ede0"/><circle cx="7" cy="-20" r="4" fill="#a9ede0"/><circle cx="5" cy="-40" r="3" fill="#a9ede0"/>`
];
const castle = `<path d="M-46 0v-52h12v8h10v-8h12v8h24v-8h12v8h10v-8h12V0z" fill="#ffe6ad"/><path d="M-46-52h12v-22h-12zM34-52h12v-22H34zM-12-44h24v-40h-24z" fill="#ffd27a"/><path d="m-52-74 12-22 12 22zM28-74l12-22 12 22zM-18-84 0-114l18 30z" fill="#e8364f"/><path d="M-10 0v-20q10-14 20 0V0z" fill="#7b4b3a"/><path d="M0-114v-18l20 8-20 8" fill="#ffd23f"/>`;
