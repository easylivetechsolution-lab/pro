import * as THREE from 'three';

export interface ProceduralTextureSet {
  receptionTerrazzo: THREE.CanvasTexture;
  fleetHallFloor: THREE.CanvasTexture;
  warehouseFloor: THREE.CanvasTexture;
  highwayAsphalt: THREE.CanvasTexture;
  highwaySign: THREE.CanvasTexture;
  corrugatedWall: THREE.CanvasTexture;
  shrinkWrappedPallet: THREE.CanvasTexture;
  glazedBayDoor: THREE.CanvasTexture;
  trailerLivery: THREE.CanvasTexture;
  flagshipLivery: THREE.CanvasTexture;
  dispatchScreen: THREE.CanvasTexture;
  trackingWallScreen: THREE.CanvasTexture;
  trainingScreen: THREE.CanvasTexture;
  receptionSignage: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  baySigns: THREE.CanvasTexture[];
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy = 4): ProceduralTextureSet {
  const aniso = Math.min(Math.max(maxAnisotropy, 1), 8);

  // 1. Corporate Reception & Office Polished Architectural Terrazzo / Travertine Tile
  const [terrazzoCanvas, tzCtx] = makeCanvas(512, 512);
  tzCtx.fillStyle = '#181f2a';
  tzCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4800; i++) {
    const x = (i * 89) % 512;
    const y = (i * 197) % 512;
    const v = 26 + (i % 22);
    tzCtx.fillStyle = i % 19 === 0 ? 'rgba(0, 212, 255, 0.14)' : `rgb(${v}, ${v + 5}, ${v + 12})`;
    tzCtx.fillRect(x, y, i % 3 === 0 ? 3 : 2, 2);
  }
  tzCtx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  tzCtx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 128) {
    tzCtx.beginPath();
    tzCtx.moveTo(g, 0);
    tzCtx.lineTo(g, 512);
    tzCtx.stroke();
    tzCtx.beginPath();
    tzCtx.moveTo(0, g);
    tzCtx.lineTo(512, g);
    tzCtx.stroke();
  }
  const receptionTerrazzo = finalizeColorTexture(terrazzoCanvas, aniso, 10, 14);

  // 2. Indoor Fleet Hall & Workshop Checkered Tile Epoxy Floor (matching workshop aesthetic)
  const [fleetCanvas, flCtx] = makeCanvas(512, 512);
  const tileSize = 64;
  for (let ty = 0; ty < 512; ty += tileSize) {
    for (let tx = 0; tx < 512; tx += tileSize) {
      const alt = ((tx / tileSize) + (ty / tileSize)) % 2 === 0;
      flCtx.fillStyle = alt ? '#1d2430' : '#232b38';
      flCtx.fillRect(tx, ty, tileSize, tileSize);
    }
  }
  for (let i = 0; i < 2400; i++) {
    const x = (i * 113) % 512;
    const y = (i * 239) % 512;
    flCtx.fillStyle = 'rgba(255,255,255,0.025)';
    flCtx.fillRect(x, y, 2, 2);
  }
  flCtx.strokeStyle = 'rgba(10, 14, 20, 0.55)';
  flCtx.lineWidth = 2;
  for (let g = 0; g <= 512; g += tileSize) {
    flCtx.beginPath();
    flCtx.moveTo(g, 0);
    flCtx.lineTo(g, 512);
    flCtx.stroke();
    flCtx.beginPath();
    flCtx.moveTo(0, g);
    flCtx.lineTo(512, g);
    flCtx.stroke();
  }
  flCtx.fillStyle = 'rgba(0, 212, 255, 0.78)';
  flCtx.fillRect(14, 0, 5, 512);
  flCtx.fillRect(493, 0, 5, 512);
  const fleetHallFloor = finalizeColorTexture(fleetCanvas, aniso, 8, 10);

  // 3. Polished Industrial Warehouse Floor with Safety Aisle Corridors & Subtle Reflection Sheen
  const [whCanvas, wCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = '#1b222c';
  wCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2800; i++) {
    const x = (i * 97) % 512;
    const y = (i * 181) % 512;
    const v = 28 + (i % 14);
    wCtx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 10})`;
    wCtx.fillRect(x, y, 2, 2);
  }
  wCtx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  wCtx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 64) {
    wCtx.beginPath();
    wCtx.moveTo(g, 0);
    wCtx.lineTo(g, 512);
    wCtx.stroke();
    wCtx.beginPath();
    wCtx.moveTo(0, g);
    wCtx.lineTo(512, g);
    wCtx.stroke();
  }
  wCtx.fillStyle = '#00b4ff';
  wCtx.fillRect(88, 0, 10, 512);
  wCtx.fillRect(414, 0, 10, 512);
  const warehouseFloor = finalizeColorTexture(whCanvas, aniso, 1, 6);

  // 4. Corrugated Architectural Steel Cladding Wall Texture
  const [wallCanvas, wlCtx] = makeCanvas(512, 512);
  wlCtx.fillStyle = '#1e2736';
  wlCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 16) {
    const ribGrad = wlCtx.createLinearGradient(x, 0, x + 16, 0);
    ribGrad.addColorStop(0, '#161d29');
    ribGrad.addColorStop(0.35, '#2b3648');
    ribGrad.addColorStop(0.7, '#222c3c');
    ribGrad.addColorStop(1, '#141a24');
    wlCtx.fillStyle = ribGrad;
    wlCtx.fillRect(x, 0, 16, 512);
  }
  wlCtx.fillStyle = 'rgba(15, 23, 36, 0.45)';
  wlCtx.fillRect(0, 252, 512, 6);
  const corrugatedWall = finalizeColorTexture(wallCanvas, aniso, 24, 2);

  // 5. Realistic Shrink-Wrapped Cargo Pallet Stack Texture (matching warehouse video aisle)
  const [palCanvas, pCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = '#8d6e4c';
  pCtx.fillRect(0, 0, 512, 512);
  // Stacked corrugated cartons
  const rows = 4;
  const cols = 3;
  const cw = 512 / cols;
  const ch = 436 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = ((r * 3 + c * 5) % 4) * 9;
      pCtx.fillStyle = `rgb(${152 + shade}, ${120 + shade}, ${84 + shade})`;
      pCtx.fillRect(c * cw + 4, r * ch + 4, cw - 8, ch - 8);
      // Carton tape seam
      pCtx.fillStyle = 'rgba(218, 195, 155, 0.45)';
      pCtx.fillRect(c * cw + 12, r * ch + 10, cw - 24, 6);
      // White shipping barcode label
      if ((r + c) % 2 === 0) {
        pCtx.fillStyle = '#e2e8f0';
        pCtx.fillRect(c * cw + 18, r * ch + 28, 38, 22);
        pCtx.fillStyle = '#0f172a';
        pCtx.fillRect(c * cw + 22, r * ch + 34, 28, 3);
        pCtx.fillRect(c * cw + 22, r * ch + 40, 22, 3);
      }
    }
  }
  // Translucent glossy plastic shrink-wrap sheen highlights
  const wrapGrad = pCtx.createLinearGradient(0, 0, 512, 436);
  wrapGrad.addColorStop(0, 'rgba(224, 242, 254, 0.22)');
  wrapGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.04)');
  wrapGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.28)');
  wrapGrad.addColorStop(0.82, 'rgba(255, 255, 255, 0.06)');
  wrapGrad.addColorStop(1, 'rgba(224, 242, 254, 0.20)');
  pCtx.fillStyle = wrapGrad;
  pCtx.fillRect(0, 0, 512, 436);
  // Horizontal stretch-wrap bands
  pCtx.fillStyle = 'rgba(241, 245, 249, 0.16)';
  for (let y = 26; y < 430; y += 54) {
    pCtx.fillRect(0, y, 512, 5);
  }
  // Wooden pallet base slats
  pCtx.fillStyle = '#5c4024';
  pCtx.fillRect(0, 438, 512, 74);
  pCtx.fillStyle = '#1e1b18';
  pCtx.fillRect(42, 456, 150, 38);
  pCtx.fillRect(320, 456, 150, 38);
  const shrinkWrappedPallet = finalizeColorTexture(palCanvas, aniso);

  // 6. Backlit Glazed Sectional Bay Door Texture (matching workshop translucent garage doors)
  const [bayDoorCanvas, bdCtx] = makeCanvas(512, 512);
  bdCtx.fillStyle = '#1f2937';
  bdCtx.fillRect(0, 0, 512, 512);
  const secH = 512 / 5;
  for (let row = 0; row < 5; row++) {
    const y0 = row * secH;
    // Steel frame rail
    bdCtx.fillStyle = '#334155';
    bdCtx.fillRect(0, y0, 512, secH);
    if (row < 4) {
      // Translucent frosted glass panes with soft cool daylight illumination
      for (let col = 0; col < 4; col++) {
        const px = col * 124 + 14;
        const py = y0 + 12;
        const paneGrad = bdCtx.createLinearGradient(px, py, px, py + secH - 24);
        paneGrad.addColorStop(0, '#cbd5e1');
        paneGrad.addColorStop(0.5, '#94a3b8');
        paneGrad.addColorStop(1, '#64748b');
        bdCtx.fillStyle = paneGrad;
        bdCtx.fillRect(px, py, 112, secH - 24);
      }
    } else {
      // Solid lower kick panel
      bdCtx.fillStyle = '#1e293b';
      bdCtx.fillRect(10, y0 + 8, 492, secH - 16);
    }
  }
  const glazedBayDoor = finalizeColorTexture(bayDoorCanvas, aniso);

  // 7. Standard Northline Trailer Livery
  const [trCanvas, tCtx] = makeCanvas(1024, 256);
  const grad = tCtx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#e2e8f0');
  grad.addColorStop(0.55, '#cbd5e1');
  grad.addColorStop(1, '#94a3b8');
  tCtx.fillStyle = grad;
  tCtx.fillRect(0, 0, 1024, 256);
  tCtx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  for (let x = 0; x < 1024; x += 16) {
    tCtx.fillRect(x, 0, 3, 256);
  }
  tCtx.fillStyle = '#0f172a';
  tCtx.fillRect(0, 178, 1024, 44);
  tCtx.fillStyle = '#0047ff';
  tCtx.fillRect(0, 170, 1024, 8);
  tCtx.fillStyle = '#0f172a';
  tCtx.font = 'bold 52px sans-serif';
  tCtx.fillText('NORTHLINE', 72, 114);
  tCtx.fillStyle = '#0066ff';
  tCtx.font = 'bold 28px sans-serif';
  tCtx.fillText('LOGISTICS & FREIGHT', 74, 152);
  tCtx.fillStyle = '#f8fafc';
  tCtx.font = 'bold 20px monospace';
  tCtx.fillText('US-DOT 3849201  ·  53FT AIR-RIDE', 74, 207);
  const trailerLivery = finalizeColorTexture(trCanvas, aniso);

  // 8. Flagship Exhibition Trailer Livery
  const [flTrCanvas, fCtx] = makeCanvas(1024, 256);
  const fGrad = fCtx.createLinearGradient(0, 0, 1024, 256);
  fGrad.addColorStop(0, '#040b1a');
  fGrad.addColorStop(0.5, '#0c1b3a');
  fGrad.addColorStop(1, '#040812');
  fCtx.fillStyle = fGrad;
  fCtx.fillRect(0, 0, 1024, 256);
  fCtx.fillStyle = '#0047ff';
  fCtx.fillRect(0, 176, 1024, 12);
  fCtx.fillStyle = '#00d4ff';
  fCtx.fillRect(0, 192, 1024, 4);
  fCtx.fillStyle = '#f8fafc';
  fCtx.font = 'bold 56px sans-serif';
  fCtx.fillText('NORTHLINE FLAGSHIP', 68, 114);
  fCtx.fillStyle = '#38bdf8';
  fCtx.font = 'bold 26px monospace';
  fCtx.fillText('UNIT #NL-001 · DEDICATED INTERSTATE DIVISION', 70, 156);
  const flagshipLivery = finalizeColorTexture(flTrCanvas, aniso);

  // 9. Dispatch Telemetry Screen Texture
  const [dispCanvas, dCtx] = makeCanvas(512, 256);
  dCtx.fillStyle = '#07111c';
  dCtx.fillRect(0, 0, 512, 256);
  dCtx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  dCtx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    dCtx.beginPath();
    dCtx.moveTo(x, 0);
    dCtx.lineTo(x, 256);
    dCtx.stroke();
  }
  for (let y = 0; y < 256; y += 32) {
    dCtx.beginPath();
    dCtx.moveTo(0, y);
    dCtx.lineTo(512, y);
    dCtx.stroke();
  }
  dCtx.strokeStyle = '#00d4ff';
  dCtx.lineWidth = 3;
  dCtx.beginPath();
  dCtx.moveTo(45, 160);
  dCtx.lineTo(175, 125);
  dCtx.lineTo(295, 170);
  dCtx.lineTo(445, 95);
  dCtx.stroke();
  dCtx.strokeStyle = '#0066ff';
  dCtx.lineWidth = 2;
  dCtx.beginPath();
  dCtx.moveTo(65, 65);
  dCtx.lineTo(295, 170);
  dCtx.lineTo(390, 200);
  dCtx.stroke();
  [
    [45, 160],
    [175, 125],
    [295, 170],
    [445, 95],
    [65, 65],
  ].forEach(([nx, ny]) => {
    dCtx.fillStyle = '#00d8ff';
    dCtx.beginPath();
    dCtx.arc(nx, ny, 6, 0, Math.PI * 2);
    dCtx.fill();
  });
  dCtx.fillStyle = '#e2e8f0';
  dCtx.font = 'bold 16px monospace';
  dCtx.fillText('NORTHLINE DISPATCH · LIVE OPERATIONS', 24, 28);
  dCtx.fillStyle = '#38bdf8';
  dCtx.font = '13px monospace';
  dCtx.fillText('ACTIVE UNITS: 420   ON-TIME SLA: 99.4%', 24, 236);
  const dispatchScreen = finalizeColorTexture(dispCanvas, aniso);

  // 10. Giant Shipment Tracking & Route Coverage Wall Display
  const [trkCanvas, trkCtx] = makeCanvas(1024, 512);
  trkCtx.fillStyle = '#060e18';
  trkCtx.fillRect(0, 0, 1024, 512);
  trkCtx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  trkCtx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 48) {
    trkCtx.beginPath();
    trkCtx.moveTo(x, 0);
    trkCtx.lineTo(x, 512);
    trkCtx.stroke();
  }
  for (let y = 0; y < 512; y += 48) {
    trkCtx.beginPath();
    trkCtx.moveTo(0, y);
    trkCtx.lineTo(1024, y);
    trkCtx.stroke();
  }
  const hubs = [
    [170, 165, 'SEA'],
    [185, 310, 'LAX'],
    [380, 255, 'DEN'],
    [520, 355, 'DFW'],
    [625, 200, 'CHI'],
    [735, 325, 'ATL'],
    [875, 190, 'EWR'],
  ] as const;
  trkCtx.strokeStyle = '#00d4ff';
  trkCtx.lineWidth = 3;
  [
    [0, 1],
    [1, 2],
    [1, 3],
    [2, 3],
    [2, 4],
    [3, 4],
    [3, 5],
    [4, 5],
    [4, 6],
    [5, 6],
  ].forEach(([a, b]) => {
    trkCtx.beginPath();
    trkCtx.moveTo(hubs[a][0], hubs[a][1]);
    trkCtx.lineTo(hubs[b][0], hubs[b][1]);
    trkCtx.stroke();
  });
  hubs.forEach(([hx, hy, code]) => {
    trkCtx.fillStyle = 'rgba(0, 71, 255, 0.32)';
    trkCtx.beginPath();
    trkCtx.arc(hx, hy, 16, 0, Math.PI * 2);
    trkCtx.fill();
    trkCtx.fillStyle = '#00d8ff';
    trkCtx.beginPath();
    trkCtx.arc(hx, hy, 7, 0, Math.PI * 2);
    trkCtx.fill();
    trkCtx.fillStyle = '#f8fafc';
    trkCtx.font = 'bold 16px monospace';
    trkCtx.fillText(code, hx + 14, hy + 6);
  });
  trkCtx.fillStyle = '#00d8ff';
  trkCtx.font = 'bold 26px monospace';
  trkCtx.fillText('GLOBAL SHIPMENT TRACKING & ROUTE MONITORING WALL', 36, 46);
  trkCtx.fillStyle = '#bae6fd';
  trkCtx.font = '18px monospace';
  trkCtx.fillText('NL-84920-TX [68%]  ·  NL-31044-IL [92%]  ·  NL-90218-WA [54%]', 36, 476);
  const trackingWallScreen = finalizeColorTexture(trkCanvas, aniso);

  // 11. Driver Training & Orientation Screen
  const [trnCanvas, trnCtx] = makeCanvas(512, 256);
  trnCtx.fillStyle = '#061224';
  trnCtx.fillRect(0, 0, 512, 256);
  trnCtx.strokeStyle = '#00d4ff';
  trnCtx.lineWidth = 4;
  trnCtx.strokeRect(12, 12, 488, 232);
  trnCtx.fillStyle = '#f8fafc';
  trnCtx.font = 'bold 24px sans-serif';
  trnCtx.fillText('NORTHLINE DRIVER ACADEMY', 38, 68);
  trnCtx.fillStyle = '#38bdf8';
  trnCtx.font = 'bold 18px monospace';
  trnCtx.fillText('CLASS A CDL ORIENTATION & SAFETY', 38, 108);
  trnCtx.fillStyle = '#bae6fd';
  trnCtx.font = '15px monospace';
  trnCtx.fillText('DOT SCORE: 0.32  ·  99.92% CLAIMS FREE', 38, 162);
  trnCtx.fillText('ELD TELEMETRY · SECUREMENT CERTIFICATION', 38, 194);
  const trainingScreen = finalizeColorTexture(trnCanvas, aniso);

  // 12. Corporate Main Reception Signage Wall
  const [recCanvas, recCtx] = makeCanvas(1024, 256);
  recCtx.fillStyle = '#050c1a';
  recCtx.fillRect(0, 0, 1024, 256);
  recCtx.fillStyle = '#0047ff';
  recCtx.fillRect(48, 54, 14, 148);
  recCtx.fillStyle = '#f8fafc';
  recCtx.font = 'bold 64px sans-serif';
  recCtx.fillText('NORTHLINE LOGISTICS', 88, 122);
  recCtx.fillStyle = '#7dd3fc';
  recCtx.font = 'bold 24px monospace';
  recCtx.fillText('NATIONAL FREIGHT HEADQUARTERS  ·  EST. 1998', 90, 178);
  const receptionSignage = finalizeColorTexture(recCanvas, aniso);

  // 13. Soft Radial Contact Shadow Texture
  const [shCanvas, sCtx] = makeCanvas(256, 256);
  const rGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 122);
  rGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  rGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = rGrad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shCanvas);
  contactShadow.needsUpdate = true;

  // 14. Numbered Indoor Dock Bay Signs (01 - 08)
  const baySigns: THREE.CanvasTexture[] = [];
  for (let i = 1; i <= 8; i++) {
    const [bCanvas, bCtx] = makeCanvas(128, 128);
    bCtx.fillStyle = '#061124';
    bCtx.fillRect(0, 0, 128, 128);
    bCtx.strokeStyle = '#00d4ff';
    bCtx.lineWidth = 6;
    bCtx.strokeRect(6, 6, 116, 116);
    bCtx.fillStyle = '#f8fafc';
    bCtx.font = 'bold 58px sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillText(`0${i}`, 64, 68);
    baySigns.push(finalizeColorTexture(bCanvas, aniso));
  }

  // 15. Night Highway Asphalt with Lane Lines
  const [hwCanvas, hwCtx] = makeCanvas(512, 512);
  hwCtx.fillStyle = '#141c28';
  hwCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 199) % 512;
    const v = 22 + (i % 16);
    hwCtx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 8})`;
    hwCtx.fillRect(x, y, 2, 2);
  }
  hwCtx.fillStyle = '#e0f2fe';
  hwCtx.fillRect(28, 0, 8, 512);
  hwCtx.fillRect(476, 0, 8, 512);
  hwCtx.fillStyle = '#38bdf8';
  for (let y = 16; y < 512; y += 64) {
    hwCtx.fillRect(252, y, 8, 34);
  }
  const highwayAsphalt = finalizeColorTexture(hwCanvas, aniso, 1, 14);

  // 16. Overhead Interstate Highway Gantry Sign
  const [gsCanvas, gsCtx] = makeCanvas(1024, 256);
  gsCtx.fillStyle = '#002266';
  gsCtx.fillRect(0, 0, 1024, 256);
  gsCtx.strokeStyle = '#e0f2fe';
  gsCtx.lineWidth = 8;
  gsCtx.strokeRect(12, 12, 1000, 232);
  gsCtx.fillStyle = '#f8fafc';
  gsCtx.font = 'bold 54px sans-serif';
  gsCtx.fillText('NORTHLINE LOGISTICS HQ', 64, 114);
  gsCtx.fillStyle = '#00d8ff';
  gsCtx.font = 'bold 30px monospace';
  gsCtx.fillText('EXIT 48  ·  FREIGHT & DISPATCH TERMINAL  ↓', 64, 182);
  const highwaySign = finalizeColorTexture(gsCanvas, aniso);

  return {
    receptionTerrazzo,
    fleetHallFloor,
    warehouseFloor,
    highwayAsphalt,
    highwaySign,
    corrugatedWall,
    shrinkWrappedPallet,
    glazedBayDoor,
    trailerLivery,
    flagshipLivery,
    dispatchScreen,
    trackingWallScreen,
    trainingScreen,
    receptionSignage,
    contactShadow,
    baySigns,
    dispose: () => {
      receptionTerrazzo.dispose();
      fleetHallFloor.dispose();
      warehouseFloor.dispose();
      highwayAsphalt.dispose();
      highwaySign.dispose();
      corrugatedWall.dispose();
      shrinkWrappedPallet.dispose();
      glazedBayDoor.dispose();
      trailerLivery.dispose();
      flagshipLivery.dispose();
      dispatchScreen.dispose();
      trackingWallScreen.dispose();
      trainingScreen.dispose();
      receptionSignage.dispose();
      contactShadow.dispose();
      baySigns.forEach((b) => b.dispose());
    },
  };
}
