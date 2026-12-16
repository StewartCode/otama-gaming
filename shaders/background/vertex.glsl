varying vec2 vUv;

void main() {
    vUv = uv;

    // The plane is 2x2, so its corners are already the corners of the screen
    gl_Position = vec4(position.xy, 1.0, 1.0);
}
