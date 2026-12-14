import * as THREE from 'three';
import { assetUrl } from '../../config/assets';
import { BRAND, formatPrice } from '../../config/brand';
import { DISHES } from '../../data/dishes';
import { COCKTAILS } from '../../data/cocktails';
import type { MenuCategory } from '../../types/restaurant';

export interface BookSheetSpec {
  id: string;
  tabLabel: string;
  spreadDishIds: string[];
  isCover?: boolean;
  frontType: 'cover' | 'menu-chapter' | 'cocktails-chapter' | 'thank-you';
  backType: 'welcome' | 'photo-feature' | 'tasting-menu' | 'back-cover';
  chapterNum?: string;
  chapterTitle?: string;
  chapterCode?: string;
  chapterSubtitle?: string;
  category?: MenuCategory | 'cocktails';
  photoUrl?: string;
  photoTitle?: string;
  photoEyebrow?: string;
  photoQuote?: string;
}

export const BOOK_SHEETS: BookSheetSpec[] = [
  {
    id: 'sheet-0',
    tabLabel: 'Cover',
    isCover: true,
    spreadDishIds: ['truffle-xlb', 'red-oil-wontons', 'jade-lobster-hargow'],
    frontType: 'cover',
    backType: 'welcome',
    photoUrl: assetUrl('assets/dishes/truffle-xlb.jpg'),
  },
  {
    id: 'sheet-1',
    tabLabel: '01 Dim Sum',
    spreadDishIds: ['truffle-xlb', 'red-oil-wontons', 'jade-lobster-hargow', 'wild-mushroom-bao'],
    frontType: 'menu-chapter',
    chapterNum: '01',
    chapterTitle: 'DIM SUM',
    chapterCode: 'STEAMED IN CEDAR TO ORDER',
    chapterSubtitle: 'Hand-pleated every morning to 0.7mm silk delicacy.',
    category: 'dim-sum',
    backType: 'photo-feature',
    photoUrl: assetUrl('assets/spaces/fire-hearth.jpg'),
    photoEyebrow: 'CHAPTER 02  •  450°C CARBON STEEL',
    photoTitle: 'From The Wok',
    photoQuote: 'High flame, fragrant lychee smoke, and unmistakable wok hei.',
  },
  {
    id: 'sheet-2',
    tabLabel: '02 Wok',
    spreadDishIds: ['kung-pao-prawns', 'black-pepper-wagyu', 'sichuan-silken-tofu', 'crispy-lotus-stem'],
    frontType: 'menu-chapter',
    chapterNum: '02',
    chapterTitle: 'FROM THE WOK',
    chapterCode: 'HIGH-FLAME WOK & SMALL PLATES',
    chapterSubtitle: 'Blazing carbon steel, blistered chilies & citrus glazes.',
    category: 'wok',
    backType: 'photo-feature',
    photoUrl: assetUrl('assets/dishes/peking-duck.jpg'),
    photoEyebrow: 'CHAPTER 03  •  LYCHEE-WOOD COALS',
    photoTitle: 'Wood-Fire Roast',
    photoQuote: 'Air-dried 48 hours for glass-crisp mahogany skin.',
  },
  {
    id: 'sheet-3',
    tabLabel: '03 Roast',
    spreadDishIds: ['peking-duck', 'miso-black-cod', 'char-siu-mushroom', 'charred-edamame'],
    frontType: 'menu-chapter',
    chapterNum: '03',
    chapterTitle: 'ROAST',
    chapterCode: 'CARVED TABLESIDE OVER ORCHARD COALS',
    chapterSubtitle: 'Caramelized slowly over binchotan & fragrant fruitwood.',
    category: 'roast',
    backType: 'photo-feature',
    photoUrl: assetUrl('assets/dishes/dan-dan-noodles.jpg'),
    photoEyebrow: 'CHAPTER 04  •  HAND-PULLED DAILY',
    photoTitle: 'Noodles & Sweet',
    photoQuote: 'Springy wheat, toasted sesame tare & charred stoneware rice.',
  },
  {
    id: 'sheet-4',
    tabLabel: '04 Noodles',
    spreadDishIds: ['dan-dan-noodles', 'truffle-claypot-rice', 'yuzu-sesame-tart', 'matcha-mille-crepe'],
    frontType: 'menu-chapter',
    chapterNum: '04',
    chapterTitle: 'NOODLES & RICE',
    chapterCode: 'HAND-PULLED NOODLES & PATISSERIE',
    chapterSubtitle: 'Comforting bowls & dark sesame-yuzu patisserie.',
    category: 'noodles-rice',
    backType: 'photo-feature',
    photoUrl: assetUrl('assets/cocktails/jasmine-negroni.jpg'),
    photoEyebrow: 'CHAPTER 05  •  THE JADE BAR',
    photoTitle: 'Bar & Tea',
    photoQuote: 'Tea-infused spirits, clarified citrus & late-night vinyl pours.',
  },
  {
    id: 'sheet-5',
    tabLabel: '05 Bar & Tea',
    spreadDishIds: ['yuzu-sesame-tart', 'matcha-mille-crepe'],
    frontType: 'cocktails-chapter',
    chapterNum: '05',
    chapterTitle: 'BAR & TEA',
    chapterCode: 'BOTANICAL COCKTAILS & RARE TEAS',
    chapterSubtitle: 'Crafted at our backlit smoked-jade onyx bar until 1:30 AM.',
    category: 'cocktails',
    backType: 'tasting-menu',
  },
  {
    id: 'sheet-6',
    tabLabel: '06 Tasting',
    isCover: true,
    spreadDishIds: ['truffle-xlb', 'peking-duck', 'black-pepper-wagyu', 'yuzu-sesame-tart'],
    frontType: 'thank-you',
    backType: 'back-cover',
  },
];

const W = 1024;
const H = 1380;

function drawCreamPaperBase(ctx: CanvasRenderingContext2D, spineOnRight = false) {
  // Crisp luminous cotton-cream editorial paper
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#FFFDF8');
  grad.addColorStop(0.55, '#FAF3E6');
  grad.addColorStop(1, '#F2E7D3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle natural spine shadow baked softly for hardcover interior pages
  if (spineOnRight) {
    const ao = ctx.createLinearGradient(W - 90, 0, W, 0);
    ao.addColorStop(0, 'rgba(38, 22, 16, 0)');
    ao.addColorStop(1, 'rgba(38, 22, 16, 0.16)');
    ctx.fillStyle = ao;
    ctx.fillRect(W - 90, 0, 90, H);
  }

  // Crisp Royal Claret & Champagne-Gold editorial inner border
  ctx.strokeStyle = 'rgba(142, 36, 48, 0.34)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = 'rgba(201, 149, 70, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);
}

function drawLeatherCover(ctx: CanvasRenderingContext2D, isBack = false) {
  // Rich dark-walnut / mahogany embossed bookbinder leather matching video 00:25!
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#3C241A');
  grad.addColorStop(0.5, '#2A1811');
  grad.addColorStop(1, '#1C0F0A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Fine deterministic book-leather pebble grain
  for (let i = 0; i < 1100; i++) {
    const px = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const py = ((Math.sin(i * 78.233) * 23421.631) % 1 + 1) % 1;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,235,205,0.04)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(px * W, py * H, 3, 3);
  }

  // Spine binding crease
  const grooveX = isBack ? W - 74 : 74;
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(grooveX, 0);
  ctx.lineTo(grooveX, H);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(234,184,102,0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(grooveX + (isBack ? -7 : 7), 0);
  ctx.lineTo(grooveX + (isBack ? -7 : 7), H);
  ctx.stroke();

  // Ornate Brushed-Gold Double Foil Frame
  const frameX = isBack ? 64 : 104;
  const frameW = W - 168;
  ctx.strokeStyle = '#E5AA52';
  ctx.lineWidth = 4.5;
  ctx.strokeRect(frameX, 62, frameW, H - 124);
  ctx.strokeStyle = 'rgba(229, 170, 82, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(frameX + 18, 80, frameW - 36, H - 160);

  // Gold Corner Diamond Ornaments
  const corners = [
    [frameX + 18, 80],
    [frameX + frameW - 18, 80],
    [frameX + 18, H - 80],
    [frameX + frameW - 18, H - 80],
  ];
  ctx.fillStyle = '#F2C06E';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx + 11, cy);
    ctx.lineTo(cx, cy + 11);
    ctx.lineTo(cx - 11, cy);
    ctx.closePath();
    ctx.fill();
  }

  const centerX = frameX + frameW / 2;
  ctx.textAlign = 'center';

  if (!isBack) {
    ctx.fillStyle = '#F2C06E';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FIRE  •  STEAM  •  CONTEMPORARY HEARTH', centerX, 200);

    // Royal Claret & Gold Flame Crest Medallion
    ctx.strokeStyle = 'rgba(242, 192, 110, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(centerX, 415, 134, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#942431';
    ctx.beginPath();
    ctx.arc(centerX, 415, 120, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Gold Flame Emblem
    ctx.fillStyle = '#F7C46C';
    ctx.beginPath();
    ctx.moveTo(centerX, 326);
    ctx.bezierCurveTo(centerX + 50, 380, centerX + 74, 422, centerX + 58, 474);
    ctx.bezierCurveTo(centerX + 42, 506, centerX + 18, 518, centerX, 522);
    ctx.bezierCurveTo(centerX - 18, 518, centerX - 42, 506, centerX - 58, 474);
    ctx.bezierCurveTo(centerX - 74, 422, centerX - 50, 380, centerX, 326);
    ctx.fill();

    ctx.fillStyle = '#2A1811';
    ctx.beginPath();
    ctx.moveTo(centerX, 398);
    ctx.bezierCurveTo(centerX + 22, 430, centerX + 32, 454, centerX + 24, 482);
    ctx.bezierCurveTo(centerX + 16, 498, centerX + 6, 506, centerX, 509);
    ctx.bezierCurveTo(centerX - 6, 506, centerX - 16, 498, centerX - 24, 482);
    ctx.bezierCurveTo(centerX - 32, 454, centerX - 22, 430, centerX, 398);
    ctx.fill();

    // Bold Embossed Gold Wordmark
    ctx.fillStyle = '#FFF9EE';
    ctx.font = '700 128px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(BRAND.name, centerX, 690);

    // Gold Ornamental Rule
    ctx.strokeStyle = '#E5AA52';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 180, 732);
    ctx.lineTo(centerX + 180, 732);
    ctx.stroke();

    // Italic Serif "The Menu"
    ctx.fillStyle = '#F7C46C';
    ctx.font = 'italic 78px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('The Menu', centerX, 828);

    ctx.fillStyle = 'rgba(255, 246, 230, 0.86)';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('WOOD-FIRE WOK ATELIER  &  THE JADE BAR', centerX, 922);

    // Crisp Interactive Pill Prompt
    ctx.fillStyle = 'rgba(148, 36, 49, 0.88)';
    ctx.beginPath();
    ctx.roundRect(centerX - 175, 1008, 350, 68, 34);
    ctx.fill();
    ctx.strokeStyle = '#F7C46C';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#FFF9EE';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('CLICK TO OPEN  →', centerX, 1050);

    ctx.fillStyle = 'rgba(242, 192, 110, 0.82)';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('EDITION MMXXVI  —  BANDRA WEST, MUMBAI', centerX, H - 122);
  } else {
    ctx.fillStyle = '#942431';
    ctx.beginPath();
    ctx.arc(centerX, H / 2 - 90, 86, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F7C46C';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(centerX, H / 2 - 90, 72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FFF9EE';
    ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('KZ', centerX, H / 2 - 72);

    ctx.fillStyle = '#F7C46C';
    ctx.font = 'italic 52px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Thank you for dining by the flame.', centerX, H / 2 + 74);

    ctx.fillStyle = 'rgba(255, 246, 230, 0.84)';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(BRAND.location.street, centerX, H / 2 + 144);
    ctx.fillText(BRAND.location.phone, centerX, H / 2 + 188);
  }
}

function drawWelcomePage(ctx: CanvasRenderingContext2D, img?: HTMLImageElement) {
  drawCreamPaperBase(ctx, true);

  // Bold Royal Claret Crest + Eyebrow
  ctx.fillStyle = '#8E2430';
  ctx.fillRect(80, 86, 74, 74);
  ctx.strokeStyle = '#FFD180';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(89, 95, 56, 56);
  ctx.fillStyle = '#FFFDF9';
  ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KZ', 117, 134);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8E2430';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PROLOGUE  •  FIRE & STEAM', 176, 118);
  ctx.fillStyle = '#574C43';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CONTEMPORARY ASIAN HEARTH', 176, 148);

  // Huge Bold Greeting
  ctx.fillStyle = '#140E0C';
  ctx.font = '700 80px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('WELCOME TO', 80, 256);
  ctx.fillStyle = '#8E2430';
  ctx.font = 'italic 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('KAZAN.', 80, 336);

  // Bright Framed Feature Dish Photo
  const photoX = 80;
  const photoY = 380;
  const photoW = W - 170;
  const photoH = 420;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, 22);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const scale = Math.max(photoW / img.naturalWidth, photoH / img.naturalHeight) * 1.18;
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(
      img,
      photoX + (photoW - dw) / 2,
      photoY + (photoH - dh) / 2,
      dw,
      dh
    );
  } else {
    ctx.fillStyle = '#2A1D16';
    ctx.fillRect(photoX, photoY, photoW, photoH);
  }
  ctx.restore();

  ctx.strokeStyle = '#C99546';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, 22);
  ctx.stroke();

  // Large, Crisp, Dark High-Contrast Culinary Story Copy
  ctx.fillStyle = '#241C18';
  ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
  const story = [
    'Our kitchen breathes through two rituals:',
    'the 450°C roar of seasoned carbon-steel',
    'woks over lychee embers, and the hushed',
    'craft of hand-pleated dim sum in cedar.',
    '',
    'Order in waves. Share generously.',
  ];
  story.forEach((line, i) => ctx.fillText(line, 80, 862 + i * 48));

  ctx.strokeStyle = '#8E2430';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(80, 1172);
  ctx.lineTo(310, 1172);
  ctx.stroke();

  ctx.fillStyle = '#1B5E4B';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('CHEF KENJI TAKAHASHI', 80, 1226);
  ctx.fillStyle = '#4A3F38';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Every wrapper, chili oil & broth made daily.', 80, 1266);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
  maxLines = 2
): number {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;
  for (let n = 0; n < words.length; n++) {
    const test = line ? `${line} ${words[n]}` : words[n];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lineCount * lineH);
      line = words[n];
      lineCount++;
      if (lineCount >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineH);
    lineCount++;
  }
  return y + lineCount * lineH;
}

function drawChapterHeader(ctx: CanvasRenderingContext2D, spec: BookSheetSpec) {
  ctx.fillStyle = '#8E2430';
  ctx.beginPath();
  ctx.roundRect(80, 86, 78, 48, 12);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFDF9';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(spec.chapterNum ?? '01', 119, 119);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8E2430';
  ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(spec.chapterCode ?? '', 176, 118);

  ctx.fillStyle = '#8E2430';
  ctx.font = '700 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(spec.chapterTitle ?? '', 80, 232);

  ctx.fillStyle = '#3E342E';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(spec.chapterSubtitle ?? '', 80, 280);

  ctx.strokeStyle = '#8E2430';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(80, 312);
  ctx.lineTo(W - 80, 312);
  ctx.stroke();
}

function drawMenuChapterPage(ctx: CanvasRenderingContext2D, spec: BookSheetSpec) {
  drawCreamPaperBase(ctx, false);
  drawChapterHeader(ctx, spec);

  let items = DISHES.filter((d) => d.category === spec.category);
  if (spec.category === 'wok') {
    items = DISHES.filter((d) => d.category === 'wok' || d.category === 'small-plates');
  } else if (spec.category === 'noodles-rice') {
    items = DISHES.filter((d) => d.category === 'noodles-rice' || d.category === 'desserts');
  }

  // Show 4 hero items with BOLD, LARGE, EFFORTLESSLY LEGIBLE PRINT TYPOGRAPHY!
  let cursorY = 398;
  for (const dish of items.slice(0, 4)) {
    const isVeg = dish.dietary.includes('veg') || dish.dietary.includes('vegan');

    // Crisp Veg / Non-Veg Square Badge
    ctx.strokeStyle = isVeg ? '#1B5E4B' : '#8E2430';
    ctx.lineWidth = 2.8;
    ctx.strokeRect(80, cursorY - 28, 24, 24);
    ctx.fillStyle = isVeg ? '#1B5E4B' : '#8E2430';
    ctx.beginPath();
    ctx.arc(92, cursorY - 16, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Bold High-Contrast Dish Title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#140E0C';
    ctx.font = '700 40px "Cormorant Garamond", Georgia, serif';
    const maxTitleW = W - 310;
    let displayTitle = dish.name;
    while (ctx.measureText(displayTitle).width > maxTitleW && displayTitle.length > 10) {
      displayTitle = displayTitle.slice(0, -2) + '…';
    }
    ctx.fillText(displayTitle, 120, cursorY);

    // Bold Royal Claret Price
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8E2430';
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillText(formatPrice(dish.price), W - 80, cursorY);

    // Large, Dark, Crisp 2-Line Description
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3A302A';
    ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
    cursorY = wrapText(ctx, dish.description, 120, cursorY + 42, W - 208, 34, 2);

    // Crisp Emerald Tasting Notes
    ctx.fillStyle = '#1B5E4B';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(dish.tastingNotes.join('  •  ').toUpperCase(), 120, cursorY + 18);

    cursorY += 46;
    ctx.strokeStyle = 'rgba(142, 36, 48, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(80, cursorY);
    ctx.lineTo(W - 80, cursorY);
    ctx.stroke();

    cursorY += 54;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8E2430';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(`${BRAND.name}  —  ${spec.chapterTitle ?? ''}`, W / 2, H - 72);
}

function drawCocktailsChapterPage(ctx: CanvasRenderingContext2D, spec: BookSheetSpec) {
  drawCreamPaperBase(ctx, false);
  drawChapterHeader(ctx, spec);

  let cursorY = 398;
  for (const c of COCKTAILS.slice(0, 4)) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8E2430';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(c.indexLabel, 80, cursorY);

    ctx.fillStyle = '#140E0C';
    ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(c.name, 138, cursorY);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#8E2430';
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillText(formatPrice(c.price), W - 80, cursorY);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#3A302A';
    ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
    cursorY = wrapText(ctx, `${c.spirit} — ${c.tagline}`, 138, cursorY + 42, W - 224, 34, 2);

    ctx.fillStyle = '#1B5E4B';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(
      c.zeroProofAvailable ? 'ZERO-PROOF EDITION AVAILABLE' : 'CRAFTED OVER HAND-CARVED ICE',
      138,
      cursorY + 18
    );

    cursorY += 46;
    ctx.strokeStyle = 'rgba(142, 36, 48, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(80, cursorY);
    ctx.lineTo(W - 80, cursorY);
    ctx.stroke();

    cursorY += 54;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8E2430';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('THE JADE BAR  —  POURING UNTIL 1:30 AM', W / 2, H - 72);
}

function drawTastingMenuPage(ctx: CanvasRenderingContext2D) {
  drawCreamPaperBase(ctx, true);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8E2430';
  ctx.font = '700 21px "JetBrains Mono", monospace';
  ctx.fillText('CHEF KENJI’S SIGNATURE JOURNEY', W / 2, 126);

  ctx.fillStyle = '#8E2430';
  ctx.font = '700 78px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('THE FIRE TASTING', W / 2, 214);

  ctx.fillStyle = '#3E342E';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Six courses of smoke, steam & ember.', W / 2, 264);

  ctx.fillStyle = '#FFFDF9';
  ctx.beginPath();
  ctx.roundRect(78, 308, W - 156, 686, 24);
  ctx.fill();
  ctx.strokeStyle = '#8E2430';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const courses = [
    ['COURSE I', 'Black Truffle Xiao Long Bao', '18-pleat silk pastry, roasted consommé'],
    ['COURSE II', 'Jade Lobster Har Gow', 'Butter-poached rock lobster & trout roe'],
    ['COURSE III', 'Charred Yuzu Kung Pao Prawns', '450°C wok hei, chilies & toasted cashews'],
    ['COURSE IV', 'Lychee-Wood Peking Duck', 'Carved tableside with lotus pancakes'],
    ['COURSE V', 'Wok-Seared Black Pepper Wagyu', 'A5 tenderloin, cracked Kampot pepper'],
    ['FINALE', 'Black Sesame & Burnt Yuzu Tart', 'Obsidian glaze, Kochi yuzu curd'],
  ];

  let y = 376;
  for (const [label, title, sub] of courses) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#B8761E';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(label, W / 2, y);

    ctx.fillStyle = '#140E0C';
    ctx.font = '700 35px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(title, W / 2, y + 38);

    ctx.fillStyle = '#4A3F38';
    ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(sub, W / 2, y + 66);

    y += 104;
  }

  ctx.fillStyle = '#8E2430';
  ctx.beginPath();
  ctx.roundRect(145, 1042, W - 290, 158, 24);
  ctx.fill();

  ctx.fillStyle = '#FFD180';
  ctx.font = '700 19px "JetBrains Mono", monospace';
  ctx.fillText('PER GUEST  •  OPTIONAL COCKTAIL PAIRING', W / 2, 1090);

  ctx.fillStyle = '#FFFDF9';
  ctx.font = '700 66px "JetBrains Mono", monospace';
  ctx.fillText(formatPrice(2850), W / 2, 1166);

  ctx.fillStyle = '#4A3F38';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Grand 6-Course Table Omakase: ₹5,250 for the table', W / 2, 1262);
}

function drawThankYouPage(ctx: CanvasRenderingContext2D) {
  drawCreamPaperBase(ctx, false);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#8E2430';
  ctx.beginPath();
  ctx.arc(W / 2, 345, 104, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F2C06E';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(W / 2, 345, 88, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FFFDF9';
  ctx.font = '700 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('KZ', W / 2, 368);

  ctx.fillStyle = '#8E2430';
  ctx.font = '700 92px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('THANK YOU', W / 2, 558);

  ctx.fillStyle = '#1B5E4B';
  ctx.font = 'italic 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('We look forward to hosting your table.', W / 2, 624);

  ctx.strokeStyle = '#C99546';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 160, 684);
  ctx.lineTo(W / 2 + 160, 684);
  ctx.stroke();

  ctx.fillStyle = '#140E0C';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OPEN DAILY  •  12:00 PM — 1:30 AM', W / 2, 764);

  ctx.fillStyle = '#3A302A';
  ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(BRAND.location.street, W / 2, 826);
  ctx.fillText(BRAND.location.phone, W / 2, 872);
  ctx.fillText(BRAND.location.email, W / 2, 918);

  ctx.fillStyle = '#F7EFE0';
  ctx.beginPath();
  ctx.roundRect(110, 994, W - 220, 174, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(142, 36, 48, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#8E2430';
  ctx.font = '700 21px "JetBrains Mono", monospace';
  ctx.fillText('PRIVATE VAULT & CHEF’S COUNTER', W / 2, 1054);
  ctx.fillStyle = '#3A302A';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Scroll below to reserve your 3D table', W / 2, 1102);
  ctx.fillText('with your curated menu spread attached.', W / 2, 1138);
}

function drawPhotoSpreadPage(
  ctx: CanvasRenderingContext2D,
  spec: BookSheetSpec,
  img?: HTMLImageElement
) {
  ctx.fillStyle = '#1B1410';
  ctx.fillRect(0, 0, W, H);

  if (img && img.complete && img.naturalWidth > 0) {
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    const grad = ctx.createRadialGradient(W / 2, H * 0.45, 50, W / 2, H * 0.45, W * 0.8);
    grad.addColorStop(0, '#5A3220');
    grad.addColorStop(1, '#1A110C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  const scrim = ctx.createLinearGradient(0, H * 0.54, 0, H);
  scrim.addColorStop(0, 'rgba(14,10,8,0)');
  scrim.addColorStop(0.55, 'rgba(14,10,8,0.82)');
  scrim.addColorStop(1, 'rgba(14,10,8,0.96)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, H * 0.54, W, H * 0.46);

  ctx.strokeStyle = 'rgba(247, 196, 108, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFD180';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(spec.photoEyebrow ?? 'KAZAN ATELIER', 82, H - 252);

  ctx.fillStyle = '#FFFDF9';
  ctx.font = '700 76px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(spec.photoTitle ?? 'Signature Craft', 82, H - 166);

  ctx.fillStyle = 'rgba(255, 248, 236, 0.94)';
  ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  wrapText(ctx, spec.photoQuote ?? '', 82, H - 108, W - 164, 42, 2);
}

export interface SheetTexturePair {
  front: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
}

export function buildBookSheetTextures(): {
  pairs: SheetTexturePair[];
  dispose: () => void;
} {
  const pairs: SheetTexturePair[] = [];
  const redrawCallbacks: (() => void)[] = [];
  let disposed = false;

  for (const spec of BOOK_SHEETS) {
    const frontCanvas = document.createElement('canvas');
    frontCanvas.width = W;
    frontCanvas.height = H;
    const fCtx = frontCanvas.getContext('2d')!;

    const paintFront = () => {
      if (spec.frontType === 'cover') {
        drawLeatherCover(fCtx, false);
      } else if (spec.frontType === 'cocktails-chapter') {
        drawCocktailsChapterPage(fCtx, spec);
      } else if (spec.frontType === 'thank-you') {
        drawThankYouPage(fCtx);
      } else {
        drawMenuChapterPage(fCtx, spec);
      }
    };
    paintFront();

    const frontTex = new THREE.CanvasTexture(frontCanvas);
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = 8;

    redrawCallbacks.push(() => {
      paintFront();
      frontTex.needsUpdate = true;
    });

    const backCanvas = document.createElement('canvas');
    backCanvas.width = W;
    backCanvas.height = H;
    const bCtx = backCanvas.getContext('2d')!;

    let loadedImg: HTMLImageElement | undefined;
    const paintBack = () => {
      if (spec.backType === 'welcome') {
        drawWelcomePage(bCtx, loadedImg);
      } else if (spec.backType === 'tasting-menu') {
        drawTastingMenuPage(bCtx);
      } else if (spec.backType === 'back-cover') {
        drawLeatherCover(bCtx, true);
      } else {
        drawPhotoSpreadPage(bCtx, spec, loadedImg);
      }
    };
    paintBack();

    const backTex = new THREE.CanvasTexture(backCanvas);
    backTex.colorSpace = THREE.SRGBColorSpace;
    backTex.anisotropy = 8;

    redrawCallbacks.push(() => {
      paintBack();
      backTex.needsUpdate = true;
    });

    if ((spec.backType === 'photo-feature' || spec.backType === 'welcome') && spec.photoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        loadedImg = img;
        paintBack();
        backTex.needsUpdate = true;
      };
      img.src = spec.photoUrl;
    }

    pairs.push({ front: frontTex, back: backTex });
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (disposed) return;
      redrawCallbacks.forEach((fn) => fn());
    });
  }

  return {
    pairs,
    dispose: () => {
      disposed = true;
      pairs.forEach((p) => {
        p.front.dispose();
        p.back.dispose();
      });
    },
  };
}
