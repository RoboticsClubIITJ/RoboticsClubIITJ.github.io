/**
 * Logo geometry, traced from the club's 280×280 logo image. Units are that image's pixels.
 * Everything on the site that looks like a gear, slab or robot is drawn from these numbers.
 */
export const COLORS = { black: '#000000', white: '#ffffff', blue: '#0089d5', yellow: '#ffe600' } as const;

export const GEAR = { cx: 157.2, cy: 154.45, teeth: 8, tip: 27.1, root: 21.4, hub: 16.4, pitch: 24.25, rest: 5.6 };

/** Teeth of the logo's gear as a share of one tooth pitch (half widths). */
const BASE_HALF = 12.4 / 45;
const TIP_HALF = 6.4 / 45;

/** Radii of a gear with `teeth` teeth cut to the same tooth size as the logo's, in logo units. */
export function gearRadii(teeth: number) {
  const pitch = (GEAR.pitch / GEAR.teeth) * teeth;
  const root = pitch - (GEAR.pitch - GEAR.root);
  return { pitch, root, tip: pitch + (GEAR.tip - GEAR.pitch), hub: root * (GEAR.hub / GEAR.root) };
}

/** Outline of a gear, one tooth centred on `rest` degrees. */
export function gearPath(teeth: number = GEAR.teeth, cx = 0, cy = 0, rest = 0) {
  const { tip, root } = gearRadii(teeth);
  const step = 360 / teeth;
  const pts: string[] = [];
  for (let k = 0; k < teeth; k++) {
    for (const [offset, r] of [[-BASE_HALF, root], [-TIP_HALF, tip], [TIP_HALF, tip], [BASE_HALF, root]]) {
      const a = ((rest + (k + offset) * step) * Math.PI) / 180;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
  }
  return `M${pts.join('L')}Z`;
}

export const LOGO_VIEWBOX = '1.5 96.5 278.5 87.5';

export const B_PATH =
  'M99.6 97.3H126C137.8 97.3 145.9 105.4 145.9 115.6C145.9 124 140.2 129.4 130.6 131.8H137C147.5 131.8 154 143 154 155.5C154 164 151.6 170.8 148.2 174.4C143 180 137 183.25 128.5 183.25H103.5C96 183.25 90.9 176.8 90.9 168.5V106.5C90.9 101 94.4 97.3 99.6 97.3Z';
export const T_PATH =
  'M163.9 107.7H184.9V123.8H200.9V135.8H184.9V161.5C184.9 167.4 188.4 170.2 194.6 170.2C197 170.2 199.3 169.6 200.9 169.1V181.6C198 182.7 195.5 183.2 191.5 183.2H182C172.5 183 163.9 175 163.9 161V135.8H152.3V123.8H163.9Z';
export const HEAD_PATH =
  'M107.8 106.15H116.4C122.5 106.15 126.1 110 126.1 117.5C126.1 125 122.5 128.95 115.5 128.95H108.8C102 128.95 98.4 124.5 98.4 117.5C98.4 110 101.8 106.15 107.8 106.15Z';
export const BODY_PATH =
  'M108.2 131.55H116C123.2 131.55 127.1 135.8 127.1 143.3C127.1 156 121.5 173.9 112.2 173.9C103 173.9 97.15 156.5 97.15 143.5C97.15 136 101 131.55 108.2 131.55Z';
export const VISOR_PATH =
  'M103.3 113.2C106 113.1 108.5 114.9 112.3 114.9C116 114.9 118.3 113.1 121 113.2C123 113.3 123.8 114.6 123.8 117.6C123.8 124 119.5 127.25 113.5 127.25H111C105 127.25 100.7 124 100.7 117.8C100.7 114.6 101.3 113.3 103.3 113.2Z';
/** Left eye. The right eye is this mirrored about x = 112. */
export const EYE_PATH =
  'M105.3 117C106.4 117 106.9 117.9 108.3 118C109.5 118.1 110 118.3 110 119.4C110 120.5 109.6 121 108.6 121C106.6 121 103.95 120.6 103.95 118.6C103.95 117.6 104.4 117 105.3 117Z';
export const O_PATH =
  'M67.6 132.25C79.5 132.25 89 143 89 157.75C89 172.5 79.5 183.25 67.6 183.25C55.8 183.25 46.25 172.5 46.25 157.75C46.25 143 55.8 132.25 67.6 132.25ZM67.5 137.1C57.8 137.1 49.9 146 49.9 158.05C49.9 170 57.8 179 67.5 179C77.2 179 85.1 170 85.1 158.05C85.1 146 77.2 137.1 67.5 137.1Z';
/** Thin typewriter letters: [stroke width, path, butt ends?] */
type Stroke = [number, string, boolean?];
export const R_STROKES: Stroke[] = [
  [4.5, 'M4.5 121.6H29C37.5 121.6 42.5 129.5 42.5 137C42.5 145.5 35.5 152.4 26 152.4H12.5'],
  [3.8, 'M11.7 121.6V181.2', true],
  [4.3, 'M4.5 181.2H20.6'],
  [4.3, 'M28.6 152.8C35.8 157.4 41 168 46.9 181.2H51.2'],
];
export const I_STROKES: Stroke[] = [
  [4.6, 'M208.4 137.6H220'],
  [3.9, 'M221.95 135.3V180', true],
  [4.6, 'M204.9 180.4H238.9'],
  [5.6, 'M220.9 111.7V123.7', true],
];
export const C_STROKES: Stroke[] = [
  [3.7, 'M275 136V148.8'],
  [4.4, 'M274.2 145C271.5 137.5 265.5 134.75 259.2 134.75C247.5 134.75 239.1 145 239.1 158C239.1 171 247.5 180.9 259.3 180.9C266.5 180.9 272.5 177.2 276.8 171.7'],
];
