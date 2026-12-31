import { screenProgram } from './screen.js';
import fragment from './eclipse.glsl?raw';

export function createDisk(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false });
  if (!gl) return;
  const program = screenProgram(gl, fragment);
  const elapsed = gl.getUniformLocation(program, 'elapsed');
  const look = gl.getUniformLocation(program, 'look');

  // Seed the grain so the first frame also matches the static poster.
  const noise = new Uint8Array(256 * 256);
  let seed = 42;
  for (let i = 0; i < noise.length; i++) {
    seed = (seed * 16807) % 2147483647;
    noise[i] = seed % 256;
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, noise);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  return (seconds, x, y) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(elapsed, seconds);
    gl.uniform2f(look, x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
