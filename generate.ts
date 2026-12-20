/**
 * Print models for the Smart Pet ID tag and the Smart Memorial plaque: a flat body with a sealed
 * NFC pocket (printed with a pause, the NTAG213 sticker dropped in, then printed over) and the page's
 * QR code raised on the front for a filament change at the QR layer.
 *
 *   npx tsx generate.ts --kind tag|plaque --url <public page address> --out <dir>
 *
 * The solid is built from vertical columns on a square grid (one third of a QR module), each holding
 * solid z intervals; faces are emitted only where solid meets air, so the shell is closed and the
 * pocket is a sealed inner void. geometry.json records the pause and colour-change heights.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import QRCode from "qrcode";

export interface SmartTagSpec {
  readonly kind: "tag" | "plaque";
  /** Outline: a disc with a hanger tab (tag) or a rounded rectangle (plaque), millimetres. */
  readonly width: number;
  readonly height: number;
  readonly body: number;
  readonly cornerRadius: number;
  /** Hanger hole (tag only): diameter and centre distance from the top edge. */
  readonly holeDiameter: number;
  readonly holeFromTop: number;
  /** NFC pocket for a round NTAG213 sticker; its top is covered by `pocketCover` of plastic. */
  readonly pocketDiameter: number;
  readonly pocketDepth: number;
  readonly pocketCover: number;
  /** QR code: side length including a two-module quiet zone, centre, and relief height. */
  readonly qrSide: number;
  readonly qrCentre: readonly [number, number];
  readonly relief: number;
}

export const smartTagSpecs: Record<"tag" | "plaque", SmartTagSpec> = {
  tag: {
    kind: "tag",
    width: 38,
    height: 46,
    body: 3.2,
    cornerRadius: 0,
    holeDiameter: 4.5,
    holeFromTop: 4.5,
    pocketDiameter: 26,
    pocketDepth: 0.6,
    pocketCover: 0.84,
    qrSide: 26,
    qrCentre: [19, 27],
    relief: 0.6,
  },
  plaque: {
    kind: "plaque",
    width: 100,
    height: 70,
    body: 5,
    cornerRadius: 6,
    holeDiameter: 0,
    holeFromTop: 0,
    pocketDiameter: 26,
    pocketDepth: 0.6,
    pocketCover: 1.2,
    qrSide: 40,
    qrCentre: [72, 35],
    relief: 0.6,
  },
};

type Interval = [number, number];
type Vec = [number, number, number];

export function qrMatrix(url: string): boolean[][] {
  const code = QRCode.create(url, { errorCorrectionLevel: "M" });
  const size = code.modules.size;
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => !!code.modules.get(row, column)),
  );
}

export function buildSmartTag(spec: SmartTagSpec, url: string) {
  const matrix = qrMatrix(url);
  const modules = matrix.length + 4; // two-module quiet zone on each side
  const moduleMm = spec.qrSide / modules;
  const cell = moduleMm / 3;
  const columns = Math.ceil(spec.width / cell),
    rows = Math.ceil(spec.height / cell);
  const qrLeft = spec.qrCentre[0] - spec.qrSide / 2,
    qrTop = spec.qrCentre[1] - spec.qrSide / 2;
  const pocketBottom = spec.body - spec.pocketCover - spec.pocketDepth;
  const pocketTop = spec.body - spec.pocketCover;
  const inside = (x: number, y: number) => {
    if (spec.kind === "tag") {
      const r = spec.width / 2;
      const disc = Math.hypot(x - r, y - (spec.height - r)) <= r;
      const tabWidth = 12;
      const tab =
        y >= spec.holeFromTop - tabWidth / 2 &&
        y <= spec.height - r &&
        Math.abs(x - r) <= tabWidth / 2 &&
        (y >= spec.holeFromTop || Math.hypot(x - r, y - spec.holeFromTop) <= tabWidth / 2);
      const hole = Math.hypot(x - r, y - spec.holeFromTop) <= spec.holeDiameter / 2;
      return (disc || tab) && !hole;
    }
    const c = spec.cornerRadius;
    const dx = Math.max(c - x, 0, x - (spec.width - c)),
      dy = Math.max(c - y, 0, y - (spec.height - c));
    return x >= 0 && x <= spec.width && y >= 0 && y <= spec.height && Math.hypot(dx, dy) <= c;
  };
  const pocketCentre: [number, number] =
    spec.kind === "tag" ? [spec.width / 2, spec.height - spec.width / 2] : spec.qrCentre.slice() as [number, number];
  const raised = (x: number, y: number) => {
    const column = Math.floor((x - qrLeft) / moduleMm) - 2,
      row = Math.floor((y - qrTop) / moduleMm) - 2;
    return matrix[row]?.[column] === true;
  };
  const intervals = (i: number, j: number): Interval[] => {
    const x = (i + 0.5) * cell,
      y = (j + 0.5) * cell;
    if (i < 0 || j < 0 || i >= columns || j >= rows || !inside(x, y)) return [];
    const top = spec.body + (raised(x, y) ? spec.relief : 0);
    return Math.hypot(x - pocketCentre[0], y - pocketCentre[1]) <= spec.pocketDiameter / 2
      ? [
          [0, pocketBottom],
          [pocketTop, top],
        ]
      : [[0, top]];
  };
  const triangles: number[] = [];
  const quad = (a: Vec, b: Vec, c: Vec, d: Vec) => triangles.push(...a, ...b, ...c, ...a, ...c, ...d);
  const minus = (own: Interval[], other: Interval[]): Interval[] => {
    let parts = own.map((part) => [...part] as Interval);
    for (const [low, high] of other)
      parts = parts.flatMap(([a, b]) =>
        [
          [a, Math.min(b, low)] as Interval,
          [Math.max(a, high), b] as Interval,
        ].filter(([p, q]) => q - p > 1e-9),
      );
    return parts;
  };
  // y grows away from the viewer's top edge; flip it so the model reads correctly from above.
  const P = (i: number, j: number, z: number): Vec => [i * cell, (rows - j) * cell, z];
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const own = intervals(i, j);
      if (!own.length) continue;
      for (const [low, high] of own) {
        quad(P(i, j, low), P(i, j + 1, low), P(i + 1, j + 1, low), P(i + 1, j, low)); // facing down
        quad(P(i, j, high), P(i + 1, j, high), P(i + 1, j + 1, high), P(i, j + 1, high)); // facing up
      }
      const sides: [number, number, (a: number, b: number) => [Vec, Vec, Vec, Vec]][] = [
        [i + 1, j, (a, b) => [P(i + 1, j, a), P(i + 1, j, b), P(i + 1, j + 1, b), P(i + 1, j + 1, a)]],
        [i - 1, j, (a, b) => [P(i, j + 1, a), P(i, j + 1, b), P(i, j, b), P(i, j, a)]],
        [i, j + 1, (a, b) => [P(i + 1, j + 1, a), P(i + 1, j + 1, b), P(i, j + 1, b), P(i, j + 1, a)]],
        [i, j - 1, (a, b) => [P(i, j, a), P(i, j, b), P(i + 1, j, b), P(i + 1, j, a)]],
      ];
      for (const [ni, nj, wall] of sides)
        for (const [a, b] of minus(own, intervals(ni, nj))) quad(...wall(a, b));
    }
  return {
    triangles,
    facts: {
      kind: spec.kind,
      outlineMm: [spec.width, spec.height],
      bodyMm: spec.body,
      totalHeightMm: spec.body + spec.relief,
      qr: { modules: matrix.length, moduleMm: Number(moduleMm.toFixed(3)), sideMm: spec.qrSide, errorCorrection: "M" },
      nfcPocket: { diameterMm: spec.pocketDiameter, depthMm: spec.pocketDepth, coverMm: spec.pocketCover },
      pauseAtMm: Number(pocketTop.toFixed(3)),
      colourChangeAtMm: spec.body,
      gridMm: Number(cell.toFixed(4)),
    },
  };
}

export function toStl(triangles: readonly number[], header: string): Buffer {
  const count = triangles.length / 9;
  const buffer = Buffer.alloc(84 + count * 50);
  buffer.write(header.slice(0, 79), 0, "ascii");
  buffer.writeUInt32LE(count, 80);
  for (let t = 0; t < count; t++) {
    const v = triangles.slice(t * 9, t * 9 + 9);
    const u = [v[3]! - v[0]!, v[4]! - v[1]!, v[5]! - v[2]!];
    const w = [v[6]! - v[0]!, v[7]! - v[1]!, v[8]! - v[2]!];
    const n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
    const length = Math.hypot(n[0]!, n[1]!, n[2]!) || 1;
    [...n.map((value) => value / length), ...v].forEach((value, index) =>
      buffer.writeFloatLE(value, 84 + t * 50 + index * 4),
    );
  }
  return buffer;
}

if (process.argv[1] && path.basename(process.argv[1]).startsWith("generate")) {
  const argument = (name: string) => {
    const index = process.argv.indexOf(name);
    return index === -1 ? undefined : process.argv[index + 1];
  };
  const kind = argument("--kind");
  const url = argument("--url");
  const out = argument("--out");
  if ((kind !== "tag" && kind !== "plaque") || !url?.startsWith("https://") || !out)
    throw new Error("Use --kind tag|plaque --url <https address> --out <dir>");
  const { triangles, facts } = buildSmartTag(smartTagSpecs[kind], url);
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, `${kind}.stl`), toStl(triangles, `omnitechs smart ${kind}`)); 
  writeFileSync(path.join(out, `${kind}.geometry.json`), JSON.stringify({ url, ...facts, triangles: triangles.length / 9 }, null, 2) + "\n");
  console.log(kind, triangles.length / 9, "triangles", JSON.stringify(facts.qr));
}
