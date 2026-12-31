import { chassis } from './chassis.js';
import vertex from './rack.vert.glsl?raw';
import fragment from './rack.frag.glsl?raw';

function labelTexture(gl) {
  const label = document.createElement('canvas');
  label.width = 1024;
  label.height = 320;
  const ctx = label.getContext('2d');
  ctx.fillStyle = '#ededed';
  ctx.font = 'bold 140px Space, Arial, sans-serif';
  const start = 276;
  ctx.fillText('rezz', start, 202);
  const split = start + ctx.measureText('rezz').width;
  ctx.fillStyle = '#ffae52';
  ctx.font = '140px Space, Arial, sans-serif';
  ctx.fillText('dev', split, 202);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, label);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  if (anisotropy) {
    const max = gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(max, 4));
  }
}

export function createRack(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  labelTexture(gl);
  const { mesh, lights } = chassis();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh.byteLength + lights.byteLength, gl.STATIC_DRAW);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh);
  gl.bufferSubData(gl.ARRAY_BUFFER, mesh.byteLength, lights);
  // Each vertex has four vec3 attributes, shared by the solid and light passes.
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 48, i * 12);
  }
  const [time, look, travel, height] = ['time', 'look', 'travel', 'height'].map(name =>
    gl.getUniformLocation(program, name),
  );
  const vertices = mesh.length / 12,
    points = lights.length / 12;
  gl.enable(gl.DEPTH_TEST);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return (seconds, x, y, progress) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(height, canvas.height);
    gl.uniform1f(time, seconds);
    gl.uniform2f(look, x, y);
    gl.uniform1f(travel, progress);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, vertices);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.drawArrays(gl.POINTS, vertices, points);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  };
}
