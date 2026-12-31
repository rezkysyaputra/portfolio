#version 300 es
precision highp float;
in vec3 local, view, n, paint;
in vec2 panel;
in float phase;
flat in int surface;
uniform float time;
uniform sampler2D engraving;
out vec4 outputColor;

float grain(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(.06711056,.00583715)))) - .5;
}
float linkLight() {
  return step(.18, fract(sin(floor(time*4. + phase)*1.813 + phase)*425.71));
}
float pulse() {
  float pos = fract(phase*.63 - time*.32);
  float tail = 1. - smoothstep(.0, .19, pos);
  return tail*tail;
}
void main() {
  if (surface >= 5) {
    // Small additive halos only around the actual indicators and live fibers.
    float intensity = surface == 5 ? linkLight()*.52 : .025 + .39*pulse();
    vec2 uv = gl_PointCoord * 2. - 1.;
    outputColor = vec4(paint, intensity*exp(-dot(uv,uv)*6.));
    return;
  }
  if (surface == 2) {
    outputColor = vec4(paint * (.42 + 1.7*linkLight()),1.);
    return;
  }
  vec3 N = normalize(n), V = normalize(view);
  vec3 R = reflect(-V,N);
  float edge = pow(1.-clamp(dot(N,V),0.,1.), 3.);
  vec3 warm = vec3(1.,.63,.32);
  vec3 cold = vec3(.76,.86,1.);
  vec3 base = paint;
  if (surface == 1) {
    vec2 q = panel * 14.;
    float aa = clamp(max(fwidth(q.x),fwidth(q.y))*.43,.01,.27);
    q.x += mod(floor(q.y), 2.)*.5;
    float d = length(fract(q)-.5);
    base *= .14 + .86*smoothstep(.34-aa,.34+aa,d);
  }
  if (surface == 4 && N.y > .5) {
    vec2 uv = vec2(local.x/4.19+.5,(local.z-.89)/1.36+.5);
    base += texture(engraving, uv).rgb;
  }
  vec3 key = normalize(vec3(-.64, .76, .58));
  float shade = smoothstep(-5.,4.,local.x*.8-local.y*1.4);
  float occlusion = local.y < 1.9 && N.y > .65 ? .24 : 1.;
  vec3 result = base * (.31 + .92*max(dot(N,key),0.)) * (1. - .55*shade);
  result += cold * (.24*pow(max(dot(R,key),0.),9.) + .27*edge);
  // Warm strip lights on the side rails and brushed metal lid.
  float strip = exp(-abs(R.x-.91)*54.);
  float highlight = exp(-abs(local.x*.09 - local.z*.06 + R.x - .42)*9.);
  result += warm * (.48*strip + .31*highlight + .02) * min(1.,base.r*5.);
  float rim = exp(-abs(local.x + 1.8 + local.z*.61)*.72);
  result += vec3(.2,.19,.17) * max(0., N.y)*rim;
  result *= occlusion;
  // Reflected light from the fiber bundle on the front of the chassis.
  result += vec3(.18,.06,.008) * exp(-abs(local.y+.38)*1.6) * smoothstep(2.,2.45,local.z);
  if (surface == 3) {
    float gloss = pow(max(0.,dot(R,key)),10.);
    result = paint * (.72 + .28*dot(N,key)) + .32*gloss + warm*edge*.6;
    result += vec3(1.,.84,.55) * pulse();
  }
  result += grain(gl_FragCoord.xy)*.038;
  outputColor = vec4(result,1.);
}
