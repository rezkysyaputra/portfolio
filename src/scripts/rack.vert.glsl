#version 300 es
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 color;
layout(location = 3) in vec3 material;
uniform vec2 look;
uniform float travel, time, height;
out vec3 local, view, n, paint;
out vec2 panel;
flat out int surface;
out float phase;

mat2 rotate(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c);
}
void main() {
  local = position;
  panel = abs(normal.y) > .9 ? position.xz : abs(normal.x) > .9 ? position.zy : position.xy;
  vec3 p = position;
  p.y += material.y * travel * .93;
  n = normal;
  mat2 yaw = rotate(.56 + look.x*.16 + sin(time*.5)*.032 - travel*.46);
  mat2 pitch = rotate(.32 - look.y*.105 + sin(time*.38)*.024 + travel*.24);
  p.xz = yaw * p.xz;
  n.xz = yaw * n.xz;
  p.yz = pitch * p.yz;
  n.yz = pitch * n.yz;
  p.y += .24 + sin(time*1.15)*.05;
  float camera = 20.;
  view = vec3(-p.xy,camera-p.z);
  float scale = 1. - .16*travel + .045*min(0.,look.y);
  gl_Position = vec4(p.xy*vec2(3.80,4.75)*scale, -p.z*1.5, view.z);
  if (material.x >= 5.) gl_Position.z -= .6;
  paint = color / 255.;
  surface = int(material.x);
  phase = material.z;
  gl_PointSize = height * (surface == 5 ? .068 : .092) * camera / view.z;
}
