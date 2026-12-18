#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform float u_time;
uniform vec2  u_resolution;
uniform vec2  u_mouse;    // [0..1]
uniform float u_scroll;   // [0..1]
uniform float u_quality;  // 1.0 = High, 0.5 = Perf

// --- Helpers ---
mat2 rot2D(float a) {
    float s = sin(a), c = cos(a);
    return mat2(c, -s, s, c);
}

float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

float hash31(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
}

float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
            mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
            mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
        f.z
    );
}

float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 3; i++) {
        v += a * noise3(p);
        p = p * 2.07 + vec3(13.1, 7.7, 5.3);
        a *= 0.5;
    }
    return v;
}

// Veines de marbre fines et discrètes (pas de nuages boueux)
float marbleVeins(vec3 p) {
    float n = fbm(p * 1.4);
    float ridge = abs(sin((p.x * 1.8 + p.z * 1.2 + p.y * 0.9) + n * 4.2));
    float fineVein = pow(1.0 - smoothstep(0.0, 0.12, ridge), 2.0);
    return fineVein;
}

// --- SDF Primitives ---
float sdBox(vec3 p, vec3 b) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

// Pyramide inversée exacte (intersection de 5 demi-espaces normalisés)
// Sommet en (0, 0, 0) pointant vers -Y, base carrée à y = h de demi-largeur w
float sdInvertedPyramid(vec3 p, float w, float h) {
    vec2 n = normalize(vec2(h, -w));
    float dSides = dot(vec2(max(abs(p.x), abs(p.z)), p.y), n);
    float dTop = p.y - h;
    return max(dSides, dTop);
}

// Retourne vec2(distance, matID) : 1.0 = Marbre, 2.0 = Pyramide Noire
vec2 mapScene(vec3 p) {
    float t = u_time;

    // 1. La Pyramide Noire Inversée (centrée-droite, majestueuse)
    vec3 pPyr = p - vec3(0.45, -0.05 + sin(t * 0.4) * 0.04, -4.8);
    pPyr.xz *= rot2D(0.55 + t * 0.04 + u_scroll * 0.6);
    float dPyr = sdInvertedPyramid(pPyr, 1.55, 1.85);

    // 2. Architecture brutaliste en marbre (cadrée en périphérie)
    float dArch = 1e6;

    // Grand socle / plateforme basse
    dArch = min(dArch, sdBox(p - vec3(-0.4, -2.55, -3.5), vec3(4.2, 0.35, 3.2)));

    // Marches / gradins bas-gauche
    dArch = min(dArch, sdBox(p - vec3(-2.6, -2.05, -2.8), vec3(1.1, 0.25, 1.2)));
    dArch = min(dArch, sdBox(p - vec3(-3.1, -1.65, -3.2), vec3(0.8, 0.25, 1.0)));

    // Pilier monolithique à droite (hors zone texte)
    dArch = min(dArch, sdBox(p - vec3(3.4, -1.1, -3.6), vec3(0.75, 1.8, 0.85)));

    // Cubes flottants discrets
    vec3 c1 = p - vec3(-2.2, -0.35 + sin(t * 0.5) * 0.06, -5.2);
    c1.xz *= rot2D(0.35 + t * 0.06);
    dArch = min(dArch, sdBox(c1, vec3(0.32)));

    vec3 c2 = p - vec3(2.35, 0.45 + cos(t * 0.45) * 0.05, -5.8);
    c2.xz *= rot2D(-0.4 - t * 0.05);
    dArch = min(dArch, sdBox(c2, vec3(0.28)));

    return (dPyr < dArch) ? vec2(dPyr, 2.0) : vec2(dArch, 1.0);
}

vec3 calcNormal(vec3 p) {
    const vec2 e = vec2(0.001, -0.001);
    return normalize(
        e.xyy * mapScene(p + e.xyy).x +
        e.yyx * mapScene(p + e.yyx).x +
        e.yxy * mapScene(p + e.yxy).x +
        e.xxx * mapScene(p + e.xxx).x
    );
}

// Ombre douce rapide (16 steps)
float calcShadow(vec3 ro, vec3 rd) {
    float res = 1.0;
    float t = 0.04;
    for (int i = 0; i < 16; i++) {
        float h = mapScene(ro + rd * t).x;
        res = min(res, 6.0 * h / t);
        t += clamp(h, 0.05, 0.4);
        if (res < 0.01 || t > 6.0) break;
    }
    return clamp(res, 0.0, 1.0);
}

// Ambient Occlusion rapide (4 samples)
float calcAO(vec3 p, vec3 n) {
    float occ = 0.0, sca = 1.0;
    for (int i = 0; i < 4; i++) {
        float h = 0.04 + 0.14 * float(i);
        float d = mapScene(p + n * h).x;
        occ += (h - d) * sca;
        sca *= 0.7;
    }
    return clamp(1.0 - 1.6 * occ, 0.0, 1.0);
}

void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;

    // Caméra avec parallaxe souris subtile
    vec2 m = (u_mouse - 0.5) * 0.35;
    vec3 ro = vec3(m.x * 0.5, -0.35 + m.y * 0.25 - u_scroll * 0.4, 2.2);
    vec3 rd = normalize(vec3(uv, -1.65));

    // Ciel Astral sobre : dégradé gris-ardoise avec bande d'horizon lumineuse
    float horizon = exp(-abs(rd.y + 0.06) * 5.5);
    vec3 bg = mix(vec3(0.075, 0.088, 0.105), vec3(0.115, 0.132, 0.155), clamp(rd.y * 0.8 + 0.5, 0.0, 1.0));
    bg += vec3(0.085, 0.098, 0.115) * horizon;

    // Raymarching
    int maxSteps = (u_quality > 0.75) ? 80 : 44;
    float t = 0.0;
    vec2 hit = vec2(0.0);
    bool didHit = false;

    for (int i = 0; i < 80; i++) {
        if (i >= maxSteps) break;
        hit = mapScene(ro + rd * t);
        if (hit.x < 0.0015) {
            didHit = true;
            break;
        }
        t += hit.x;
        if (t > 16.0) break;
    }

    vec3 col = bg;

    if (didHit) {
        vec3 p = ro + rd * t;
        vec3 n = calcNormal(p);
        vec3 v = -rd;

        vec3 sunDir = normalize(vec3(0.65, 0.85, 0.45));
        float diff = max(dot(n, sunDir), 0.0);
        float sh = calcShadow(p + n * 0.01, sunDir);
        float ao = calcAO(p, n);
        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 4.0);

        if (hit.y < 1.5) {
            // MATÉRIAU 1 : Marbre architectural sobre
            float vein = marbleVeins(p);
            vec3 albedo = mix(vec3(0.32, 0.34, 0.37), vec3(0.18, 0.20, 0.23), vein * 0.55);

            // Jointures subtiles de dalles
            vec3 grid = abs(fract(p * 1.2 + 0.5) - 0.5);
            float seam = 1.0 - smoothstep(0.0, 0.015, min(grid.x, min(grid.y, grid.z)));
            albedo *= (1.0 - seam * 0.18);

            vec3 keyLight = vec3(0.95, 0.97, 1.0) * diff * sh * 0.75;
            vec3 ambient = vec3(0.28, 0.31, 0.36) * (0.5 + 0.5 * n.y) * ao;
            col = albedo * (keyLight + ambient) + vec3(0.35, 0.38, 0.42) * fresnel * 0.12;
        } else {
            // MATÉRIAU 2 : La Pyramide Noire (obsidienne mate + arêtes nettes)
            vec3 albedo = vec3(0.022, 0.026, 0.032);
            float spec = pow(max(dot(reflect(-sunDir, n), v), 0.0), 42.0);

            // Fines lignes géométriques sur les faces (rappel du Board)
            vec3 pLocal = p - vec3(0.45, -0.05, -4.8);
            float panel = smoothstep(0.018, 0.0, abs(fract(pLocal.y * 1.6) - 0.5));

            col = albedo * (0.45 + diff * 0.55)
                + vec3(0.18, 0.22, 0.26) * fresnel * 0.55
                + vec3(0.45, 0.50, 0.55) * spec * 0.22
                - vec3(0.015) * panel;
        }

        // Brouillard de profondeur propre
        float fog = 1.0 - exp(-0.018 * t * t);
        col = mix(col, bg, clamp(fog, 0.0, 1.0));
    }

    // Vignette douce (laisse le texte à gauche bien contrasté)
    float vig = smoothstep(1.45, 0.3, length(uv));
    col *= mix(0.62, 1.0, vig);

    // Dithering anti-banding 8-bit
    col += (hash12(gl_FragCoord.xy) - 0.5) / 255.0;

    fragColor = vec4(col, 1.0);
}