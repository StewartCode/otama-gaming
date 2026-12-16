uniform float time;
uniform float aspect;
uniform vec2 center;
varying vec2 vUv;

const float BANDS = 5.0;

void main() {
    float distance = length((vUv - center) * vec2(aspect, 1.0));

    // Rings travelling outwards from Otama, from 0.0 to 1.0
    float wave = 0.5 + 0.5 * sin(distance * 10.0 - time);

    // Cut the wave into flat bands, softening each edge by about a pixel
    float scaled = wave * BANDS;
    float edge = max(fwidth(scaled), 0.0001);
    float band = floor(scaled) + smoothstep(1.0 - edge, 1.0, fract(scaled));
    band = min(band / (BANDS - 1.0), 1.0);

    // Create color bands
    vec3 color = vec3(1.0, 0.27, 0.27); // Base red color
    color += vec3(0.1, 0.2, 0.3) * (band * 2.0 - 1.0);

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
