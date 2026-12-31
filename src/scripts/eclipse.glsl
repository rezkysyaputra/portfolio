#version 300 es
precision highp float;

in vec2 point;
out vec4 fragColor;
uniform sampler2D grain;
uniform float elapsed;
uniform vec2 look;

// Shear the gas by radius. Integer repeats around the disk hide the angular seam.
float plasma(float radius, float angle) {
  float layer = log(radius);
  float phase = angle - elapsed * .23 + 1.8 * layer + .28 * sin(3. * layer - elapsed * .39);
  vec2 uv = vec2(.5 * sin(phase) + .19 * cos(phase * 2.), layer);
  float eddy = texture(grain, uv * vec2(.0625, .16)).r - .5;
  uv.y += eddy * .038;
  float cloud = texture(grain, uv * vec2(.125, .46)).r;
  float wisps = texture(grain, uv * vec2(.25, 2.7)).r;
  float strands = texture(grain, uv * vec2(.03125, 1.3)).r;
  return exp2(2.05 * (cloud + wisps + strands + eddy - 1.5));
}

void main() {
  // Distances in units of the projected shadow radius.
  float tilt = .32 + look.x * .09;
  float slope = .085 + look.y * .047;
  float c = cos(tilt), s = sin(tilt);
  vec2 p = mat2(c, -s, s, c) * (point * vec2(5.4, 2.7));
  float r = max(length(p), .001);
  vec2 ray = p / r;
  float rim = abs(r - 1.);

  // Approximate the first intersection of a curved ray with the disk.
  // On the far side the extra deflection lifts the light above the shadow.
  vec2 arc = normalize(vec2(-ray.y, slope));
  float bend = 1. - arc.x;
  float disk = r * r / (r * arc.y + .193 * bend * bend);
  float angle = atan(arc.x, arc.y * ray.x);
  float nearSide = smoothstep(-.3, .1, -ray.y);
  float beam = 1. - .5 * ray.x;
  float edge = smoothstep(1.32, 1.52, disk);
  float emission = edge * (1.62 * exp(-1.23 * max(0., disk - 1.55)) + .65 * exp(-abs(disk - 1.5) * 24.));
  float flux = emission * plasma(max(1., disk), angle) * beam;
  flux *= mix(.84, 1.95, nearSide);

  // A compressed second image curls around the lower edge.
  float echo = r - 1.045 - max(0., -ray.y) * .049;
  float band = exp(-abs(echo) * 29.) * smoothstep(-.1, .54, -ray.y);
  flux += .52 * band * plasma(max(1., 2. + echo * 3.), atan(ray.y, ray.x)) * beam;
  flux += beam * (2.3 * exp(-rim * 190.) + .32 * exp(-rim * 40.));
  float haze = exp(-abs(p.y + .15) * 7. - abs(p.x) * .41);
  flux += .22 * exp(-rim * 6.) * beam + haze * .75;
  flux += .34 * exp(-abs(p.y + .14) * 18. - abs(p.x) * .18);

  vec3 light = vec3(2.1, .99, .32) * flux;
  light.gb += vec2(.28, .21) * flux * flux;
  vec3 color = 1. - exp(-light);
  float dust = texture(grain, gl_FragCoord.xy / 256.).r - .5;
  color += dust * min(.073, flux * .39);
  fragColor = vec4(color, 1.);
}
