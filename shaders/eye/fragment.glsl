varying vec2 vUv;
uniform float aspectRatio;
uniform float blinkValue;


void main()
{


    vec2 center = vec2(0.5, 0.5);

    vec2 uv = vec2(vUv.x * 2.0 , vUv.y);
    
    float distance = length(uv - center);

    float edge = fwidth(distance);
    float pupil = smoothstep(0.13 - edge, 0.13 + edge, distance);

    float blink = uv.y -= (blinkValue + 0.2);

    blink = step(0.1, blink * -1.0);

    // The eyelid is the same blue as Otama
    vec3 color = mix(vec3(0.0, 0.6, 1.0), vec3(pupil), blink);

    gl_FragColor = vec4(color, 1.0);
}
