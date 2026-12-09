// Dot grid for the Europe map, computed once per build from Natural Earth data (world-atlas, public domain).
import { geoAzimuthalEqualArea, geoBounds, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

// ISO 3166-1 numeric codes of the 27 EU member states.
const EU = new Set(['040', '056', '100', '191', '196', '203', '208', '233', '246', '250', '276', '300', '348', '372', '380', '428', '440', '442', '470', '528', '616', '620', '642', '703', '705', '724', '752']);

export const W = 760;
export const H = 680;
const STEP = 11;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const all = (feature(world as any, (world as any).objects.countries) as any).features as any[];
const countries = all
  .map((f) => ({ f, eu: EU.has(String(f.id)), b: geoBounds(f) }))
  .filter(({ b }) => b[1][0] > -30 && b[0][0] < 50 && b[1][1] > 30 && b[0][1] < 75);
const projection = geoAzimuthalEqualArea().rotate([-12, -52]).scale(1080).translate([W / 2, H / 2 + 20]);

export type Dot = { x: number; y: number; eu: boolean };
export const dots: Dot[] = [];
for (let y = STEP / 2; y < H; y += STEP) {
  for (let x = STEP / 2; x < W; x += STEP) {
    const ll = projection.invert?.([x, y]);
    if (!ll) continue;
    const [lon, lat] = ll;
    if (lon < -26 || lon > 45 || lat < 33 || lat > 72) continue;
    const hit = countries.find(({ f, b }) => (b[0][0] > b[1][0] || (lon >= b[0][0] && lon <= b[1][0])) && lat >= b[0][1] && lat <= b[1][1] && geoContains(f, [lon, lat]));
    if (hit) dots.push({ x, y, eu: hit.eu });
  }
}
export const berlin = projection([13.405, 52.52]) ?? [W / 2, H / 2];
