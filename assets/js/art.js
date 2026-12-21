// Le décor de l'accueil : cinq escales, trois plans qui glissent à des vitesses différentes.
// Les couleurs sont les tons du logo, ardoise et sable.
window.AK = window.AK || {};
AK.art = (() => {
  const A = '#22313A', B = '#31444F', C = '#465C68', L = '#E8D6B8', O = '#D5BC9A', W = '#F5F7F8', P = '#B9C6CC';
  const win = (x, y, w, h, c = 22, r = 26) => { let s = ''; for (let j = y + 18; j < y + h - 18; j += r) for (let i = x + 12; i < x + w - 14; i += c) if ((i * 7 + j * 3) % 5 > 1) s += `M${i} ${j}h9v11h-9z`; return s; };
  const block = (x, y, w, f = A) => `<path d="M${x} ${y}h${w}v${696 - y}h-${w}z" fill="${f}"/><path d="${win(x, y, w, 690 - y)}" fill="${L}"/>`;
  const palm = (x, y, s, f = '#18232B') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><path d="M-5 0C-2-50 4-84 14-118L21-116C13-80 8-44 8 0z"/><path d="M17-117C-8-146-40-138-54-112-32-126-8-124 17-117zM17-117C-2-160-36-168-58-150-30-152-6-140 17-117zM17-117C14-160 38-182 64-176 42-164 28-144 17-117zM17-117C40-150 74-146 90-122 66-132 42-128 17-117zM17-117C44-124 68-106 70-80 56-100 38-110 17-117zM17-117C-6-112-20-92-18-68-8-90 2-104 17-117z"/></g>`;
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0H5V16H-5z" fill="#18232B"/><path d="M0-100 22-60H12L30-30H17L38 4H-38L-17-30H-30L-12-60H-22z" fill="${B}"/><path d="M0-100 22-60 10-66 3-58-6-66-22-60zM-12-60-30-30-16-37-5-29 6-37 17-30H30L12-60 3-52zM-17-30-38 4-22-4-9 4 4-4 18 4 26-3 38 4 17-30 5-21z" fill="${W}"/><path d="M-12-60 3-52 12-60 10-66 3-58-6-66zM-17-30 5-21 17-30 6-37-5-29-16-37z" fill="${B}"/></g>`;
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#18232B"><path d="M-4 0h8v-50h-8z"/><ellipse cy="-78" rx="30" ry="42"/></g>`;
  const cloud = (x, y, s, f, o) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${f}" opacity="${o}" d="M0 60c-6-26 24-42 46-30C58-4 112-8 124 24c26-16 62 0 58 30 26-4 44 6 46 22H-26C-26 66-14 60 0 60z"/>`;
  const boat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 0h80l-14 18h-52z" fill="${A}"/><path d="M-4-6V-90L-44-6z" fill="${W}"/><path d="M4-6V-74L38-6z" fill="${O}"/></g>`;
  const fan = (cx, top, n, step, base = 664) => { let s = ''; for (let i = 1; i <= n; i++) s += `M${cx} ${top + i * 14}L${cx - i * step} ${base}M${cx} ${top + i * 14}L${cx + i * step} ${base}`; return s; };
  const svg = (cls, w, body) => `<svg class="lay ${cls}" viewBox="0 0 ${w} 900" preserveAspectRatio="xMidYMax slice" style="--w:${w}" aria-hidden="true" focusable="false">${body}</svg>`;

  const far = svg('far', 3600, `${cloud(330, 250, .9, '#fff', .16)}${cloud(760, 380, .7, '#fff', .22)}${cloud(1380, 210, 1.2, '#fff', .18)}${cloud(1900, 390, 1, '#fff', .2)}${cloud(2450, 240, 1, '#fff', .16)}${cloud(3050, 330, .9, '#fff', .12)}
    <path d="M760 700 900 580 980 630 1110 500 1230 620 1320 570 1500 700z" fill="#8798A1" opacity=".75"/><path d="M1110 500 1060 560 1086 552 1112 570 1140 552 1176 566zM900 580 866 609 892 603 916 612 934 601z" fill="${W}" opacity=".8"/>
    <path d="M1620 700C1760 600 1880 640 1980 610 2100 580 2180 660 2330 700z" fill="#A8977A" opacity=".7"/><path d="M2420 700C2520 640 2580 560 2640 548L2680 548C2740 566 2800 650 2900 700z" fill="#6B7F8A" opacity=".8"/>
    <path d="M2950 710V600h60v-50h50v80h60v-120h64v60h60v-90h56v130h70v-50h60v80h170v60z" fill="#4A5E6A" opacity=".8"/>`);

  const waves = []; for (let i = 0; i < 86; i++) waves.push(`M${700 + (i * 397) % 4500} ${716 + (i * 53) % 170}h${40 + (i * 37) % 120}`);
  const afrique = `<path d="M330 712h210M380 734h130M300 762h260M400 790h110" stroke="${L}" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    ${block(402, 470, 84)}${block(500, 536, 120, B)}${block(640, 430, 92)}${block(746, 560, 150, B)}${block(910, 500, 76)}
    <path d="M60 694 146 474 226 694z" fill="${A}"/><path d="M84 640h122M97 606h97M110 572h72M123 538h46" stroke="${L}" stroke-width="6"/>
    <path d="${fan(300, 372, 11, 26)}" stroke="${W}" stroke-width="2.500" fill="none" opacity=".85"/><path d="M291 360h18l34 340h-22L300 480l-21 220h-22z" fill="${W}"/><path d="M0 660h1040v15H0z" fill="${W}"/><path d="M620 675v28M780 675v28M930 675v28" stroke="${W}" stroke-width="12"/>`;
  const mansard = (x, w, h, f) => `<path d="M${x} ${h}h${w}v${696 - h}h-${w}z" fill="${f}"/><path d="M${x - 5} ${h}l16-40h${w - 22}l16 40z" fill="${A}"/><path d="${win(x, h, w, 690 - h, 24, 34)}" fill="${L}"/>`;
  const europe = `${mansard(1190, 120, 560, C)}${mansard(1318, 96, 590, B)}${mansard(1690, 130, 550, C)}${mansard(1828, 110, 584, B)}
    <path d="M1250 500h-2v-40h4v40z" fill="${A}"/><path d="M1956 700V440l24-58 24 58v260z" fill="${A}"/><circle cx="1980" cy="476" r="17" fill="${L}"/><path d="M1980 476v-11M1980 476h8" stroke="${A}" stroke-width="3"/><path d="M1956 512h48M1956 540h48" stroke="${C}" stroke-width="4"/>
    <path d="M1458 700C1512 610 1538 480 1546 330V306h8v24C1562 480 1588 610 1642 700H1604C1594 656 1576 636 1550 636 1524 636 1506 656 1496 700z" fill="${A}"/><path d="M1500 606h100v12h-100zM1524 494h52v10h-52zM1540 386h20v7h-20z" fill="${O}"/><path d="M1512 606 1576 504M1588 606 1524 504M1530 494 1558 393M1570 494 1542 393" stroke="${C}" stroke-width="4"/>
    <path d="M1150 690h900v10h-900z" fill="${A}"/>`;
  const dome = (x, r, f) => `<path d="M${x - r} 694V${694 - r * .7}h${2 * r}V694z" fill="${f}"/><path d="M${x - r} ${694 - r * .7}C${x - r * 1.1} ${694 - r * 1.5} ${x - r * .3} ${694 - r * 1.75} ${x} ${694 - r * 2.2}C${x + r * .3} ${694 - r * 1.75} ${x + r * 1.1} ${694 - r * 1.5} ${x + r} ${694 - r * .7}z" fill="${O}"/><path d="M${x - r * .25} 694v-${r * .35}a${r * .25} ${r * .25} 0 0 1 ${r * .5} 0v${r * .35}z" fill="${L}"/>`;
  const orient = `<path d="M2380 700C2500 650 2620 668 2740 646 2880 622 3000 664 3240 700z" fill="#B9A27D"/>
    <path d="M2776 700V560l12-10V450l12-10V350l9-8V236h4v106l9 8v90l12 10v100l12 10v140z" fill="${A}"/><path d="M2800 470v200M2812 372v290M2824 470v200" stroke="${L}" stroke-width="3" stroke-dasharray="9 8"/>
    <path d="M2930 700C2926 560 2950 440 3030 372 3022 480 3032 600 3050 700z" fill="${W}"/><path d="M3030 372C3022 480 3032 600 3050 700h14C3042 600 3036 480 3040 366z" fill="${A}"/>
    ${block(2690, 560, 60, B)}${block(2868, 590, 52, C)}${dome(2560, 62, B)}<path d="M2470 700V500h18v200zM2634 700V500h18v200z" fill="${B}"/><path d="M2466 500h26l-13-40zM2630 500h26l-13-40z" fill="${O}"/>
    <path d="M2380 702C2560 676 2700 712 2860 690 3000 674 3120 700 3260 702V716H2380z" fill="#CDB68F"/>`;
  const sail = (x, y, w, h) => `<path d="M${x} ${y}C${x + w * .05} ${y - h * .7} ${x + w * .5} ${y - h} ${x + w} ${y - h * 1.1} ${x + w * .8} ${y - h * .6} ${x + w * .8} ${y - h * .3} ${x + w * .86} ${y}z" fill="${W}"/><path d="M${x + w} ${y - h * 1.1}C${x + w * .8} ${y - h * .6} ${x + w * .8} ${y - h * .3} ${x + w * .86} ${y}H${x + w * .98}C${x + w * .9} ${y - h * .4} ${x + w * .92} ${y - h * .7} ${x + w} ${y - h * 1.1}z" fill="${P}"/>`;
  const hang = []; for (let i = 1; i < 12; i++) { const t = i / 12, y = 640 - 4 * 170 * t * (1 - t); hang.push(`M${3640 + 380 * t} ${y}V656`); }
  const oceanie = `<path d="M3640 640Q3830 300 4020 640" fill="none" stroke="${A}" stroke-width="13"/><path d="M3662 652Q3830 372 3998 652" fill="none" stroke="${A}" stroke-width="6"/><path d="${hang.join('')}" stroke="${A}" stroke-width="4"/><path d="M3560 652h540v13h-540z" fill="${A}"/><path d="M3616 590h32v112h-32zM4012 590h32v112h-32z" fill="${C}"/>
    <path d="M4096 672h250l14 30h-280z" fill="${C}"/>${sail(4104, 674, 70, 96)}${sail(4156, 674, 88, 138)}${sail(4226, 674, 74, 104)}${sail(4280, 674, 52, 66)}${boat(3960, 742, .9)}${boat(4440, 722, .7)}${boat(3560, 772, 1.2)}
    <path d="M4480 700C4540 640 4580 560 4620 552L4650 552C4700 580 4740 660 4800 700z" fill="${B}"/>${palm(4520, 700, .7, A)}${palm(4770, 700, .6, A)}`;
  const amerique = `<path d="${fan(4960, 470, 9, 22)}" stroke="${W}" stroke-width="2.500" opacity=".7"/><path d="M4950 460h20v240h-20z" fill="${C}"/><path d="M4760 660h420v12h-420z" fill="${C}"/>
    ${block(5116, 520, 74, B)}${block(5200, 450, 70)}<path d="M5282 700V480h16v-60h16v-52h14v-70h5v70h14v52h16v60h16v220z" fill="${B}"/><path d="${win(5286, 480, 90, 210)}" fill="${L}"/>${block(5390, 540, 66)}
    <path d="M5480 700 5493 430h14l13 270z" fill="${W}"/><path d="M5474 436h52l-10 26h-32z" fill="${O}"/><path d="M5497 430l3-120 3 120z" fill="${W}"/>${block(5536, 500, 64, B)}
    <path d="M5116 520h74v8h-74zM5200 450h70v8h-70zM5390 540h66v8h-66zM5536 500h64v8h-64z" fill="${W}"/><path d="M4700 714C4900 690 5200 696 5600 690V726C5200 742 4900 736 4700 714z" fill="#DCE4E8"/>`;
  const mid = svg('mid', 5600, `<defs><linearGradient id="sea"><stop offset="0" stop-color="#3E535F"/><stop offset=".45" stop-color="#56707E"/><stop offset=".7" stop-color="#3C5361"/><stop offset="1" stop-color="#1C2A33"/></linearGradient></defs>
    <path d="M0 690h5600v210H0z" fill="url(#sea)"/><path d="${waves.join('')}" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round"/><g id="g-afrique">${afrique}</g><g id="g-europe">${europe}</g><g id="g-orient">${orient}</g><g id="g-oceanie">${oceanie}</g><g id="g-amerique">${amerique}</g>`);

  const hill = (a, b, y, f) => `<path d="M${a} 900C${a + (b - a) * .2} ${y + 20} ${a + (b - a) * .35} ${y} ${(a + b) / 2} ${y} ${a + (b - a) * .7} ${y} ${a + (b - a) * .85} ${y + 30} ${b} 900z" fill="${f}"/>`;
  const near = svg('near', 7600, `<path d="M0 900V774C120 730 300 742 520 806 640 842 740 866 900 900z" fill="#18232B"/>${palm(96, 790, 2)}${palm(330, 800, 1.7)}${palm(520, 836, 1.3)}${palm(30, 806, 1.6)}
    ${hill(1500, 2650, 806, '#18232B')}${tree(1760, 836, 1.3)}${tree(1840, 824, 1.7)}${tree(1990, 812, 1.2)}${tree(2260, 812, 1.6)}${tree(2350, 822, 1.1)}${tree(1930, 816, .9)}
    ${hill(3150, 4500, 806, '#C9B088')}${hill(3550, 4800, 840, '#D9C39E')}${palm(3560, 832, 1.3)}${palm(4020, 830, 1.7)}${palm(4120, 838, 1.2)}
    ${hill(5050, 6150, 826, '#E8D6B8')}${palm(5330, 852, 1.8)}${palm(5430, 846, 1.3)}${palm(5780, 846, 1.9)}
    <path d="M6050 900C6280 818 6460 788 6700 800 6960 812 7200 752 7600 766V900z" fill="${W}"/><path d="M6300 900C6600 842 6900 862 7140 820 7360 786 7500 800 7600 806V900z" fill="#fff"/>${pine(6400, 818, 1.2)}${pine(6540, 806, 1.8)}${pine(6760, 824, 1.4)}${pine(6930, 812, 2)}${pine(7080, 826, 1.4)}${pine(7190, 806, 1.7)}${pine(7540, 808, 2.3)}`);

  const jet = `<svg viewBox="0 0 460 170" aria-hidden="true" focusable="false"><defs><linearGradient id="jb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#D3DBDF"/></linearGradient></defs>
    <path d="M52 84 18 14h34l56 62z" fill="#4A5E6A"/><path d="M34 47h39l14 16H42z" fill="${O}"/><path d="M30 92c20-18 70-22 130-22h190c44 0 80 14 96 30-14 14-46 22-92 22H150C90 122 50 112 30 92z" fill="url(#jb)"/>
    <path d="M64 108c24 9 56 14 90 14h200c46 0 78-8 92-22-30 8-70 10-110 10H150c-36 0-64 0-86-2z" fill="${O}"/><path d="M400 82c14 4 26 9 34 14h-40z" fill="${A}"/><path d="M130 88h9v12h-9zM152 88h9v12h-9zM174 88h9v12h-9zM196 88h9v12h-9zM218 88h9v12h-9zM240 88h9v12h-9zM262 88h9v12h-9zM284 88h9v12h-9zM306 88h9v12h-9zM328 88h9v12h-9zM350 88h9v12h-9z" fill="${C}"/>
    <path d="M262 108 150 164h-30l66-56z" fill="#9FAEB6"/><path d="M196 124h52c8 0 8 18 0 18h-52c-8 0-8-18 0-18z" fill="${A}"/><path d="M44 92 4 74h22l50 18z" fill="#9FAEB6"/></svg>`;
  // Escales : ville, coordonnées, cadrage de la vignette
  const stops = [
    { k: 'afrique', city: 'Abidjan', at: [5.26, -3.93], box: '40 330 900 390' }, { k: 'europe', city: 'Paris', at: [49.01, 2.55], box: '1170 290 900 430' },
    { k: 'orient', city: 'Dubaï', at: [25.25, 55.36], box: '2420 230 760 490' }, { k: 'oceanie', city: 'Sydney', at: [-33.95, 151.18], box: '3570 420 800 330' }, { k: 'amerique', city: 'Montréal', at: [45.47, -73.74], box: '4850 300 750 430' }];
  const rad = d => d * Math.PI / 180; let t = 0;
  stops.forEach((s, i) => { if (i) { const [a, b] = stops[i - 1].at.map(rad), [c, d] = s.at.map(rad); t += 12742 * Math.asin(Math.sqrt(Math.sin((c - a) / 2) ** 2 + Math.cos(a) * Math.cos(c) * Math.sin((d - b) / 2) ** 2)); } s.km = Math.round(t); });
  const crop = k => { const s = stops.find(x => x.k === k); return s ? `<svg class="crop" viewBox="${s.box}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><use href="#g-${k}"/></svg>` : ''; };
  return { scene: far + mid + near, jet, stops, crop };
})();
