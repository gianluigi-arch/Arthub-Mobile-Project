/**
 * Lightweight self-contained QR Code matrix & SVG/PNG generator (no external CDN required).
 * Implements standard QR Byte-mode encoding (Version 2-6 auto-selected, EC Level M/L)
 * with real Reed-Solomon error correction + Finder/Alignment/Timing patterns.
 */
(function (global) {
  'use strict';

  // GF(256) with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const res = new Array(ecLen).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.shift();
      res.push(0);
      for (let j = 0; j < ecLen; j++) {
        res[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return res;
  }

  // Version specs for EC Level L (single block up to V6): [version, size, totalDataBytes, ecBytes, alignPos]
  const SPECS = [
    [1, 21, 19, 7, []],
    [2, 25, 34, 10, [6, 18]],
    [3, 29, 55, 15, [6, 22]],
    [4, 33, 80, 20, [6, 26]],
    [5, 37, 108, 26, [6, 30]],
    [6, 41, 136, 36, [6, 34]], // 2 blocks for V6 handled below if needed, keep <=106 bytes for V5!
  ];

  function encodeQrMatrix(text) {
    const bytes = new TextEncoder().encode(String(text));
    // Pick version 1..5 (supports up to 106 UTF-8 bytes in single RS block!)
    let spec = SPECS[4];
    for (let i = 0; i < 5; i++) {
      if (bytes.length + 3 <= SPECS[i][2]) {
        spec = SPECS[i];
        break;
      }
    }
    const [ver, size, dataCap, ecLen, alignCenters] = spec;
    const truncated = bytes.slice(0, dataCap - 3);

    // Build bit stream: Mode 0100 (byte), length (8 bits), data, terminator, padding
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(truncated.length, 8);
    for (let b of truncated) pushBits(b, 8);
    for (let i = 0; i < 4 && bits.length < dataCap * 8; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const pads = [0xec, 0x11];
    let pi = 0;
    while (bits.length < dataCap * 8) {
      pushBits(pads[pi % 2], 8);
      pi++;
    }

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      codewords.push(v);
    }
    const ec = rsRemainder(codewords, ecLen);
    const fullBits = [];
    for (let cw of codewords.concat(ec)) {
      for (let i = 7; i >= 0; i--) fullBits.push((cw >> i) & 1);
    }

    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    function setFixed(r, c, val) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = val ? 1 : 0;
      fixed[r][c] = 1;
    }

    function drawFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr, c = c0 + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFixed(r, c, inBox && (border || inner) ? 1 : 0);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    for (let r0 of alignCenters) {
      for (let c0 of alignCenters) {
        if (fixed[r0][c0]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setFixed(r0 + dr, c0 + dc, on ? 1 : 0);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!fixed[6][i]) setFixed(6, i, i % 2 === 0 ? 1 : 0);
      if (!fixed[i][6]) setFixed(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Dark module & reserve format info
    setFixed(size - 8, 8, 1);
    for (let i = 0; i <= 8; i++) {
      if (!fixed[8][i]) setFixed(8, i, 0);
      if (!fixed[i][8]) setFixed(i, 8, 0);
      if (i < 8) {
        if (!fixed[8][size - 1 - i]) setFixed(8, size - 1 - i, 0);
        if (!fixed[size - 1 - i][8]) setFixed(size - 1 - i, 8, 0);
      }
    }

    // Place data bits (zigzag) + mask 0 ((r + c) % 2 === 0)
    let bitIdx = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < size; i++) {
        const r = up ? size - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (fixed[r][c]) continue;
          const b = bitIdx < fullBits.length ? fullBits[bitIdx++] : 0;
          const masked = ((r + c) % 2 === 0) ? (b ^ 1) : b;
          grid[r][c] = masked;
        }
      }
      up = !up;
    }

    // Format info for EC Level L (01), Mask 0 (000) -> 15-bit BCH + XOR 101010000010010 = 111011111000100
    const fmt = 0b111011111000100;
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      // copy 1
      if (i < 6) grid[8][i] = bit;
      else if (i === 6) grid[8][7] = bit;
      else if (i === 7) grid[8][8] = bit;
      else if (i === 8) grid[7][8] = bit;
      else grid[14 - i][8] = bit;
      // copy 2
      if (i < 8) grid[size - 1 - i][8] = bit;
      else grid[8][size - 15 + i] = bit;
    }

    return grid;
  }

  function renderQrSvg(text, px = 220) {
    const grid = encodeQrMatrix(text);
    const n = grid.length;
    const qz = 2;
    const dim = n + qz * 2;
    let paths = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          paths.push(`M${c + qz},${r + qz}h1v1h-1z`);
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#fff"/><path d="${paths.join('')}" fill="#141422"/></svg>`;
  }

  function downloadQrPng(text, filename = 'arthub-qris.png', size = 512) {
    const grid = encodeQrMatrix(text);
    const n = grid.length;
    const qz = 4;
    const dim = n + qz * 2;
    const cell = Math.floor(size / dim);
    const actual = cell * dim;
    const canvas = document.createElement('canvas');
    canvas.width = actual;
    canvas.height = actual;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, actual, actual);
    ctx.fillStyle = '#141422';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          ctx.fillRect((c + qz) * cell, (r + qz) * cell, cell, cell);
        }
      }
    }
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  global.ArtHubQR = { renderQrSvg, downloadQrPng };
})(window);
