# Portfolio — Neyl Mahfouf

Architecture statique modulaire (zéro bundler, zéro `node_modules`) avec pipeline **WebGL2** maison pour les shaders GLSL ES 3.00.

## Arborescence

```text
neyl-mahfouf-portfolio/
├── index.html                  # Structure HTML sémantique
├── css/
│   ├── tokens.css              # Variables CSS (couleurs, typo, espacements)
│   ├── base.css                # Reset, layout global, canvas WebGL2
│   └── components.css          # Nav, Hero, HUD, cartes projets, modale, timeline
├── js/
│   ├── main.js                 # Point d'entrée (UI, i18n EN/FR/JP, filtres, modale)
│   ├── data/
│   │   ├── i18n.js             # Traductions de l'interface (EN / FR / JP)
│   │   └── projects.js         # Fiches projets (architecture, extraits, métriques)
│   └── gfx/
│       ├── gl-utils.js         # Compilation shaders, link program, logs formatés
│       └── bg-pass.js          # Boucle WebGL2, uniforms, DPR cap, télémétrie FPS
├── shaders/
│   ├── fullscreen.vert         # Fullscreen triangle sans VBO (gl_VertexID)
│   └── background.frag         # Shader principal (SDF raymarching)
└── assets/
    ├── videos/                 # Démo MP4/WebM
    ├── captures/               # Captures RenderDoc, graphiques Ciel
    └── cv/                     # CV_EN.pdf, CV_FR.pdf, Rirekisho_JP.pdf
```

## Lancer en local

Les shaders étant chargés via `fetch()`, il faut un serveur HTTP local (ouvrir `index.html` en `file://` est bloqué par CORS).

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000`.

## Personnalisation rapide

1. **Liens & contact** : modifier `CONTACT_CONFIG` en haut de `js/main.js` (email, GitHub, LinkedIn, chemins vers tes PDF dans `assets/cv/`).
2. **Projets & médias** : éditer `js/data/projects.js` et déposer tes vidéos / captures RenderDoc dans `assets/videos/` et `assets/captures/`.
3. **Shaders** : éditer `shaders/background.frag` librement. Les uniforms déjà branchés :
   - `u_time` (`float`) : temps écoulé en secondes
   - `u_resolution` (`vec2`) : dimensions du framebuffer (DPR cappé à 2)
   - `u_mouse` (`vec2`) : position souris lissée dans `[0, 1]`
   - `u_scroll` (`float`) : progression du scroll dans `[0, 1]`
   - `u_quality` (`float`) : niveau de détail ajustable depuis le HUD (`0.5` / `1.0`)

## Déploiement (GitHub Pages)

1. Crée un dépôt GitHub (ex. `portfolio`) et pousse ce dossier.
2. Dans **Settings → Pages**, sélectionne la branche `main` et le dossier `/ (root)`.
3. Ajoute ton nom de domaine personnalisé dans **Custom domain** et configure tes enregistrements DNS (`A` / `CNAME`) chez ton registrar (Cloudflare, Porkbun, OVH).
