import fragmentShader from './planet.glsl?raw';

// A radial density profile leaves a wide gap between the A and B rings
// and thinner dust bands on either side. Both ring and shadow sample it.
function ringTexture() {
  const size = 2048;
  const data = new Uint8Array(size);
  let seed = 42;
  for (let i = 1; i < size - 1; i++) {
    seed = (seed * 16807) % 2147483647;
    const r = i / size;
    let density = 0;
    if (r < .27) density = .16 * r / .27;
    else if (r < .675) density = .49 + .42 * r;
    else if (r < .724) density = .095;
    else if (r < .916) density = .59;
    else if (r < .929) density = .092;
    else if (r < .972) density = .45;
    else if (r > .992 && r < .997) density = .38;
    const variation = .23 * Math.sin(36*r) + .11 * Math.sin(173*r) +
      .11 * Math.cos(372*r) + .08 * Math.cos(710*r) + .38 * (seed/2147483647 - .5);
    data[i] = Math.min(255, density * (1 + variation) * 255);
  }
  return data;
}

export async function initPlanet(canvas, initial) {
  const gl = canvas.getContext('webgl2');
  const program = gl.createProgram();
  function attach(type, code) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  // One triangle covers the viewport. The fragment shader intersects each
  // camera ray with the globe, its ring plane, and the orbiting moon.
  attach(gl.VERTEX_SHADER, `#version 300 es
    out vec2 point;
    void main() {
      point = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
      gl_Position = vec4(point, 0., 1.);
    }`);
  attach(gl.FRAGMENT_SHADER, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const uniform = key => gl.getUniformLocation(program, key);
  gl.uniform1i(uniform('ice'), 1);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  const rings = ringTexture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, rings.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, rings);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(uniform('surfaceMap'), 0);
  const maps = new Map();
  function load(index) {
    if (!maps.has(index)) {
      const image = new Image();
      image.src = '/' + ['saturn', 'world', 'mars'][index] + '.webp';
      maps.set(index, image.decode().then(() => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        return texture;
      }));
    }
    return maps.get(index);
  }
  const uniforms = {
    spin: initial === 1 ? .09 : 0, tilt: .29, roll: initial ? -.18 : .42, zoom: 1, clockTime: 0,
  };
  const locations = Object.keys(uniforms).map(key => [key, uniform(key)]);
  const planet = uniform('planet');
  let surface = await load(initial);
  gl.uniform1i(planet, initial);
  let dragging = false;
  let visible = true;
  let frame, last = 0;
  let rotation = uniforms.spin, axis = uniforms.tilt, angle = uniforms.roll;
  let selection = initial;
  let start;
  const paused = () => document.body.classList.contains('paused');

  function paint() {
    gl.bindTexture(gl.TEXTURE_2D, surface);
    for (const [key, location] of locations) gl.uniform1f(location, uniforms[key]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000/32) return;
    const dt = Math.min(.06, (now - last) / 1000);
    last = now;
    const u = uniforms;
    const ease = 1 - Math.exp(-dt * 10);
    if (!dragging) {
      u.clockTime += dt;
      rotation += dt * .009;
    }
    u.spin += (rotation - u.spin) * ease;
    u.tilt += (axis + .024 * Math.sin(u.clockTime * .26) - u.tilt) * ease;
    u.roll += (angle + .028 * Math.sin(u.clockTime * .18) - u.roll) * ease;
    u.zoom += (1 - u.zoom) * ease;
    paint();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (!paused()) frame = requestAnimationFrame(tick);
    else {
      uniforms.spin = rotation;
      uniforms.tilt = axis;
      uniforms.roll = angle;
      uniforms.zoom = 1;
      paint();
    }
  }
  function resize() {
    canvas.width = Math.min(1680, canvas.clientWidth * Math.min(1.6, devicePixelRatio));
    canvas.height = Math.round(canvas.width * .7);
    gl.viewport(0, 0, canvas.width, canvas.height);
    paint();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('motionchange', sync);

  const handle = canvas.parentElement;
  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    start = {x: event.clientX, y: event.clientY, rotation, angle, axis};
    dragging = true;
  });
  handle.addEventListener('pointermove', event => {
    if (!dragging || !event.isPrimary) return;
    const dx = (event.clientX - start.x) / handle.clientWidth;
    const dy = (event.clientY - start.y) / handle.clientWidth;
    rotation = start.rotation - dx;
    axis = Math.max(.1, Math.min(.52, start.axis + dy * 1.45));
    angle = Math.max(-.45, Math.min(.51, start.angle - dx * .26));
    if (paused()) sync();
  });
  handle.addEventListener('lostpointercapture', () => { dragging = false; });
  handle.addEventListener('keydown', event => {
    if (!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      axis = Math.max(.1, Math.min(.52, axis + (event.key === 'ArrowUp' ? -.05 : .05)));
    } else {
      rotation += event.key === 'ArrowRight' ? .06 : -.06;
    }
    sync();
  });
  sync();
  return async index => {
    selection = index;
    const map = await load(index);
    if (selection !== index) return;
    gl.uniform1i(planet, index);
    surface = map;
    rotation = uniforms.spin = index === 1 ? .09 : 0;
    axis = .29;
    angle = index === 0 ? .42 : -.18;
    uniforms.roll = angle;
    uniforms.tilt = axis;
    uniforms.zoom = paused() ? 1 : .87;
    paint();
  };
}
