/**
 * Generates the original placeholder artwork shipped with the project.
 * You do NOT need to run this unless you want to regenerate the placeholders.
 *
 *   npm run assets:placeholders
 *
 * Every image is original vector art rendered to a compressed JPEG with Sharp.
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve('public/images');
await mkdir(OUT, { recursive: true });

const C = {
  ink: '#080808',
  night: '#0B0508',
  wine: '#2D0810',
  burgundy: '#650D1B',
  gold: '#D4AF7A',
  paleGold: '#F1D6AB',
  blush: '#F5C6D0',
  ivory: '#FFF4E8',
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function lcg(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function stars(seed, w, h, count, { maxR = 2.2, area = [0, 0, w, h], tint = C.ivory, slant = null } = {}) {
  const rnd = lcg(seed);
  const [ax, ay, aw, ah] = area;
  let out = '';
  for (let i = 0; i < count; i++) {
    let x = ax + rnd() * aw;
    const y = ay + rnd() * ah;
    if (slant) {
      const t = rnd();
      x = slant[0] + (slant[2] - slant[0]) * t + (slant[1] + (slant[3] - slant[1]) * t - y) * 0.45 + (rnd() - 0.5) * 90;
    }
    const r = 0.35 + Math.pow(rnd(), 3.2) * maxR;
    const o = 0.18 + rnd() * 0.72;
    const fill = rnd() > 0.82 ? C.paleGold : rnd() > 0.9 ? C.blush : tint;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${fill}" opacity="${o.toFixed(2)}"/>`;
  }
  return out;
}

function grainDefs(id) {
  return `
  <filter id="grain-${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="7" stitchTiles="stitch" result="noise"/>
    <feColorMatrix in="noise" type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.9"/></feComponentTransfer>
  </filter>
  <filter id="soft-${id}" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="28"/>
  </filter>
  <filter id="soft-sm-${id}" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="7"/>
  </filter>
  <radialGradient id="vig-${id}" cx="50%" cy="44%" r="78%">
    <stop offset="48%" stop-color="#000000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000000" stop-opacity="0.82"/>
  </radialGradient>`;
}

function finish(id, w, h, body, { grain = 0.22, vignette = 0.85 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${grainDefs(id)}</defs>
  ${body}
  <rect width="${w}" height="${h}" fill="url(#vig-${id})" opacity="${vignette}"/>
  <rect width="${w}" height="${h}" filter="url(#grain-${id})" opacity="${grain}" style="mix-blend-mode:soft-light"/>
</svg>`;
}

function label(w, h, no, title, side = 'left') {
  const x = side === 'left' ? 64 : w - 64;
  const anchor = side === 'left' ? 'start' : 'end';
  return `
  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="${x}" y="${h - 88}" font-size="${Math.round(w * 0.0172)}" letter-spacing="7" opacity="0.58" text-anchor="${anchor}">${title.toUpperCase()}</text>
    <text x="${x}" y="${h - 50}" font-family="Arial, sans-serif" font-size="${Math.round(w * 0.0108)}" letter-spacing="5" opacity="0.42" text-anchor="${anchor}">N° ${no} · A LITTLE UNIVERSE CALLED YOU</text>
  </g>`;
}

function svgBuffer(svg) {
  return Buffer.from(svg);
}

async function writeJpg(name, svg, quality = 82) {
  await sharp(svgBuffer(svg))
    .jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(path.join(OUT, name));
  console.log('  ✓', name);
}

/* ------------------------------------------------------------------ */
/*  01 · Hero portrait — golden hour profile                           */
/* ------------------------------------------------------------------ */

async function heroPortrait() {
  const w = 1200, h = 1500;
  const id = 'h1';
  const body = `
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#17060A"/>
      <stop offset="0.5" stop-color="#2D0810"/>
      <stop offset="1" stop-color="#080808"/>
    </linearGradient>
    <radialGradient id="sunGlow-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.paleGold}" stop-opacity="0.95"/>
      <stop offset="0.42" stop-color="#E9A08C" stop-opacity="0.55"/>
      <stop offset="0.75" stop-color="${C.burgundy}" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sunDisc-${id}" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#FFF1DC"/>
      <stop offset="0.45" stop-color="#F4C7B0"/>
      <stop offset="0.8" stop-color="#D98E7F"/>
      <stop offset="1" stop-color="#B0434F"/>
    </linearGradient>
    <linearGradient id="rim-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFE8C4"/>
      <stop offset="0.45" stop-color="${C.gold}"/>
      <stop offset="1" stop-color="#C6846B" stop-opacity="0.5"/>
    </linearGradient>
    <linearGradient id="sil-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14070A"/>
      <stop offset="0.55" stop-color="#0B0406"/>
      <stop offset="1" stop-color="#050304"/>
    </linearGradient>
    <linearGradient id="floor-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#16060A" stop-opacity="0"/>
      <stop offset="1" stop-color="#060304"/>
    </linearGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
  <ellipse cx="800" cy="610" rx="680" ry="680" fill="url(#sunGlow-${id})"/>
  <circle cx="800" cy="600" r="345" fill="url(#sunDisc-${id})" opacity="0.96"/>
  <circle cx="800" cy="600" r="372" fill="none" stroke="${C.gold}" stroke-opacity="0.35" stroke-width="1.5"/>
  <circle cx="800" cy="600" r="410" fill="none" stroke="${C.gold}" stroke-opacity="0.14" stroke-width="1"/>

  ${stars(11, w, h, 95, { area: [40, 40, 1120, 520], maxR: 2.4 })}

  <!-- soft cloud bands across the sun -->
  <g opacity="0.34">
    <ellipse cx="760" cy="660" rx="360" ry="22" fill="#3A0C14" filter="url(#soft-${id})"/>
    <ellipse cx="890" cy="740" rx="310" ry="18" fill="#51121E" filter="url(#soft-${id})"/>
    <ellipse cx="650" cy="540" rx="240" ry="14" fill="#FBE5CE" filter="url(#soft-${id})"/>
  </g>

  <!-- distant hills -->
  <path d="M0 1170 C 230 1080 430 1130 640 1180 C 880 1235 1040 1140 1200 1120 L1200 1500 L0 1500 Z" fill="#160609" opacity="0.9"/>
  <path d="M0 1270 C 280 1190 520 1240 760 1280 C 960 1310 1080 1260 1200 1240 L1200 1500 L0 1500 Z" fill="#0B0406"/>

  <!-- profile silhouette -->
  <g>
    <path d="M 612 260
             C 728 276 800 362 792 470
             C 790 502 788 522 805 548
             C 824 569 857 588 850 607
             C 844 622 813 626 799 633
             C 804 646 816 652 814 663
             C 812 675 790 678 788 687
             C 798 698 798 714 786 726
             C 772 743 752 758 720 767
             C 704 802 700 842 710 894
             C 728 984 858 1040 980 1160
             C 1032 1216 1052 1356 1062 1500
             L 190 1500
             C 216 1262 326 1120 452 1048
             C 396 950 366 814 382 650
             C 398 470 472 300 612 260 Z"
          fill="url(#sil-${id})"/>
    <!-- rim light -->
    <path d="M 618 267 C 728 284 796 366 790 470 C 788 502 788 522 804 548 C 822 568 854 588 848 606 C 843 620 813 624 798 631"
          fill="none" stroke="url(#rim-${id})" stroke-width="5" stroke-linecap="round" opacity="0.95"/>
    <path d="M 803 644 C 814 652 814 662 810 667 M 789 688 C 796 700 796 714 784 728 C 770 744 750 758 722 766 C 706 802 702 842 712 894"
          fill="none" stroke="url(#rim-${id})" stroke-width="3.5" stroke-linecap="round" opacity="0.75"/>
    <!-- rim glow -->
    <path d="M 618 267 C 728 284 796 366 790 470 C 788 502 788 522 804 548 C 822 568 854 588 848 606 C 843 620 813 624 798 631"
          fill="none" stroke="${C.gold}" stroke-width="16" stroke-linecap="round" opacity="0.3" filter="url(#soft-sm-${id})"/>

    <!-- flowing hair strands -->
    <g fill="none" stroke-linecap="round">
      <path d="M 590 288 C 412 402 336 646 390 864 C 422 992 360 1080 280 1206" stroke="${C.gold}" stroke-width="2.4" opacity="0.42"/>
      <path d="M 556 296 C 372 448 292 722 346 944 C 368 1036 326 1118 244 1268" stroke="${C.paleGold}" stroke-width="2" opacity="0.3"/>
      <path d="M 522 340 C 340 548 272 826 296 1002 C 308 1104 250 1206 208 1322" stroke="${C.blush}" stroke-width="1.8" opacity="0.28"/>
      <path d="M 628 292 C 486 372 408 518 396 676" stroke="${C.gold}" stroke-width="1.6" opacity="0.36"/>
      <path d="M 566 320 C 444 462 384 654 414 800" stroke="${C.gold}" stroke-width="1.4" opacity="0.24"/>
      <path d="M 500 390 C 356 600 330 848 366 990" stroke="${C.gold}" stroke-width="1.3" opacity="0.2"/>
      <path d="M 468 1042 C 360 1130 268 1236 222 1408" stroke="${C.paleGold}" stroke-width="2" opacity="0.26"/>
      <path d="M 606 296 C 520 380 470 470 448 592" stroke="${C.paleGold}" stroke-width="1.2" opacity="0.28"/>
    </g>

    <!-- earring -->
    <circle cx="632" cy="742" r="17" fill="none" stroke="${C.gold}" stroke-width="5" opacity="0.9"/>
    <circle cx="632" cy="766" r="6" fill="${C.paleGold}"/>

    <!-- neckline shimmer -->
    <path d="M 452 1048 C 540 1090 626 1112 700 1116" fill="none" stroke="${C.gold}" stroke-width="1.6" opacity="0.28"/>
    <path d="M 420 1128 C 560 1180 760 1192 942 1152" fill="none" stroke="${C.blush}" stroke-width="1.4" opacity="0.18"/>

    <!-- small floral pin on shoulder -->
    <g transform="translate(936 1208) rotate(18)" opacity="0.82">
      <path d="M0 0 C -34 -62 -6 -94 0 -56 C 8 -96 42 -64 0 0 Z" fill="${C.blush}" opacity="0.7"/>
      <path d="M0 0 C -56 -18 -62 -58 -28 -40 C -64 -68 -24 -92 0 0 Z" fill="${C.burgundy}"/>
      <path d="M80 62 C 56 104 92 128 98 92 C 122 122 146 84 80 62 Z" fill="${C.blush}" opacity="0.5"/>
    </g>
  </g>

  <!-- drifting petals -->
  <g opacity="0.8">
    <path d="M 300 690 C 250 660 252 620 286 632 C 302 590 340 612 300 690 Z" fill="${C.blush}" opacity="0.65"/>
    <path d="M 1034 884 C 1014 838 1048 806 1062 842 C 1102 814 1104 862 1034 884 Z" fill="${C.burgundy}"/>
    <path d="M 862 238 C 836 210 852 176 876 196 C 904 168 930 204 862 238 Z" fill="${C.blush}" opacity="0.5"/>
    <path d="M 214 430 C 188 396 212 364 236 390 C 266 366 278 412 214 430 Z" fill="${C.gold}" opacity="0.45"/>
  </g>

  <!-- editorial type -->
  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">N° 01</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">PORTRAIT · GOLDEN HOUR</text>
  </g>
  ${label(w, h, '01', 'She is the poem', 'left')}
  <rect width="${w}" height="${h}" fill="url(#floor-${id})" opacity="0.3"/>
  `;
  await writeJpg('her-01.jpg', finish(id, w, h, body, { grain: 0.2 }), 84);
}

/* ------------------------------------------------------------------ */
/*  02 · Portrait — muse in a golden arch                              */
/* ------------------------------------------------------------------ */

async function archPortrait() {
  const w = 1200, h = 1500;
  const id = 'h2';
  const body = `
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#080808"/>
      <stop offset="0.55" stop-color="#1B060B"/>
      <stop offset="1" stop-color="#080404"/>
    </linearGradient>
    <radialGradient id="halo-${id}" cx="50%" cy="46%" r="50%">
      <stop offset="0" stop-color="${C.burgundy}" stop-opacity="0.75"/>
      <stop offset="0.65" stop-color="${C.wine}" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="arch-${id}" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#FBE4C8"/>
      <stop offset="0.3" stop-color="${C.paleGold}"/>
      <stop offset="0.6" stop-color="#D9957E"/>
      <stop offset="0.86" stop-color="#7C1A29"/>
      <stop offset="1" stop-color="#2D0810"/>
    </linearGradient>
    <linearGradient id="archFloor-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2D0810" stop-opacity="0"/>
      <stop offset="1" stop-color="#0A0406"/>
    </linearGradient>
    <linearGradient id="sil-${id}" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#1B080C"/>
      <stop offset="0.5" stop-color="#0A0406"/>
      <stop offset="1" stop-color="#050203"/>
    </linearGradient>
    <linearGradient id="rim-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF0D8"/>
      <stop offset="0.5" stop-color="${C.gold}"/>
      <stop offset="1" stop-color="${C.burgundy}"/>
    </linearGradient>
    <clipPath id="archClip-${id}">
      <path d="M 272 1400 L 272 610 C 272 360 430 182 600 182 C 770 182 928 360 928 610 L 928 1400 Z"/>
    </clipPath>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
  <ellipse cx="600" cy="700" rx="640" ry="720" fill="url(#halo-${id})"/>
  ${stars(21, w, h, 70, { area: [50, 40, 1100, 980], maxR: 2.1 })}

  <!-- arch glow -->
  <path d="M 272 1400 L 272 610 C 272 360 430 182 600 182 C 770 182 928 360 928 610 L 928 1400 Z"
        fill="${C.gold}" opacity="0.38" filter="url(#soft-${id})"/>

  <g clip-path="url(#archClip-${id})">
    <rect x="240" y="150" width="720" height="1280" fill="url(#arch-${id})"/>
    <!-- sun rays / soft light -->
    <g opacity="0.28">
      <polygon points="600,160 360,1400 480,1400" fill="#FFF4E8"/>
      <polygon points="600,160 700,1400 840,1400" fill="#FFF4E8"/>
    </g>
    <ellipse cx="600" cy="560" rx="300" ry="300" fill="#FFE9D2" opacity="0.28" filter="url(#soft-${id})"/>
    <!-- horizon inside arch -->
    <rect x="240" y="1040" width="720" height="400" fill="#2D0810" opacity="0.55"/>
    <ellipse cx="600" cy="1080" rx="390" ry="95" fill="#0D0406" opacity="0.7" filter="url(#soft-${id})"/>

    <!-- silhouette : shoulders / neck -->
    <path d="M 512 918 C 530 986 526 1046 470 1094 C 380 1158 272 1208 196 1400 L 1004 1400 C 928 1208 820 1158 730 1094 C 674 1046 670 986 688 918 Z"
          fill="url(#sil-${id})"/>
    <!-- silhouette : flowing hair + head -->
    <path d="M 600 300
             C 760 300 814 422 812 592
             C 810 722 868 850 854 1030
             C 842 1174 792 1290 748 1400
             L 452 1400
             C 408 1286 356 1168 346 1022
             C 334 842 390 722 388 592
             C 386 422 440 300 600 300 Z"
          fill="url(#sil-${id})"/>
    <!-- rim lights -->
    <g fill="none" stroke="url(#rim-${id})" stroke-linecap="round">
      <path d="M 552 307 C 436 330 390 446 390 592 C 392 724 338 848 350 1018" stroke-width="5" opacity="0.82"/>
      <path d="M 652 307 C 764 332 812 446 810 592 C 808 724 858 850 848 1024" stroke-width="4" opacity="0.65"/>
      <path d="M 480 1094 C 392 1152 310 1224 268 1332" stroke-width="3" opacity="0.45"/>
      <path d="M 722 1096 C 810 1154 892 1226 934 1334" stroke-width="3" opacity="0.45"/>
    </g>
    <!-- hair flow lines -->
    <g fill="none" stroke="${C.gold}" stroke-linecap="round">
      <path d="M 518 326 C 442 470 436 716 452 900 C 464 1040 436 1220 418 1380" stroke-width="2" opacity="0.35"/>
      <path d="M 474 390 C 404 570 424 760 410 930 C 398 1082 370 1220 348 1360" stroke-width="1.6" opacity="0.26"/>
      <path d="M 560 318 C 500 500 504 740 510 960 C 514 1140 490 1270 476 1388" stroke-width="1.4" opacity="0.24"/>
      <path d="M 690 326 C 768 480 756 726 762 916 C 770 1080 802 1230 822 1372" stroke-width="2" opacity="0.32"/>
      <path d="M 736 392 C 800 574 784 772 800 956 C 812 1116 850 1250 874 1368" stroke-width="1.5" opacity="0.24"/>
      <path d="M 642 314 C 692 484 676 724 684 926 C 690 1100 704 1256 716 1388" stroke-width="1.25" opacity="0.2"/>
    </g>
    <!-- blush sash light -->
    <path d="M 250 1230 C 450 1180 760 1180 960 1230" fill="none" stroke="${C.blush}" stroke-width="2" opacity="0.32"/>
  </g>

  <!-- arch border -->
  <path d="M 272 1400 L 272 610 C 272 360 430 182 600 182 C 770 182 928 360 928 610 L 928 1400"
        fill="none" stroke="${C.gold}" stroke-width="2.2" opacity="0.75"/>
  <path d="M 242 1400 L 242 610 C 242 342 408 152 600 152 C 792 152 958 342 958 610 L 958 1400"
        fill="none" stroke="${C.gold}" stroke-width="1" opacity="0.3"/>

  <!-- foreground floor -->
  <rect x="0" y="1330" width="${w}" height="170" fill="url(#archFloor-${id})"/>

  <!-- petals -->
  <g>
    <path d="M 198 690 C 142 664 152 612 190 630 C 208 582 254 620 198 690 Z" fill="${C.blush}" opacity="0.62"/>
    <path d="M 1008 940 C 976 892 1016 854 1042 892 C 1088 860 1104 920 1008 940 Z" fill="${C.burgundy}"/>
    <path d="M 1010 370 C 988 338 1012 308 1034 336 C 1068 318 1072 366 1010 370 Z" fill="${C.gold}" opacity="0.6"/>
    <path d="M 176 1080 C 150 1044 178 1012 204 1040 C 238 1016 246 1068 176 1080 Z" fill="${C.blush}" opacity="0.45"/>
  </g>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">N° 02</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">PORTRAIT · THE MUSE</text>
  </g>
  ${label(w, h, '02', 'The art of being you', 'right')}
  `;
  await writeJpg('her-02.jpg', finish(id, w, h, body, { grain: 0.2 }), 84);
}

/* ------------------------------------------------------------------ */
/*  03 · Quiet magic — moonlit water & rose                           */
/* ------------------------------------------------------------------ */

async function quietMagic() {
  const w = 1400, h = 1050;
  const id = 'h3';
  const body = `
  <defs>
    <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#070407"/>
      <stop offset="0.48" stop-color="#260911"/>
      <stop offset="0.72" stop-color="#5A1220"/>
      <stop offset="1" stop-color="#160508"/>
    </linearGradient>
    <radialGradient id="moonGlow-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFE8CC" stop-opacity="0.9"/>
      <stop offset="0.35" stop-color="#E5A991" stop-opacity="0.55"/>
      <stop offset="0.7" stop-color="#92303E" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="moon-${id}" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#FFF5E7"/>
      <stop offset="0.45" stop-color="#F4CFB6"/>
      <stop offset="1" stop-color="#D99584"/>
    </linearGradient>
    <linearGradient id="water-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3A0C16"/>
      <stop offset="1" stop-color="#070305"/>
    </linearGradient>
    <linearGradient id="petalA-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7CDD1"/>
      <stop offset="0.45" stop-color="#A63246"/>
      <stop offset="1" stop-color="#4A0D19"/>
    </linearGradient>
    <linearGradient id="petalB-${id}" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7A1628"/>
      <stop offset="0.6" stop-color="#400A14"/>
      <stop offset="1" stop-color="#160407"/>
    </linearGradient>
    <linearGradient id="stem-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8A7A54"/>
      <stop offset="1" stop-color="#1E1A10"/>
    </linearGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#sky-${id})"/>
  ${stars(31, w, h, 150, { area: [0, 0, w, 540], maxR: 2.3 })}
  <ellipse cx="522" cy="440" rx="470" ry="440" fill="url(#moonGlow-${id})"/>
  <circle cx="522" cy="432" r="205" fill="url(#moon-${id})"/>
  <circle cx="522" cy="432" r="234" fill="none" stroke="${C.gold}" stroke-width="1.4" opacity="0.32"/>
  <!-- subtle moon texture -->
  <g opacity="0.13" fill="#6A2A32">
    <ellipse cx="470" cy="380" rx="46" ry="30"/>
    <ellipse cx="580" cy="470" rx="62" ry="34"/>
    <ellipse cx="498" cy="498" rx="28" ry="18"/>
  </g>

  <!-- thin cloud ribbons -->
  <g filter="url(#soft-${id})" opacity="0.6">
    <ellipse cx="480" cy="486" rx="340" ry="16" fill="#5A1320"/>
    <ellipse cx="640" cy="530" rx="300" ry="14" fill="#8B2838"/>
    <ellipse cx="430" cy="376" rx="190" ry="9" fill="#FFE7D2" opacity="0.55"/>
  </g>

  <!-- horizon & water -->
  <rect x="0" y="700" width="${w}" height="350" fill="url(#water-${id})"/>
  <path d="M 0 700 C 250 668 480 684 720 694 C 960 704 1220 676 1400 692 L 1400 724 L 0 724 Z" fill="#12050A"/>
  <!-- moon reflection -->
  <g fill="none" stroke-linecap="round" filter="url(#soft-sm-${id})">
    <path d="M 380 742 L 668 742" stroke="#F6D7BC" stroke-width="8" opacity="0.5"/>
    <path d="M 420 770 L 640 770" stroke="#F2C4A7" stroke-width="6" opacity="0.4"/>
    <path d="M 448 802 L 610 802" stroke="#E7A893" stroke-width="6" opacity="0.34"/>
    <path d="M 470 840 L 596 840" stroke="#D08D7D" stroke-width="5" opacity="0.26"/>
    <path d="M 494 886 L 570 886" stroke="#B96F6B" stroke-width="4" opacity="0.2"/>
  </g>
  <g stroke="${C.gold}" opacity="0.16" stroke-width="1">
    <path d="M 80 760 C 300 752 540 770 780 760 C 1000 752 1200 766 1360 756"/>
    <path d="M 160 812 C 390 802 620 824 900 812 C 1080 804 1230 814 1340 810"/>
    <path d="M 60 880 C 320 870 590 888 860 878 C 1080 870 1260 880 1370 876"/>
  </g>

  <!-- distant shore silhouette -->
  <path d="M 0 712 C 80 690 170 678 270 684 C 350 688 420 702 510 706 L 510 716 L 0 720 Z" fill="#070306"/>

  <!-- foreground rose -->
  <g transform="translate(1070 870)">
    <!-- stem -->
    <path d="M 22 200 C -6 90 36 10 12 -118" fill="none" stroke="url(#stem-${id})" stroke-width="9" stroke-linecap="round"/>
    <!-- leaves -->
    <path d="M 10 -10 C -92 -36 -142 -110 -166 -146 C -84 -128 -16 -74 10 -10 Z" fill="#1F1A10"/>
    <path d="M 18 76 C 104 44 162 -16 194 -70 C 112 -46 50 6 18 76 Z" fill="#2B2416"/>
    <path d="M 10 -10 C -50 -60 -104 -92 -166 -146" fill="none" stroke="${C.gold}" stroke-width="1.4" opacity="0.35"/>
    <path d="M 18 76 C 78 36 136 -18 194 -70" fill="none" stroke="${C.gold}" stroke-width="1.4" opacity="0.3"/>
    <!-- outer petals -->
    <g transform="translate(10 -118)">
      <path d="M 0 22 C -128 -12 -124 -126 -32 -128 C -104 -80 -74 -6 0 22 Z" fill="url(#petalB-${id})"/>
      <path d="M 0 22 C 124 -8 142 -120 46 -134 C 106 -82 80 -6 0 22 Z" fill="url(#petalB-${id})"/>
      <path d="M -4 12 C -104 52 -166 -28 -110 -96 C -118 -38 -58 12 -4 12 Z" fill="url(#petalA-${id})" opacity="0.85"/>
      <path d="M 4 12 C 104 52 170 -20 118 -98 C 126 -36 62 12 4 12 Z" fill="url(#petalA-${id})" opacity="0.85"/>
      <path d="M 0 14 C 76 74 130 18 92 -50 C 92 0 46 34 0 14 Z" fill="url(#petalA-${id})" opacity="0.92"/>
      <path d="M 0 14 C -78 76 -136 14 -96 -54 C -96 -2 -48 34 0 14 Z" fill="url(#petalA-${id})" opacity="0.92"/>
      <path d="M -22 -54 C -64 -104 -26 -152 8 -124 C 40 -154 72 -102 28 -54 C 14 -36 -10 -36 -22 -54 Z" fill="url(#petalA-${id})"/>
      <path d="M -10 -56 C -38 -90 -4 -112 10 -94 C 30 -114 46 -84 18 -56 C 6 -44 -2 -44 -10 -56 Z" fill="#7D1A2B"/>
      <path d="M 0 -48 C -14 -68 2 -82 10 -70 C 22 -82 28 -64 10 -48 Z" fill="#3B0A13"/>
      <!-- gold rim highlights -->
      <path d="M -32 -128 C -104 -80 -74 -6 0 22" fill="none" stroke="${C.gold}" stroke-width="1.7" opacity="0.6"/>
      <path d="M 46 -134 C 106 -82 80 -6 0 22" fill="none" stroke="${C.gold}" stroke-width="1.7" opacity="0.45"/>
      <path d="M -22 -54 C -64 -104 -26 -152 8 -124" fill="none" stroke="${C.paleGold}" stroke-width="1.6" opacity="0.55"/>
    </g>
  </g>

  <!-- falling petals -->
  <g opacity="0.8">
    <path d="M 806 318 C 782 286 808 256 832 278 C 862 254 876 300 806 318 Z" fill="${C.blush}" opacity="0.65"/>
    <path d="M 300 700 C 274 668 300 640 326 662 C 358 636 370 684 300 700 Z" fill="${C.blush}" opacity="0.45"/>
    <path d="M 950 585 C 924 556 946 528 970 550 C 1002 528 1012 572 950 585 Z" fill="${C.gold}" opacity="0.45"/>
  </g>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">N° 03</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">STILL LIFE · QUIET MAGIC</text>
  </g>
  ${label(w, h, '03', 'A softer kind of wonder', 'left')}
  `;
  await writeJpg('her-03.jpg', finish(id, w, h, body, { grain: 0.2 }), 83);
}

/* ------------------------------------------------------------------ */
/*  04 · Rose in the dark                                              */
/* ------------------------------------------------------------------ */

async function darkRose() {
  const w = 1200, h = 1500;
  const id = 'h4';
  const petals = [
    { r: 0, s: 1.12, fill: 'url(#pB-' + id + ')' },
    { r: 36, s: 1.04, fill: 'url(#pB-' + id + ')' },
    { r: 72, s: 1.1, fill: 'url(#pB-' + id + ')' },
    { r: 108, s: 1.0, fill: 'url(#pB-' + id + ')' },
    { r: 144, s: 1.12, fill: 'url(#pB-' + id + ')' },
    { r: 180, s: 1.02, fill: 'url(#pB-' + id + ')' },
    { r: 216, s: 1.1, fill: 'url(#pB-' + id + ')' },
    { r: 252, s: 1.02, fill: 'url(#pB-' + id + ')' },
    { r: 288, s: 1.12, fill: 'url(#pB-' + id + ')' },
    { r: 324, s: 1.02, fill: 'url(#pB-' + id + ')' },
  ]
    .map(
      (p) => `<g transform="rotate(${p.r}) scale(${p.s})">
        <path d="M 0 30 C -150 -10 -212 -226 -96 -390 C -62 -440 -26 -470 0 -500 C 26 -470 62 -440 96 -390 C 212 -226 150 -10 0 30 Z" fill="${p.fill}" stroke="${C.gold}" stroke-width="2" stroke-opacity="0.34"/>
        <path d="M 0 -12 C -82 -92 -114 -246 -58 -390" fill="none" stroke="${C.gold}" stroke-width="1.6" opacity="0.3"/>
        <path d="M 0 -12 C 82 -92 114 -246 58 -390" fill="none" stroke="${C.paleGold}" stroke-width="1.3" opacity="0.22"/>
      </g>`
    )
    .join('\n');

  const inner = [
    { r: 20, s: 0.82 },
    { r: 78, s: 0.84 },
    { r: 140, s: 0.8 },
    { r: 204, s: 0.85 },
    { r: 268, s: 0.8 },
    { r: 328, s: 0.84 },
  ]
    .map(
      (p) => `<g transform="rotate(${p.r}) scale(${p.s})">
        <path d="M 0 24 C -112 -10 -152 -194 -62 -322 C -36 -360 -14 -392 0 -418 C 14 -392 36 -360 62 -322 C 152 -194 112 -10 0 24 Z" fill="url(#pA-${id})" stroke="${C.gold}" stroke-width="2.2" stroke-opacity="0.5"/>
        <path d="M 0 0 C -48 -82 -62 -190 -22 -292" fill="none" stroke="${C.paleGold}" stroke-width="1.7" opacity="0.4"/>
      </g>`
    )
    .join('\n');

  const body = `
  <defs>
    <radialGradient id="bg-${id}" cx="50%" cy="44%" r="62%">
      <stop offset="0" stop-color="#4C0F1B"/>
      <stop offset="0.42" stop-color="#22070D"/>
      <stop offset="1" stop-color="#060304"/>
    </radialGradient>
    <linearGradient id="pB-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#B94255"/>
      <stop offset="0.38" stop-color="#6F1526"/>
      <stop offset="0.78" stop-color="#380913"/>
      <stop offset="1" stop-color="#190408"/>
    </linearGradient>
    <linearGradient id="pA-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F8CED3"/>
      <stop offset="0.3" stop-color="#D26A7A"/>
      <stop offset="0.68" stop-color="#7A1728"/>
      <stop offset="1" stop-color="#350810"/>
    </linearGradient>
    <radialGradient id="core-${id}" cx="50%" cy="45%" r="55%">
      <stop offset="0" stop-color="#E8A191"/>
      <stop offset="0.4" stop-color="#7B1728"/>
      <stop offset="1" stop-color="#1E050A"/>
    </radialGradient>
    <radialGradient id="roseGlow-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#D4AF7A" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#D4AF7A" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
  <ellipse cx="600" cy="720" rx="620" ry="640" fill="url(#roseGlow-${id})"/>
  ${stars(41, w, h, 80, { area: [40, 40, 1120, 800], maxR: 2.2 })}

  <!-- stem -->
  <path d="M 600 1280 C 594 1370 612 1430 600 1520" fill="none" stroke="#3F3B24" stroke-width="16" stroke-linecap="round"/>
  <path d="M 600 1240 C 598 1340 610 1430 600 1520" fill="none" stroke="${C.gold}" stroke-width="2" opacity="0.35"/>
  <!-- leaves -->
  <path d="M 602 1320 C 730 1276 850 1302 954 1392 C 824 1424 690 1408 602 1320 Z" fill="#211B12" stroke="${C.gold}" stroke-width="1.6" stroke-opacity="0.4"/>
  <path d="M 604 1386 C 480 1362 372 1398 272 1480 C 400 1494 524 1458 604 1386 Z" fill="#19150E" stroke="${C.gold}" stroke-width="1.4" stroke-opacity="0.32"/>
  <path d="M 602 1320 C 730 1322 850 1350 954 1392" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.25"/>
  <path d="M 604 1386 C 480 1406 372 1436 272 1480" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.22"/>

  <!-- rose bloom -->
  <g transform="translate(600 800)">
    <ellipse cx="0" cy="40" rx="520" ry="520" fill="#5D1120" opacity="0.42" filter="url(#soft-${id})"/>
    <g opacity="0.72">${petals}</g>
    <g>${inner}</g>
    <!-- inner spiral -->
    <path d="M -20 -38 C -112 -102 -96 -232 -8 -276 C 86 -252 130 -142 86 -58 C 48 6 -46 8 -92 -64 C -132 -136 -92 -224 -28 -234 C 36 -234 70 -164 46 -108 C 26 -66 -26 -62 -52 -102 C -74 -142 -48 -184 -12 -186 C 18 -184 34 -150 22 -124 C 14 -104 -10 -100 -24 -116"
          fill="none" stroke="${C.paleGold}" stroke-width="3.2" stroke-linecap="round" opacity="0.66"/>
    <ellipse cx="0" cy="-140" rx="64" ry="76" fill="url(#core-${id})" opacity="0.9"/>
    <path d="M -34 -170 C -20 -212 26 -214 38 -172 C 48 -134 16 -102 -14 -116 C -36 -128 -42 -150 -34 -170 Z" fill="#3C0812"/>
    <path d="M -20 -160 C -10 -186 18 -184 22 -160 C 26 -136 4 -122 -10 -132 C -20 -140 -24 -148 -20 -160 Z" fill="#A53143"/>
  </g>

  <!-- dew / light drops -->
  <g fill="${C.ivory}">
    <circle cx="410" cy="640" r="5" opacity="0.75"/>
    <circle cx="790" cy="520" r="4" opacity="0.65"/>
    <circle cx="850" cy="920" r="6" opacity="0.6"/>
    <circle cx="322" cy="960" r="4" opacity="0.55"/>
    <circle cx="566" cy="318" r="4" opacity="0.7"/>
  </g>

  <!-- floating petal -->
  <path d="M 962 270 C 936 230 968 194 998 222 C 1036 190 1048 248 962 270 Z" fill="${C.blush}" opacity="0.55"/>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">N° 04</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">STILL LIFE · SOFTNESS</text>
  </g>
  ${label(w, h, '04', 'Softness, in full bloom', 'left')}
  `;
  await writeJpg('her-04.jpg', finish(id, w, h, body, { grain: 0.2 }), 83);
}

/* ------------------------------------------------------------------ */
/*  05 · Golden hour — figure in a field                               */
/* ------------------------------------------------------------------ */

async function goldenHour() {
  const w = 1600, h = 1000;
  const id = 'h5';
  const grass = (() => {
    const rnd = lcg(501);
    let out = '';
    for (let i = 0; i < 150; i++) {
      const x = rnd() * w;
      const baseY = 880 + rnd() * 140;
      const len = 40 + rnd() * 120;
      const bend = (rnd() - 0.5) * 70;
      out += `<path d="M ${x.toFixed(0)} ${baseY.toFixed(0)} Q ${(x + bend * 0.3).toFixed(0)} ${(baseY - len * 0.6).toFixed(0)} ${(x + bend).toFixed(0)} ${(baseY - len).toFixed(0)}" stroke="${rnd() > 0.72 ? '#3B2115' : '#120707'}" stroke-width="${(1.4 + rnd() * 2.4).toFixed(1)}" fill="none" opacity="${(0.35 + rnd() * 0.55).toFixed(2)}" stroke-linecap="round"/>`;
    }
    return out;
  })();

  const body = `
  <defs>
    <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0A0508"/>
      <stop offset="0.38" stop-color="#2A0912"/>
      <stop offset="0.68" stop-color="#7B1E2D"/>
      <stop offset="0.88" stop-color="#C86A5B"/>
      <stop offset="1" stop-color="#1B070B"/>
    </linearGradient>
    <radialGradient id="sunGlow-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFF0D5" stop-opacity="0.95"/>
      <stop offset="0.36" stop-color="#F3B58C" stop-opacity="0.62"/>
      <stop offset="0.72" stop-color="#A53945" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sun-${id}" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#FFF6E7"/>
      <stop offset="0.42" stop-color="#F9D2AC"/>
      <stop offset="0.78" stop-color="#DE8B76"/>
      <stop offset="1" stop-color="#A93C4B"/>
    </linearGradient>
    <linearGradient id="duneA-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3D0C17"/>
      <stop offset="1" stop-color="#110509"/>
    </linearGradient>
    <linearGradient id="duneB-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1B070C"/>
      <stop offset="1" stop-color="#060304"/>
    </linearGradient>
    <linearGradient id="dress-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#18070B"/>
      <stop offset="0.5" stop-color="#0C0406"/>
      <stop offset="1" stop-color="#CD8C7C"/>
    </linearGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#sky-${id})"/>
  ${stars(51, w, h, 130, { area: [0, 0, w, 430], maxR: 2.3 })}
  <ellipse cx="1000" cy="620" rx="720" ry="570" fill="url(#sunGlow-${id})"/>
  <circle cx="1000" cy="610" r="288" fill="url(#sun-${id})"/>
  <circle cx="1000" cy="610" r="318" fill="none" stroke="${C.gold}" stroke-width="1.6" opacity="0.32"/>

  <!-- cloud bands -->
  <g filter="url(#soft-${id})">
    <ellipse cx="1000" cy="660" rx="480" ry="20" fill="#57121F" opacity="0.55"/>
    <ellipse cx="900" cy="728" rx="420" ry="18" fill="#7F2333" opacity="0.5"/>
    <ellipse cx="1110" cy="560" rx="300" ry="12" fill="#FFF0DD" opacity="0.35"/>
  </g>

  <!-- birds -->
  <g fill="none" stroke="#18070B" stroke-width="4" stroke-linecap="round">
    <path d="M 420 310 q 24 -24 48 0 q 24 -24 48 0"/>
    <path d="M 540 260 q 16 -16 32 0 q 16 -16 32 0"/>
    <path d="M 352 390 q 13 -13 26 0 q 13 -13 26 0"/>
  </g>

  <!-- far dunes -->
  <path d="M 0 760 C 260 690 500 730 760 770 C 1040 812 1280 750 1600 700 L 1600 1000 L 0 1000 Z" fill="url(#duneA-${id})"/>
  <path d="M 0 840 C 300 780 560 840 860 856 C 1140 872 1380 820 1600 792 L 1600 1000 L 0 1000 Z" fill="url(#duneB-${id})"/>

  <!-- light path on dunes -->
  <path d="M 890 814 C 960 802 1080 802 1150 816 C 1080 882 980 912 900 922 Z" fill="#F2B295" opacity="0.16" filter="url(#soft-sm-${id})"/>

  <!-- woman silhouette -->
  <g>
    <!-- flowing fabric ribbon -->
    <path d="M 898 548 C 760 506 618 542 424 618 C 610 626 764 668 902 648 Z" fill="#17060A" opacity="0.94"/>
    <path d="M 880 560 C 742 530 608 566 448 612 C 616 604 750 640 892 634 Z" fill="${C.blush}" opacity="0.21"/>
    <path d="M 434 616 C 600 592 760 612 900 636" fill="none" stroke="${C.gold}" stroke-width="2.2" opacity="0.5"/>
    <!-- hair flowing left -->
    <path d="M 978 322 C 916 322 866 364 842 424 C 808 440 776 474 756 508 C 806 492 838 468 858 448 C 880 420 908 406 936 408 Z" fill="#130508"/>
    <!-- head -->
    <ellipse cx="995" cy="342" rx="33" ry="40" fill="#0D0406"/>
    <path d="M 966 332 C 970 304 998 294 1022 308" fill="none" stroke="${C.gold}" stroke-width="3.2" opacity="0.8" stroke-linecap="round"/>
    <!-- neck -->
    <path d="M 982 374 L 984 412 L 1014 414 L 1008 376 Z" fill="#0B0406"/>
    <!-- torso + dress -->
    <path d="M 984 404 C 962 414 948 444 944 480 C 938 520 922 556 898 584
             C 928 592 962 612 986 652 C 1002 678 1018 708 1038 730
             C 1146 730 1238 696 1290 638
             C 1216 610 1158 564 1122 506
             C 1100 470 1086 438 1058 420
             C 1042 408 1022 404 1008 404 Z" fill="url(#dress-${id})"/>
    <!-- arm -->
    <path d="M 1052 428 C 1080 456 1098 484 1112 520 C 1124 546 1140 566 1162 584" fill="none" stroke="#0D0406" stroke-width="18" stroke-linecap="round"/>
    <!-- gold rim light along dress -->
    <path d="M 1058 420 C 1086 438 1100 470 1122 506 C 1158 564 1216 610 1290 638" fill="none" stroke="${C.gold}" stroke-width="3" opacity="0.72" stroke-linecap="round"/>
    <path d="M 1038 730 C 1098 728 1152 716 1196 694" fill="none" stroke="${C.blush}" stroke-width="2.2" opacity="0.45" stroke-linecap="round"/>
    <path d="M 986 652 C 962 612 928 592 898 584" fill="none" stroke="${C.gold}" stroke-width="2.2" opacity="0.5" stroke-linecap="round"/>
    <path d="M 1080 610 C 1130 648 1190 668 1240 670" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.25"/>
  </g>

  <!-- grass foreground -->
  <g>${grass}</g>
  <!-- ground fade -->
  <rect x="0" y="900" width="${w}" height="100" fill="#070304" opacity="0.45"/>

  <!-- floating petals -->
  <g opacity="0.7">
    <path d="M 292 260 C 268 226 296 194 322 220 C 354 194 364 244 292 260 Z" fill="${C.blush}" opacity="0.6"/>
    <path d="M 1372 300 C 1350 270 1378 240 1402 264 C 1432 242 1440 288 1372 300 Z" fill="${C.gold}" opacity="0.6"/>
    <path d="M 1210 410 C 1192 384 1216 360 1236 380 C 1260 360 1268 400 1210 410 Z" fill="${C.blush}" opacity="0.45"/>
  </g>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">N° 05</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">GOLDEN HOUR · FREE SPIRIT</text>
  </g>
  ${label(w, h, '05', 'Golden, always', 'left')}
  `;
  await writeJpg('her-05.jpg', finish(id, w, h, body, { grain: 0.2 }), 84);
}

/* ------------------------------------------------------------------ */
/*  06 · Moonlight — silhouette under a crescent moon                  */
/* ------------------------------------------------------------------ */

async function moonlight() {
  const w = 1200, h = 1500;
  const id = 'h6';
  const body = `
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0" stop-color="#05040A"/>
      <stop offset="0.5" stop-color="#120811"/>
      <stop offset="1" stop-color="#240912"/>
    </linearGradient>
    <radialGradient id="moonGlow-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFF0D8" stop-opacity="0.7"/>
      <stop offset="0.4" stop-color="${C.blush}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="moon-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF8EE"/>
      <stop offset="0.55" stop-color="#F5D5C2"/>
      <stop offset="1" stop-color="#C58F89"/>
    </linearGradient>
    <linearGradient id="hill-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2A0A12"/>
      <stop offset="1" stop-color="#070305"/>
    </linearGradient>
    <linearGradient id="rim-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.paleGold}"/>
      <stop offset="0.6" stop-color="${C.blush}" stop-opacity="0.6"/>
      <stop offset="1" stop-color="${C.blush}" stop-opacity="0"/>
    </linearGradient>
    <mask id="crescent-${id}">
      <rect width="${w}" height="${h}" fill="black"/>
      <circle cx="838" cy="390" r="176" fill="white"/>
      <circle cx="902" cy="348" r="166" fill="black"/>
    </mask>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
  <ellipse cx="820" cy="400" rx="500" ry="500" fill="url(#moonGlow-${id})"/>
  ${stars(61, w, h, 210, { area: [0, 0, w, 1050], maxR: 2.6 })}

  <!-- milk way wash -->
  <g opacity="0.35" filter="url(#soft-${id})">
    <ellipse cx="420" cy="360" rx="440" ry="90" fill="#6B3046" transform="rotate(-24 420 360)"/>
    <ellipse cx="380" cy="420" rx="350" ry="55" fill="${C.blush}" opacity="0.5" transform="rotate(-24 380 420)"/>
  </g>

  <!-- crescent moon -->
  <circle cx="838" cy="390" r="196" fill="${C.gold}" opacity="0.26" filter="url(#soft-sm-${id})"/>
  <rect width="${w}" height="${h}" fill="url(#moon-${id})" mask="url(#crescent-${id})"/>
  <circle cx="838" cy="390" r="204" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.25"/>

  <!-- constellation -->
  <g fill="none" stroke="${C.gold}" stroke-width="1.3" opacity="0.45">
    <path d="M 150 250 L 240 190 L 340 222 L 410 150 L 500 196"/>
  </g>
  <g fill="${C.ivory}">
    <circle cx="150" cy="250" r="3.5"/><circle cx="240" cy="190" r="3"/><circle cx="340" cy="222" r="4"/><circle cx="410" cy="150" r="3"/><circle cx="500" cy="196" r="3.4"/>
  </g>

  <!-- distant hills -->
  <path d="M 0 1100 C 200 1030 390 1086 600 1082 C 830 1076 1020 1000 1200 1050 L 1200 1500 L 0 1500 Z" fill="#12050A"/>
  <path d="M 0 1210 C 240 1120 480 1190 760 1192 C 980 1194 1100 1130 1200 1128 L 1200 1500 L 0 1500 Z" fill="url(#hill-${id})"/>

  <!-- back-view silhouette -->
  <g>
    <!-- shoulders / back -->
    <path d="M 510 890 C 520 980 512 1038 428 1092 C 322 1160 256 1252 222 1400 L 1004 1400 C 976 1272 910 1166 806 1102 C 716 1046 698 980 704 890 Z" fill="#0B0408"/>
    <!-- hair mass -->
    <path d="M 606 660
             C 752 660 792 774 780 902
             C 770 1012 818 1120 792 1244
             C 774 1332 734 1382 706 1410
             L 494 1410
             C 462 1368 426 1312 414 1230
             C 398 1120 434 1014 432 902
             C 420 774 460 660 606 660 Z" fill="#0B0408"/>
    <!-- rim light right & left -->
    <g fill="none" stroke="url(#rim-${id})" stroke-linecap="round">
      <path d="M 654 668 C 752 690 790 792 778 902 C 768 1012 814 1120 790 1240" stroke-width="5" opacity="0.86"/>
      <path d="M 558 668 C 464 692 426 792 434 902 C 436 1016 400 1120 418 1224" stroke-width="3.2" opacity="0.5"/>
      <path d="M 806 1102 C 878 1160 946 1250 974 1354" stroke-width="3" opacity="0.42"/>
      <path d="M 428 1092 C 344 1148 280 1230 244 1334" stroke-width="2.6" opacity="0.3"/>
    </g>
    <!-- hair highlights -->
    <g fill="none" stroke="${C.gold}" stroke-linecap="round">
      <path d="M 628 696 C 700 806 684 960 704 1090 C 720 1194 706 1300 684 1380" stroke-width="2.2" opacity="0.38"/>
      <path d="M 588 700 C 534 812 560 960 552 1096 C 546 1204 568 1308 590 1376" stroke-width="1.6" opacity="0.26"/>
      <path d="M 662 708 C 742 822 720 976 742 1120 C 758 1220 752 1302 736 1362" stroke-width="1.5" opacity="0.28"/>
      <path d="M 540 724 C 490 830 506 968 490 1082 C 478 1170 486 1280 512 1350" stroke-width="1.4" opacity="0.22"/>
    </g>
    <!-- lilac/star pin in hair -->
    <g transform="translate(462 860)">
      <path d="M 0 0 C -26 -38 -6 -60 0 -34 C 8 -60 30 -36 0 0 Z" fill="${C.blush}" opacity="0.8"/>
      <circle cx="0" cy="-4" r="7" fill="${C.paleGold}"/>
    </g>
  </g>

  <!-- foreground grasses -->
  <g stroke="#060204" stroke-width="3" fill="none" opacity="0.85">
    <path d="M 80 1500 C 100 1370 90 1290 60 1210"/>
    <path d="M 132 1500 C 140 1380 170 1300 208 1244"/>
    <path d="M 1090 1500 C 1080 1380 1100 1300 1142 1230"/>
    <path d="M 1018 1500 C 1014 1400 990 1330 964 1296"/>
  </g>

  <!-- petals -->
  <g opacity="0.78">
    <path d="M 250 770 C 224 738 252 706 280 730 C 312 706 322 756 250 770 Z" fill="${C.blush}" opacity="0.62"/>
    <path d="M 1010 820 C 986 790 1012 760 1038 782 C 1068 760 1078 806 1010 820 Z" fill="${C.gold}" opacity="0.56"/>
    <path d="M 860 1080 C 840 1054 864 1030 886 1050 C 912 1030 918 1072 860 1080 Z" fill="${C.blush}" opacity="0.48"/>
  </g>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">N° 06</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">NIGHT · MOONLIGHT</text>
  </g>
  ${label(w, h, '06', 'Even the moon leans in', 'left')}
  `;
  await writeJpg('her-06.jpg', finish(id, w, h, body, { grain: 0.2 }), 83);
}

/* ------------------------------------------------------------------ */
/*  US 01 · Two orbits                                                 */
/* ------------------------------------------------------------------ */

async function twoOrbits() {
  const w = 1600, h = 1000;
  const id = 'u1';
  const body = `
  <defs>
    <radialGradient id="bg-${id}" cx="50%" cy="48%" r="72%">
      <stop offset="0" stop-color="#4A0E1B"/>
      <stop offset="0.38" stop-color="#22070E"/>
      <stop offset="0.76" stop-color="#0B0509"/>
      <stop offset="1" stop-color="#050306"/>
    </radialGradient>
    <radialGradient id="neb1-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#C74F63" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#C74F63" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neb2-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.gold}" stop-opacity="0.46"/>
      <stop offset="1" stop-color="${C.gold}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="core-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFF6E8" stop-opacity="0.98"/>
      <stop offset="0.16" stop-color="${C.blush}" stop-opacity="0.85"/>
      <stop offset="0.4" stop-color="${C.gold}" stop-opacity="0.4"/>
      <stop offset="1" stop-color="${C.gold}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ringGold-${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.gold}" stop-opacity="0.15"/>
      <stop offset="0.5" stop-color="#FFE9C8"/>
      <stop offset="1" stop-color="${C.gold}" stop-opacity="0.15"/>
    </linearGradient>
    <linearGradient id="ringBlush-${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.blush}" stop-opacity="0.1"/>
      <stop offset="0.5" stop-color="#FFE3E7"/>
      <stop offset="1" stop-color="${C.blush}" stop-opacity="0.1"/>
    </linearGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
  <ellipse cx="500" cy="400" rx="480" ry="340" fill="url(#neb1-${id})" transform="rotate(-18 500 400)"/>
  <ellipse cx="1120" cy="600" rx="500" ry="330" fill="url(#neb2-${id})" transform="rotate(14 1120 600)"/>
  ${stars(71, w, h, 300, { maxR: 2.4 })}

  <!-- orbit glow -->
  <ellipse cx="800" cy="500" rx="590" ry="220" fill="none" stroke="${C.gold}" stroke-width="28" opacity="0.22" transform="rotate(-22 800 500)" filter="url(#soft-${id})"/>
  <ellipse cx="800" cy="500" rx="500" ry="210" fill="none" stroke="${C.blush}" stroke-width="24" opacity="0.2" transform="rotate(28 800 500)" filter="url(#soft-${id})"/>

  <!-- orbit rings -->
  <g transform="rotate(-22 800 500)">
    <ellipse cx="800" cy="500" rx="590" ry="200" fill="none" stroke="url(#ringGold-${id})" stroke-width="4"/>
    <ellipse cx="800" cy="500" rx="612" ry="214" fill="none" stroke="${C.gold}" stroke-width="1" opacity="0.28"/>
    <circle cx="1390" cy="500" r="15" fill="#FFEBD2"/>
    <circle cx="1390" cy="500" r="34" fill="${C.gold}" opacity="0.5" filter="url(#soft-sm-${id})"/>
    <circle cx="210" cy="500" r="9" fill="${C.blush}"/>
    <circle cx="210" cy="500" r="22" fill="${C.blush}" opacity="0.45" filter="url(#soft-sm-${id})"/>
  </g>
  <g transform="rotate(28 800 500)">
    <ellipse cx="800" cy="500" rx="512" ry="206" fill="none" stroke="url(#ringBlush-${id})" stroke-width="3.4"/>
    <ellipse cx="800" cy="500" rx="532" ry="218" fill="none" stroke="${C.blush}" stroke-width="1" opacity="0.25"/>
    <circle cx="1312" cy="500" r="12" fill="#FFEDF0"/>
    <circle cx="1312" cy="500" r="28" fill="${C.blush}" opacity="0.5" filter="url(#soft-sm-${id})"/>
    <circle cx="288" cy="500" r="7" fill="${C.paleGold}"/>
  </g>

  <!-- central singularity -->
  <circle cx="800" cy="500" r="190" fill="url(#core-${id})"/>
  <circle cx="800" cy="500" r="42" fill="#FFF7EC"/>
  <circle cx="800" cy="500" r="66" fill="none" stroke="${C.gold}" stroke-width="1.6" opacity="0.7"/>
  <ellipse cx="800" cy="500" rx="142" ry="52" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.42" transform="rotate(-22 800 500)"/>

  <!-- arc sparkles -->
  <g fill="${C.ivory}">
    <circle cx="1060" cy="316" r="4"/><circle cx="1190" cy="270" r="3"/><circle cx="500" cy="672" r="4"/><circle cx="360" cy="700" r="3"/>
  </g>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">US · 01</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">TWO ORBITS · ONE GRAVITY</text>
  </g>
  ${label(w, h, 'US 01', 'Some orbits feel like home', 'left')}
  `;
  await writeJpg('us-01.jpg', finish(id, w, h, body, { grain: 0.22, vignette: 0.95 }), 84);
}

/* ------------------------------------------------------------------ */
/*  US 02 · Twin crescents                                             */
/* ------------------------------------------------------------------ */

async function twinCrescents() {
  const w = 1200, h = 1200;
  const id = 'u2';
  const body = `
  <defs>
    <radialGradient id="bg-${id}" cx="50%" cy="48%" r="65%">
      <stop offset="0" stop-color="#3B0A15"/>
      <stop offset="0.45" stop-color="#19060C"/>
      <stop offset="1" stop-color="#070406"/>
    </radialGradient>
    <linearGradient id="moonGold-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF7EA"/>
      <stop offset="0.5" stop-color="${C.gold}"/>
      <stop offset="1" stop-color="#9A5F3E"/>
    </linearGradient>
    <linearGradient id="moonBlush-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFF0F1"/>
      <stop offset="0.45" stop-color="${C.blush}"/>
      <stop offset="0.8" stop-color="#BD6177"/>
      <stop offset="1" stop-color="#6A1728"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.blush}" stop-opacity="0.32"/>
      <stop offset="0.5" stop-color="${C.gold}" stop-opacity="0.14"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <mask id="mGold-${id}">
      <rect width="${w}" height="${h}" fill="black"/>
      <circle cx="470" cy="600" r="250" fill="white"/>
      <circle cx="546" cy="560" r="224" fill="black"/>
    </mask>
    <mask id="mBlush-${id}">
      <rect width="${w}" height="${h}" fill="black"/>
      <circle cx="730" cy="600" r="250" fill="white"/>
      <circle cx="654" cy="560" r="224" fill="black"/>
    </mask>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
  <ellipse cx="600" cy="600" rx="590" ry="590" fill="url(#glow-${id})"/>
  ${stars(81, w, h, 190, { maxR: 2.4 })}

  <circle cx="600" cy="600" r="420" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.3"/>
  <circle cx="600" cy="600" r="452" fill="none" stroke="${C.gold}" stroke-width="0.8" opacity="0.18" stroke-dasharray="2 12"/>

  <!-- twin crescent moons facing each other -->
  <circle cx="470" cy="600" r="276" fill="${C.gold}" opacity="0.32" filter="url(#soft-${id})"/>
  <circle cx="730" cy="600" r="276" fill="${C.blush}" opacity="0.3" filter="url(#soft-${id})"/>
  <rect width="${w}" height="${h}" fill="url(#moonGold-${id})" mask="url(#mGold-${id})"/>
  <rect width="${w}" height="${h}" fill="url(#moonBlush-${id})" mask="url(#mBlush-${id})"/>

  <!-- heart constellation between them -->
  <g fill="none" stroke="${C.ivory}" stroke-width="1.8" opacity="0.8">
    <path d="M 600 702 C 560 668 528 640 528 602 C 528 574 550 558 574 560 C 588 562 596 572 600 582 C 604 572 612 562 626 560 C 650 558 672 574 672 602 C 672 640 640 668 600 702 Z" fill="${C.ivory}" fill-opacity="0.12"/>
  </g>
  <g fill="${C.paleGold}">
    <circle cx="600" cy="702" r="4.5"/><circle cx="528" cy="602" r="4"/><circle cx="574" cy="560" r="3.4"/><circle cx="600" cy="582" r="3"/><circle cx="626" cy="560" r="3.4"/><circle cx="672" cy="602" r="4"/>
  </g>

  <!-- shooting star -->
  <g opacity="0.85">
    <path d="M 900 250 L 710 330" stroke="url(#moonGold-${id})" stroke-width="3" stroke-linecap="round"/>
    <path d="M 920 242 L 800 290" stroke="${C.gold}" stroke-width="1.4" opacity="0.4" stroke-linecap="round"/>
    <circle cx="900" cy="250" r="5" fill="#FFF6EA"/>
  </g>

  <!-- petals -->
  <g opacity="0.74">
    <path d="M 232 360 C 206 326 236 296 262 320 C 294 296 304 346 232 360 Z" fill="${C.blush}" opacity="0.6"/>
    <path d="M 984 884 C 960 852 988 822 1014 846 C 1046 822 1056 872 984 884 Z" fill="${C.gold}" opacity="0.55"/>
    <path d="M 952 350 C 932 324 956 300 976 320 C 1002 302 1010 342 952 350 Z" fill="${C.blush}" opacity="0.5"/>
  </g>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">US · 02</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">TWO HALVES · ONE WHOLE</text>
  </g>
  ${label(w, h, 'US 02', 'You complete the sky', 'left')}
  `;
  await writeJpg('us-02.jpg', finish(id, w, h, body, { grain: 0.22, vignette: 0.9 }), 84);
}

/* ------------------------------------------------------------------ */
/*  US 03 · Our little universe                                        */
/* ------------------------------------------------------------------ */

async function ourLittleUniverse() {
  const w = 1600, h = 1000;
  const id = 'u3';
  const townLights = (() => {
    const rnd = lcg(903);
    let out = '';
    for (let i = 0; i < 26; i++) {
      const x = 520 + rnd() * 560;
      const y = 792 + rnd() * 14;
      out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.8 + rnd() * 2.6).toFixed(1)}" fill="#F3C68C" opacity="${(0.35 + rnd() * 0.55).toFixed(2)}"/>`;
    }
    return out;
  })();

  const body = `
  <defs>
    <linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#06040B"/>
      <stop offset="0.45" stop-color="#160812"/>
      <stop offset="0.74" stop-color="#3E0F1B"/>
      <stop offset="0.9" stop-color="#82303A"/>
      <stop offset="1" stop-color="#2A0A12"/>
    </linearGradient>
    <radialGradient id="horizon-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#F2B88F" stop-opacity="0.5"/>
      <stop offset="0.45" stop-color="#B14B51" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="moon-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFF7EA"/>
      <stop offset="0.6" stop-color="#F5D8C4"/>
      <stop offset="1" stop-color="#D19E93"/>
    </radialGradient>
    <linearGradient id="milky-${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.blush}" stop-opacity="0"/>
      <stop offset="0.35" stop-color="${C.blush}" stop-opacity="0.3"/>
      <stop offset="0.55" stop-color="${C.gold}" stop-opacity="0.38"/>
      <stop offset="0.8" stop-color="#9B4A75" stop-opacity="0.24"/>
      <stop offset="1" stop-color="#9B4A75" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hill-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#190610"/>
      <stop offset="1" stop-color="#050305"/>
    </linearGradient>
    <linearGradient id="rim-${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.gold}" stop-opacity="0.1"/>
      <stop offset="0.6" stop-color="${C.paleGold}" stop-opacity="0.85"/>
      <stop offset="1" stop-color="${C.blush}" stop-opacity="0.2"/>
    </linearGradient>
    <radialGradient id="treeGlow-${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${C.gold}" stop-opacity="0.32"/>
      <stop offset="1" stop-color="${C.gold}" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="url(#sky-${id})"/>
  <!-- milky way -->
  <g transform="rotate(-24 800 380)">
    <ellipse cx="800" cy="360" rx="880" ry="112" fill="url(#milky-${id})" filter="url(#soft-${id})"/>
    <ellipse cx="780" cy="356" rx="640" ry="44" fill="url(#milky-${id})" opacity="0.7"/>
  </g>
  ${stars(91, w, h, 420, { area: [0, 0, w, 720], maxR: 2.8 })}
  ${stars(92, w, h, 160, { slant: [140, 640, 1460, 120], maxR: 2.2 })}

  <ellipse cx="800" cy="760" rx="760" ry="210" fill="url(#horizon-${id})"/>

  <!-- crescent moon -->
  <circle cx="1260" cy="212" r="150" fill="${C.paleGold}" opacity="0.2" filter="url(#soft-${id})"/>
  <circle cx="1260" cy="212" r="86" fill="url(#moon-${id})"/>
  <circle cx="1230" cy="196" r="82" fill="#0E0711"/>
  <circle cx="1260" cy="212" r="106" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity="0.25"/>

  <!-- shooting star -->
  <path d="M 432 206 L 256 292" stroke="${C.ivory}" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
  <path d="M 452 200 L 330 252" stroke="${C.gold}" stroke-width="1.2" stroke-linecap="round" opacity="0.45"/>
  <circle cx="432" cy="206" r="4.6" fill="#FFF8EE"/>

  <!-- distant mountains -->
  <path d="M 0 770 C 140 720 260 726 390 752 C 520 778 610 752 740 760 C 900 770 1020 738 1160 742 C 1320 746 1460 720 1600 738 L 1600 1000 L 0 1000 Z" fill="#220811" opacity="0.92"/>
  <!-- tiny town lights in valley -->
  <g>${townLights}</g>
  <path d="M 500 808 C 620 794 760 794 880 806 C 960 814 1020 816 1100 810 L 1100 832 L 500 832 Z" fill="#0A0408"/>

  <!-- ground / hill -->
  <path d="M 0 790 C 280 780 520 820 800 840 C 1090 862 1340 806 1600 786 L 1600 1000 L 0 1000 Z" fill="#0A0408"/>
  <path d="M 0 840 C 310 812 600 884 880 892 C 1140 900 1390 846 1600 842 L 1600 1000 L 0 1000 Z" fill="url(#hill-${id})"/>

  <!-- tree silhouette on the left -->
  <g fill="#080306">
    <path d="M 236 892 C 224 790 220 700 228 606 L 246 606 C 240 704 244 796 258 892 Z"/>
    <path d="M 238 690 C 180 662 142 618 122 566 C 174 584 214 618 238 652 Z"/>
    <path d="M 240 650 C 288 600 328 560 356 516 C 352 582 316 634 248 676 Z"/>
    <circle cx="178" cy="560" r="76"/>
    <circle cx="256" cy="520" r="96"/>
    <circle cx="330" cy="560" r="70"/>
    <circle cx="236" cy="470" r="70"/>
    <circle cx="138" cy="598" r="42"/>
  </g>
  <circle cx="262" cy="560" r="170" fill="url(#treeGlow-${id})"/>
  <g fill="none" stroke="${C.gold}" opacity="0.25" stroke-width="1.4">
    <path d="M 196 592 C 230 564 262 542 300 522"/>
    <path d="M 232 618 C 242 570 246 522 242 484"/>
  </g>

  <!-- couple silhouette on the hill -->
  <g>
    <!-- soft rim glow behind -->
    <ellipse cx="910" cy="740" rx="180" ry="90" fill="${C.gold}" opacity="0.22" filter="url(#soft-${id})"/>
    <!-- him : body -->
    <path d="M 842 872 C 838 818 846 770 868 742 C 890 760 906 806 916 872 Z" fill="#080305"/>
    <!-- him : head -->
    <circle cx="882" cy="716" r="30" fill="#080305"/>
    <!-- his arm around her -->
    <path d="M 862 766 C 900 768 942 784 978 806" fill="none" stroke="#080305" stroke-width="22" stroke-linecap="round"/>
    <!-- her : hair / head leaning on his shoulder -->
    <circle cx="932" cy="736" r="27" fill="#080305"/>
    <path d="M 934 708 C 958 704 978 724 978 758 C 978 806 988 850 1010 884 C 972 896 942 888 914 872 C 928 826 924 772 914 736 Z" fill="#080305"/>
    <!-- her : body / dress -->
    <path d="M 930 758 C 960 772 978 804 984 836 C 992 862 1012 886 1040 906 C 998 924 942 918 900 892 C 914 870 928 848 924 808 Z" fill="#080305"/>
    <!-- rim lights -->
    <path d="M 806 880 C 786 920 760 940 730 956" fill="none" stroke="url(#rim-${id})" stroke-width="0" />
    <path d="M 968 918 C 1006 930 1044 918 1064 902" fill="none" stroke="url(#rim-${id})" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 944 730 C 964 728 978 744 978 764 C 978 806 990 850 1010 884" fill="none" stroke="url(#rim-${id})" stroke-width="3" opacity="0.8" stroke-linecap="round"/>
    <path d="M 906 758 C 900 792 894 832 878 870" fill="none" stroke="url(#rim-${id})" stroke-width="2.2" opacity="0.45" stroke-linecap="round"/>
    <path d="M 860 716 C 870 694 894 688 908 704" fill="none" stroke="url(#rim-${id})" stroke-width="2.2" opacity="0.5" stroke-linecap="round"/>
  </g>

  <!-- grass silhouettes -->
  <g stroke="#050204" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9">
    <path d="M 700 1000 C 710 944 700 910 680 880"/><path d="M 760 1000 C 770 952 796 914 826 884"/>
    <path d="M 1100 1000 C 1090 946 1108 912 1136 884"/><path d="M 1160 1000 C 1168 960 1192 930 1222 906"/>
    <path d="M 420 1000 C 430 966 424 942 406 920"/><path d="M 480 1000 C 488 962 504 940 526 918"/>
    <path d="M 1350 1000 C 1360 958 1384 932 1414 912"/><path d="M 140 1000 C 154 958 150 924 130 898"/>
  </g>

  <!-- fireflies -->
  <g fill="${C.paleGold}">
    <circle cx="720" cy="850" r="3" opacity="0.75"/><circle cx="1060" cy="860" r="2.4" opacity="0.6"/>
    <circle cx="1150" cy="786" r="3" opacity="0.7"/><circle cx="640" cy="910" r="2.2" opacity="0.5"/>
    <circle cx="1220" cy="912" r="2.6" opacity="0.6"/><circle cx="800" cy="768" r="2" opacity="0.5"/>
  </g>
  <g fill="${C.paleGold}" opacity="0.3" filter="url(#soft-sm-${id})">
    <circle cx="720" cy="850" r="9"/><circle cx="1060" cy="860" r="8"/><circle cx="1150" cy="786" r="9"/><circle cx="1220" cy="912" r="8"/>
  </g>

  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}">
    <text x="68" y="102" font-size="34" letter-spacing="12" opacity="0.72">US · 03</text>
    <text x="68" y="136" font-family="Arial, sans-serif" font-size="13" letter-spacing="7" opacity="0.45">OUR LITTLE UNIVERSE</text>
  </g>
  <g font-family="Georgia, 'Times New Roman', serif" fill="${C.ivory}" text-anchor="end">
    <text x="${w - 68}" y="${h - 88}" font-size="27" letter-spacing="7" opacity="0.6">JUST US, UNDER THE SAME SKY</text>
    <text x="${w - 68}" y="${h - 52}" font-family="Arial, sans-serif" font-size="16" letter-spacing="5" opacity="0.42">N° US 03 · A LITTLE UNIVERSE CALLED YOU</text>
  </g>
  `;
  await writeJpg('us-03.jpg', finish(id, w, h, body, { grain: 0.2, vignette: 0.78 }), 84);
}

/* ------------------------------------------------------------------ */
/*  Album covers                                                       */
/* ------------------------------------------------------------------ */

async function covers() {
  const size = 900;

  // Slow Orbit
  await writeJpg(
    'cover-slow-orbit.jpg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <radialGradient id="bg" cx="50%" cy="46%" r="70%">
          <stop offset="0" stop-color="#460D19"/><stop offset="0.5" stop-color="#1D0710"/><stop offset="1" stop-color="#070406"/>
        </radialGradient>
        <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFF2DC"/><stop offset="0.45" stop-color="#D4AF7A"/><stop offset="1" stop-color="#7B3E28"/>
        </linearGradient>
        ${grainDefs('c1')}
      </defs>
      <rect width="${size}" height="${size}" fill="url(#bg)"/>
      ${stars(101, size, size, 90, { maxR: 2.2 })}
      <g transform="rotate(-24 450 420)">
        <ellipse cx="450" cy="420" rx="316" ry="112" fill="none" stroke="#D4AF7A" stroke-width="2" opacity="0.5"/>
        <ellipse cx="450" cy="420" rx="272" ry="92" fill="none" stroke="#F5C6D0" stroke-width="1.4" opacity="0.4"/>
      </g>
      <circle cx="450" cy="420" r="168" fill="#D4AF7A" opacity="0.22" filter="url(#soft-c1)"/>
      <circle cx="450" cy="420" r="112" fill="url(#ring)"/>
      <circle cx="482" cy="392" r="104" fill="#120711"/>
      <circle cx="450" cy="420" r="146" fill="none" stroke="#D4AF7A" stroke-width="1.4" opacity="0.45"/>
      <g font-family="Georgia, 'Times New Roman', serif" fill="#FFF4E8" text-anchor="middle">
        <text x="450" y="676" font-size="46" letter-spacing="14">SLOW ORBIT</text>
        <text x="450" y="718" font-family="Arial, sans-serif" font-size="17" letter-spacing="8" opacity="0.55">ORIGINAL INSTRUMENTAL · FOR YOU</text>
      </g>
      <rect width="${size}" height="${size}" filter="url(#grain-c1)" opacity="0.2" style="mix-blend-mode:soft-light"/>
    </svg>`,
    86
  );

  // Velvet Moon
  await writeJpg(
    'cover-velvet-moon.jpg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <radialGradient id="bg" cx="62%" cy="36%" r="72%">
          <stop offset="0" stop-color="#7C1A2B"/><stop offset="0.48" stop-color="#3B0A15"/><stop offset="1" stop-color="#0A0407"/>
        </radialGradient>
        <linearGradient id="moon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFF6E7"/><stop offset="0.5" stop-color="#E8C69A"/><stop offset="1" stop-color="#A86A4A"/>
        </linearGradient>
        <mask id="cr">
          <rect width="${size}" height="${size}" fill="black"/>
          <circle cx="560" cy="330" r="176" fill="white"/>
          <circle cx="622" cy="286" r="164" fill="black"/>
        </mask>
        ${grainDefs('c2')}
      </defs>
      <rect width="${size}" height="${size}" fill="url(#bg)"/>
      ${stars(102, size, size, 100, { maxR: 2.2, area: [0, 0, size, 560] })}
      <!-- velvet folds -->
      <g opacity="0.22">
        <path d="M 0 610 C 230 520 430 600 640 520 C 760 474 840 470 900 460 L 900 900 L 0 900 Z" fill="#B64459" filter="url(#soft-c2)"/>
        <path d="M 0 700 C 200 630 480 720 900 610 L 900 900 L 0 900 Z" fill="#1B050B" filter="url(#soft-c2)"/>
      </g>
      <circle cx="560" cy="330" r="212" fill="#D4AF7A" opacity="0.26" filter="url(#soft-c2)"/>
      <rect width="${size}" height="${size}" fill="url(#moon)" mask="url(#cr)"/>
      <circle cx="560" cy="330" r="200" fill="none" stroke="#D4AF7A" stroke-width="1.3" opacity="0.3"/>
      <path d="M 110 490 C 170 560 200 640 210 730" fill="none" stroke="#D4AF7A" stroke-width="2" opacity="0.4"/>
      <path d="M 660 520 C 612 574 528 610 430 618" fill="none" stroke="#F5C6D0" stroke-width="1.6" opacity="0.35"/>
      <g font-family="Georgia, 'Times New Roman', serif" fill="#FFF4E8" text-anchor="middle">
        <text x="450" y="708" font-size="48" letter-spacing="12">VELVET MOON</text>
        <text x="450" y="752" font-family="Arial, sans-serif" font-size="17" letter-spacing="8" opacity="0.55">ORIGINAL INSTRUMENTAL · FOR YOU</text>
      </g>
      <rect width="${size}" height="${size}" filter="url(#grain-c2)" opacity="0.2" style="mix-blend-mode:soft-light"/>
    </svg>`,
    86
  );

  // Paper Hearts
  await writeJpg(
    'cover-paper-hearts.jpg',
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFF4E8"/><stop offset="0.55" stop-color="#F4D7CC"/><stop offset="1" stop-color="#D9A6A5"/>
        </linearGradient>
        <linearGradient id="heart" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#8A1D2E"/><stop offset="0.55" stop-color="#650D1B"/><stop offset="1" stop-color="#35070F"/>
        </linearGradient>
        <filter id="paper" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#2D0810" flood-opacity="0.28"/>
        </filter>
        ${grainDefs('c3')}
      </defs>
      <rect width="${size}" height="${size}" fill="url(#bg)"/>
      <circle cx="704" cy="212" r="146" fill="#F5C6D0" opacity="0.75"/>
      <circle cx="742" cy="184" r="108" fill="none" stroke="#D4AF7A" stroke-width="2" opacity="0.8"/>
      <!-- torn paper / washi tape -->
      <g transform="rotate(-8 450 380)">
        <rect x="208" y="138" width="500" height="492" fill="#FFF9F1" filter="url(#paper)"/>
        <rect x="330" y="102" width="248" height="56" fill="#D4AF7A" opacity="0.68"/>
        <g transform="translate(458 398)">
          <path d="M 0 142 C -124 52 -170 -22 -170 -76 C -170 -144 -110 -178 -62 -168 C -32 -162 -10 -142 0 -118 C 10 -142 32 -162 62 -168 C 110 -178 170 -144 170 -76 C 170 -22 124 52 0 142 Z" fill="url(#heart)"/>
          <path d="M -126 -86 C -120 -128 -80 -148 -46 -136" fill="none" stroke="#F5C6D0" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
        </g>
      </g>
      <g fill="#D4AF7A">
        <path d="M 190 650 l 8 22 22 8 -22 8 -8 22 -8 -22 -22 -8 22 -8 Z"/>
        <path d="M 760 570 l 6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6 Z"/>
      </g>
      <g font-family="Georgia, 'Times New Roman', serif" fill="#2D0810" text-anchor="middle">
        <text x="450" y="776" font-size="46" letter-spacing="11">PAPER HEARTS</text>
        <text x="450" y="818" font-family="Arial, sans-serif" font-size="16" letter-spacing="8" opacity="0.62">ORIGINAL INSTRUMENTAL · FOR YOU</text>
      </g>
      <rect width="${size}" height="${size}" filter="url(#grain-c3)" opacity="0.24" style="mix-blend-mode:soft-light"/>
    </svg>`,
    86
  );
}

/* ------------------------------------------------------------------ */
/*  Run                                                                */
/* ------------------------------------------------------------------ */

console.log('Rendering original placeholder art…');
await heroPortrait();
await archPortrait();
await quietMagic();
await darkRose();
await goldenHour();
await moonlight();
await twoOrbits();
await twinCrescents();
await ourLittleUniverse();
await covers();

// Open Graph crop from the hero artwork
await sharp(path.join(OUT, 'her-01.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'top' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(OUT, 'og-image.jpg'));
console.log('  ✓ og-image.jpg');
console.log('Done. Placeholder artwork lives in /public/images.');
