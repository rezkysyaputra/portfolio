#version 300 es
precision highp float;
// Orthographic rays look down the z axis. Ring and sphere intersections are
// compared in camera space, so dragging the axis changes both shadows.
in vec2 point;
out vec4 fragColor;
uniform sampler2D surfaceMap;
uniform sampler2D ice;
uniform int planet;
uniform float spin;
uniform float tilt;
uniform float roll;
uniform float clockTime;
uniform float zoom;

const float TAU = 6.2831853;
const vec3 sun = vec3(-.776, .616, .138);
const vec3 warm = vec3(1., .79, .52);
const vec3 cold = vec3(.42, .65, 1.);

vec2 latlong(vec3 n) {
  return vec2(.5 + atan(n.x, n.z) / TAU + spin,
              .5 + asin(clamp(n.y, -1., 1.)) * 2. / TAU);
}

float iceAt(float r) {
  // Slightly bias towards detail while filtering subpixel bands.
  return textureLod(ice, vec2(clamp((r - 1.19) / .96, 0., 1.), .5), 2.25).r;
}

void main() {
  vec2 p = point * vec2(2.5, 1.75) / zoom;
  bool saturn = planet == 0;
  bool earth = planet == 1;
  float radius = saturn ? 1. : 1.11;
  vec3 axis = vec3(-sin(roll) * cos(tilt), cos(roll) * cos(tilt), sin(tilt));
  vec3 east = vec3(cos(roll), sin(roll), 0.);
  vec3 pole = cross(east, axis);
  vec3 atmosphere = saturn ? warm : (earth ? cold : vec3(1., .47, .23));

  float d = length(p) / radius;
  float z = sqrt(max(0., 1. - d*d));
  vec3 n = vec3(p / radius, z);
  float facing = dot(n, sun);
  float distanceToEdge = max(d - 1., 0.);
  float rimLight = pow(max(0., dot(normalize(n), sun)), 3.);
  vec3 color = vec3(0.);
  float alpha = 0.;
  if (d < 1.) {
    vec2 uv = latlong(vec3(dot(n, east), dot(n, axis), dot(n, pole)));
    vec3 albedo = texture(surfaceMap, uv).rgb;
    if (saturn) albedo = clamp((albedo - .52) * 1.38 + .51, .065, 1.);
    float light = .75 * smoothstep(-.29, .60, facing) + .21 * max(facing,0.);
    vec3 ambient = vec3(.026, .037, .063) + vec3(.06, .068, .092) * (1. - z);
    color = albedo * (ambient + light * vec3(1.11, 1.095, 1.075));
    // Atmospheric transmission and twilight along the terminator.
    color += albedo * atmosphere * .052 * exp(-abs(facing) * 5.);
    color += mix(cold, atmosphere, smoothstep(-.3,.1,facing)) *
             pow(1. - z, 3.) * (.18 + .47 * light);
    if (saturn) {
      float t = -dot(n, axis) / dot(sun, axis);
      float ringShadow = iceAt(length(n + t * sun));
      if (t > 0.) color *= 1. - .81 * ringShadow;
    } else if (earth) {
      float cities = smoothstep(.61, .96, albedo.r) * smoothstep(.16, .52, albedo.r-albedo.b);
      color += warm * cities * (1. - light);
      color += cold * light * pow(1. - z, 1.65) * .57;
    }
    alpha = 1.;
  } else {
    float haze = .65 * exp(-distanceToEdge * 68.) + .23 * exp(-distanceToEdge * 12.);
    alpha = haze * (rimLight + .1);
    color = mix(cold, atmosphere, rimLight);
  }

  // Saturn casts a tapered shadow onto the far side of the rings.
  if (saturn) {
    float ringZ = -dot(p, axis.xy) / axis.z;
    vec3 pos = vec3(p, ringZ);
    float r = length(pos);
    if ((d >= 1. || ringZ > z) && r > 1.19 && r < 2.15) {
      float density = iceAt(r);
      float sunDistance = dot(pos, sun);
      float shadow = sunDistance < 0. ? smoothstep(.95, 1.04, length(pos - sunDistance * sun)) : 1.;
      vec3 tint = mix(vec3(.63,.59,.56),vec3(1.,.91,.79),density);
      vec3 ring = tint * (.48 + .59 * density) * mix(vec3(.12,.135,.18),vec3(1.),shadow);
      float opacity = min(1., density * 1.53);
      float a = mix(alpha, 1., opacity);
      color = mix(color * alpha, ring, opacity) / max(a,.0001);
      alpha = a;
    }
  }

  // A rocky satellite follows an inclined orbit in front of and behind the globe.
  float angle = clockTime * .061 + 2.75;
  vec3 moon = vec3(1.46*cos(angle), .71 + .53*sin(angle), 1.45*sin(angle));
  vec2 m = (p - moon.xy) / .054;
  float md = dot(m,m);
  if (md < 1. && (moon.z > 0. || d > 1.)) {
    vec3 normal = vec3(m, sqrt(1.-md));
    vec3 rock = texture(surfaceMap, latlong(normal) * .34 + .26).rgb;
    float grain = .8 + .32 * fract(sin(dot(floor(m * 28.), vec2(127.1,311.7))) * 43758.54);
    float value = (.45 + rock.g * .55) * grain * (.09 + max(0.,dot(normal,sun)));
    color = vec3(value) * vec3(.93,.92,.87) + vec3(.018,.02,.034);
    alpha = 1.;
  }

  // Sun grazing the limb.
  vec2 offset = p - normalize(sun.xy) * radius * 1.004;
  float flare = .30 * exp(-length(offset) * 10.) + 1.9 * exp(-length(offset) * 58.);
  flare += .17 * exp(-abs(offset.y) * 340. - abs(offset.x) * 4.);
  vec3 lightColor = mix(atmosphere, vec3(1.), .46);
  vec3 premultiplied = color * alpha + flare * lightColor;
  alpha = clamp(alpha + flare, 0., 1.);
  fragColor = vec4(premultiplied / max(.0001, alpha), alpha);
}
