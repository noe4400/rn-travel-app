import {
  LAP_END_HEADING,
  planeAnchor,
  planeEndScale,
  planeHolePath,
  planeScaleAt,
  planeStartScale,
  type Point,
} from './planeHole';

function parsePath(d: string): Point[] {
  return d
    .replace('Z', '')
    .trim()
    .split(/[ML]/)
    .filter(Boolean)
    .map((pair) => {
      const [x, y] = pair.trim().split(' ').map(Number);
      return { x, y };
    });
}

/** Even-odd ray casting. */
function contains(polygon: Point[], p: Point): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

describe('planeHolePath', () => {
  it('places the plane at the anchor, scaled, with no rotation', () => {
    const points = parsePath(planeHolePath({ x: 100, y: 200 }, 0, 2));

    expect(points).toEqual([
      { x: 118, y: 200 }, // nose
      { x: 88, y: 212 }, // wing
      { x: 95, y: 200 }, // notch
      { x: 88, y: 188 }, // wing
    ]);
  });

  it('turns the nose with the heading', () => {
    const [nose] = parsePath(planeHolePath({ x: 0, y: 0 }, Math.PI / 2, 1));

    expect(nose.x).toBeCloseTo(0, 1);
    expect(nose.y).toBeCloseTo(9, 1);
  });

  it('is a closed path', () => {
    expect(planeHolePath({ x: 0, y: 0 }, 0, 1).endsWith('Z')).toBe(true);
  });
});

describe('planeScaleAt', () => {
  it('runs from the start scale to the end scale', () => {
    expect(planeScaleAt(0, 0.4, 400)).toBeCloseTo(0.4);
    expect(planeScaleAt(1, 0.4, 400)).toBeCloseTo(400);
  });

  it('grows at a constant rate', () => {
    const a = planeScaleAt(0.25, 1, 10000);
    const b = planeScaleAt(0.5, 1, 10000);
    const c = planeScaleAt(0.75, 1, 10000);
    expect(b / a).toBeCloseTo(c / b);
  });
});

describe('planeAnchor and planeStartScale', () => {
  it('puts the plane where the Rive plane ends its lap, relative to the globe', () => {
    const anchor = planeAnchor({ x: 300, y: 500 }, 200);

    expect(anchor.x).toBeCloseTo(300 - 13.92);
    expect(anchor.y).toBeCloseTo(500 - 28.81);
  });

  it('scales the anchor offset with the size of the Rive view', () => {
    const anchor = planeAnchor({ x: 0, y: 0 }, 100);

    expect(anchor.x).toBeCloseTo(-13.92 / 2);
    expect(anchor.y).toBeCloseTo(-28.81 / 2);
  });

  it('starts at the size of the Rive plane (0.75 of its drawn size)', () => {
    expect(planeStartScale(200)).toBeCloseTo(0.75);
    expect(planeStartScale(110)).toBeCloseTo(0.4125);
  });
});

describe('the finished reveal', () => {
  const screens = [
    { width: 393, height: 852 }, // iPhone
    { width: 320, height: 568 }, // small phone
    { width: 430, height: 932 }, // large phone
    { width: 834, height: 1194 }, // tablet
  ];

  it.each(screens)('covers the whole $width x $height screen wherever the globe is', ({ width, height }) => {
    const scale = planeEndScale(width, height);
    // The globe sits near the centre in the design, but cover a generous range of positions.
    const centres = [0.2, 0.5, 0.8].flatMap((fx) => [0.2, 0.5, 0.8].map((fy) => ({ x: width * fx, y: height * fy })));

    for (const centre of centres) {
      const anchor = planeAnchor(centre, 110);
      const polygon = parsePath(planeHolePath(anchor, LAP_END_HEADING, scale));
      const corners = [
        { x: 0, y: 0 },
        { x: width, y: 0 },
        { x: 0, y: height },
        { x: width, y: height },
        { x: width / 2, y: height / 2 },
      ];
      for (const corner of corners) {
        expect(contains(polygon, corner)).toBe(true);
      }
    }
  });
});
