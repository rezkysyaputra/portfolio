// Rack coordinates use +Y up and +Z out of the front panel.
const steel = [69, 74, 82],
  graphite = [34, 38, 44],
  black = [10, 12, 16];
const silver = [163, 168, 174],
  copper = [255, 156, 65],
  amber = [255, 94, 11];
const green = [108, 241, 178];
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const unit = v => {
  const length = Math.hypot(...v);
  return v.map(n => n / length);
};
const add = (a, b, scale = 1) => a.map((n, i) => n + scale * b[i]);
const circle = (i, segments) => [
  Math.cos((i * 2 * Math.PI) / segments),
  Math.sin((i * 2 * Math.PI) / segments),
  0,
];

export function chassis() {
  const mesh = [],
    lights = [];
  let level;
  function face(corners, normal, color, surface = 0, phase = 0) {
    const order = corners.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3];
    for (const i of order) {
      const p = corners[i];
      mesh.push(
        p[0],
        p[1],
        p[2],
        normal[0],
        normal[1],
        normal[2],
        color[0],
        color[1],
        color[2],
        surface,
        level,
        phase,
      );
    }
  }
  // Six planes with a chamfer along each edge to catch the strip lights.
  function box(x, y, z, w, h, d, color, bevel = 0, surface = 0) {
    const size = [w / 2, h / 2, d / 2];
    const signs = [-1, 1];
    for (let axis = 0; axis < 3; axis++) {
      const point = (a, b, c) => {
        const p = [x, y, z];
        p[axis] += a;
        p[(axis + 1) % 3] += b;
        p[(axis + 2) % 3] += c;
        return p;
      };
      const a = size[axis],
        b = size[(axis + 1) % 3],
        c = size[(axis + 2) % 3];
      for (const sign of signs) {
        const normal = [0, 0, 0];
        normal[axis] = sign;
        const plane = (u, v) => point(sign * a, u * (b - bevel), v * (c - bevel));
        face([plane(-1, -1), plane(1, -1), plane(1, 1), plane(-1, 1)], normal, color, surface);
        if (!bevel) continue;
        for (const side of signs) {
          const edge = t => point(sign * (a - bevel), side * b, t * (c - bevel));
          const n = [...normal];
          n[(axis + 1) % 3] = side;
          face([plane(side, -1), edge(-1), edge(1), plane(side, 1)], unit(n), color);
        }
      }
    }
  }

  function socket(x, y, z, r, d, color) {
    const front = [x, y, z + d];
    for (let i = 0; i < 12; i++) {
      const a = circle(i, 12),
        b = circle(i + 1, 12);
      const p = add(front, a, r),
        q = add(front, b, r);
      face([p, q, add(q, [0, 0, -d]), add(p, [0, 0, -d])], unit(add(a, b)), color);
      face([p, q, front], [0, 0, 1], color);
    }
  }

  function led(x, y, z, color) {
    const phase = x * 11 + y * 17;
    face(
      [
        [x - 0.028, y - 0.015, z],
        [x + 0.028, y - 0.015, z],
        [x + 0.028, y + 0.015, z],
        [x - 0.028, y + 0.015, z],
      ],
      [0, 0, 1],
      color,
      2,
      phase,
    );
    lights.push(x, y, z + 0.01, 0, 0, 1, ...color, 5, level, phase);
  }

  // Each module is assigned its own height offset for the exploded view.
  const centers = [1.53, 0.48, -0.48, -1.53];
  const portX = i => (i - 8.5) * 0.306 + (i < 9 ? -0.08 : 0.08);
  centers.forEach((y, row) => {
    level = 1.5 - row;
    const h = row === 0 || row === 3 ? 1.0 : 0.78;
    const top = y + h / 2;
    box(0, y, 0, 6.24, h, 4.3, graphite, 0.045);
    box(0, y, 2.18, 6.3, h - 0.025, 0.18, steel, 0.035);
    box(0, y, 2.28, 5.96, h - 0.095, 0.06, black, 0.022);
    for (const sign of [-1, 1]) {
      // Steel mounting ears, recessed fasteners, side rails and cooling slots.
      box(sign * 3.18, y, 2.205, 0.35, h - 0.012, 0.19, steel, 0.032);
      for (const end of [-1, 1]) {
        const sy = y + end * (h / 2 - 0.165);
        socket(sign * 3.18, sy, 2.3, 0.095, 0.015, black);
        socket(sign * 3.18, sy, 2.315, 0.06, 0.02, silver);
        box(sign * 3.18, sy, 2.34, 0.065, 0.015, 0.01, black);
        box(sign * 3.125, sy, -0.05, 0.025, 0.032, 3.76, steel);
      }
      box(sign * 3.133, y, -0.35, 0.03, h - 0.45, 2.9, steel, 0, 1);
      for (let i = 0; i < 3; i++) box(sign * 3.135, y, 1.36 + i * 0.12, 0.035, h - 0.45, 0.06, black);
      box(sign * 2.84, top, 0.02, 0.032, 0.022, 3.75, steel);
      box(sign * 2.55, top, 0.06, 0.32, 0.015, 3.32, steel, 0, 1);
      for (const end of [-1, 1]) box(sign * 2.84, top + 0.01, end * 1.88, 0.09, 0.012, 0.09, silver);
    }
    if (row === 0) {
      // Vented lid, intake and recessed nameplate.
      for (let i = -2; i <= 2; i++) box(i * 0.87, top, -0.91, 0.78, 0.02, 1.4, steel, 0, 1);
      box(0, top, 0.89, 4.25, 0.025, 1.42, steel, 0.012);
      box(0, top + 0.012, 0.89, 4.19, 0.022, 1.36, graphite, 0, 4);
      box(-0.76, y, 2.31, 4.25, 0.68, 0.08, steel, 0.022, 1);
      box(2.14, y, 2.32, 1.34, 0.58, 0.12, graphite, 0.035);
      for (let i = 0; i < 9; i++) {
        box(1.665 + i * 0.113, y, 2.39, 0.064, 0.23, 0.035, black);
        led(1.665 + i * 0.113, y - 0.16, 2.39, i === 0 ? green : copper);
      }
    } else if (row === 3) {
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 1.46;
        box(x, y, 2.35, 1.41, 0.75, 0.14, steel, 0.035);
        box(x - 0.13, y, 2.43, 1.04, 0.56, 0.04, graphite, 0, 1);
        box(x + 0.51, y, 2.46, 0.24, 0.57, 0.11, black, 0.035);
        box(x + 0.51, y - 0.09, 2.515, 0.13, 0.24, 0.05, steel, 0.02);
        led(x + 0.51, y + 0.16, 2.53, i === 1 ? green : copper);
      }
    } else {
      box(0, y, 2.31, 5.88, 0.57, 0.06, graphite, 0.015);
      for (let i = 0; i < 18; i++) {
        const x = portX(i);
        box(x, y, 2.36, 0.29, 0.3, 0.08, silver, 0.012);
        box(x, y, 2.4, 0.247, 0.225, 0.015, black);
        box(x, y - 0.08, 2.412, 0.11, 0.1, 0.012, black);
        led(x - 0.084, y + 0.2, 2.35, i % 7 === 0 ? green : copper);
      }
    }
  });

  // Build rings along a cubic curve. The normal travels with the curve to
  // keep the fiber circular through bends and avoid a twist at the ends.
  function fiber(start, a, b, end, phase) {
    let previous;
    let up = [0, 1, 0];
    for (let j = 0; j <= 48; j++) {
      const t = j / 48,
        s = 1 - t;
      const p = start.map(
        (v, i) => s * s * s * v + 3 * s * s * t * a[i] + 3 * s * t * t * b[i] + t * t * t * end[i],
      );
      const tangent = unit(
        start.map((v, i) => s * s * (a[i] - v) + 2 * s * t * (b[i] - a[i]) + t * t * (end[i] - b[i])),
      );
      const right = unit(cross(tangent, up));
      up = cross(right, tangent);
      const ring = [];
      for (let i = 0; i < 10; i++) {
        const [x, y] = circle(i, 10);
        const n = add(
          right.map(v => v * x),
          up,
          y,
        );
        ring.push([...add(p, n, 0.033), ...n, ...amber, 3, 0.5 - t * t * (3 - 2 * t), t + phase]);
      }
      if (previous)
        for (let i = 0; i < 10; i++) {
          const k = (i + 1) % 10;
          mesh.push(...previous[i], ...ring[i], ...ring[k], ...previous[i], ...ring[k], ...previous[k]);
        }
      previous = ring;
      if (j % 2 === 0) lights.push(...p, 0, 0, 1, ...amber, 6, 0.5 - t * t * (3 - 2 * t), t + phase);
    }
  }
  function plug(i, row) {
    level = 1.5 - row;
    const x = portX(i),
      y = centers[row];
    box(x, y, 2.5, 0.208, 0.185, 0.25, steel, 0.02);
    box(x, y, 2.67, 0.168, 0.14, 0.2, copper, 0.022);
    socket(x, y, 2.77, 0.057, 0.11, amber);
    return [x, y, 2.88];
  }
  for (let i = 0; i < 6; i++) {
    const p = plug(1 + i, 1),
      q = plug(8 + i, 2);
    const reach = 4.65 - i * 0.19;
    fiber(p, [p[0], -0.26, reach], [q[0], -1.5 + i * 0.19, reach], q, i * 0.065);
  }
  for (let i = 0; i < 3; i++) {
    const p = plug(14 + i, 1),
      q = plug(14 + i, 2);
    fiber(p, [3.3 + i * 0.34, 1.38, 4.1], [3.4 + i * 0.32, -0.32, 3.88], q, 0.35 + i * 0.15);
  }
  return { mesh: new Float32Array(mesh), lights: new Float32Array(lights) };
}
