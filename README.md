# THE DARK TRIAD – Application Electron

THE DARK TRIAD est une expérience desktop immersive inspirée du rythme et du style cyber-occultes de la référence fournie. L’application Electron + React + TypeScript est prête à l’emploi dès le clonage : `npm install`, `npm run dev` pour la mise au point, `npm run build:win` pour générer l’installateur `.exe`.

## Installation & scripts

```bash
npm install
npm run dev       # lance Vite + watchers main/preload + Electron (hot reload)
npm run build     # build complet (main, preload, renderer)
npm run build:win # build + empaquetage Windows (.exe et portable)
npm run test      # tests unitaires Vitest (helpers + interactions UI)
npm run lint      # lint du renderer
npm run typecheck # type-check de tous les packages
```

## Organisation du projet

```
packages/
  main/      → process principal Electron (TypeScript, tsup)
  preload/   → sandbox bridge (contextBridge sécurisé)
  renderer/  → UI React + Vite + TypeScript
resources/   → configurations par défaut (glyphes, backgrounds…)
build/       → placez ici vos icônes (.png/.ico) avant l’empaquetage
```

### Sécurité Electron
- `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`.
- IPC filtrées (Zod) exposées dans le preload : `background.swap/set/current/onChange`, `glyphs.setRate/setData/onRate/onData`, `timeline.load`, `system.getVersion`, `assets.getLogo`.
- CSP stricte `default-src 'self'`… appliquée côté main.
- Navigation externe bloquée (`will-navigate`, `setWindowOpenHandler`).

## Assets & personnalisation

### Vidéos / images de fond
Afin d’éviter tout binaire dans le dépôt, aucun média n’est versionné. L’interface s’appuie sur des gradients SVG générés à la volée pour assurer un rendu par défaut, mais pour retrouver l’ambiance complète vous devez déposer vos propres fichiers dans :

- `%APPDATA%/TheDarkTriad/media/hero1.mp4`
- `%APPDATA%/TheDarkTriad/media/hero2.mp4`
- `%APPDATA%/TheDarkTriad/media/hero3.jpg`
- `%APPDATA%/TheDarkTriad/media/logo-triangle.png`

Des dossiers vides avec `.gitkeep` sont présents dans `packages/renderer/src/assets/` et `packages/renderer/assets/` si vous préférez embarquer des placeholders lors du développement local. Mettez à jour `resources/backgrounds.json` (liste des fonds) ou appelez `window.api.background.set([...])` pour déclarer vos médias personnalisés.

### Logo triangle
L’UI tente automatiquement de charger `%APPDATA%/TheDarkTriad/media/logo-triangle.png`. À défaut, un logo vectoriel généré côté renderer est utilisé. Remplacez simplement le fichier pour propager votre identité.

### Glyphes & vitesses
- `packages/renderer/src/data/glyphs.json` : textes réels et glyphes alternatifs.
- `resources/default-config.json` : `glyphRateMs`, `glyphRevealRateMs`, `glyphReglyphDelayMs`.
- API runtime : `window.api.glyphs.setRate(ms)` (min 1 ms), `window.api.glyphs.setData([...])`.

### Timeline synchronisée
`packages/renderer/src/data/timeline.json` contient les cues synchronisés avec la vidéo (`requestVideoFrameCallback` + fallback `timeupdate`). Modifiez ou ajoutez vos propres événements ; la validation passe par `window.api.timeline.load` (Zod).

## Fonctionnalités clés
- Hero plein écran vidéo/image avec crossfade (350–600 ms) sur clic du titre **THE DARK TRIAD** → `backgroundManager.swap()`.
- Boutons glyphes ultra-rapides (jusqu’à 1 ms) + révélation progressive par caractère au survol/focus.
- Sur `prefers-reduced-motion`, les glyphes se figent, les glitchs sont désactivés et le fond reste statique.
- Overlay debug (`F2`) : version app, timecode vidéo, dernier cue, bouton “Resynchroniser”.
- Navbar glassmorphism sticky, lignes centrales, scanlines + grain CSS.

### Parcours de démonstration (sans capture)
1. Lancer `npm run dev`, attendre l’ouverture de la fenêtre Electron.
2. Cliquer sur le titre **THE DARK TRIAD** : le fond alterne (crossfade) entre les médias définis.
3. Survoler l’un des boutons glyphes : les symboles tournent très vite puis se dévoilent lettre par lettre.
4. Naviguer via la barre supérieure (Intro, Library, Board, Tributes, Contact) pour vérifier le scroll ancré.
5. Appuyer sur `F2` : le panneau debug affiche timecode/timeline et permet un “Resync”.

## Dépannage
- **Médias absents** : la vidéo tombera automatiquement en fallback image générée. Vérifiez les chemins dans `%APPDATA%/TheDarkTriad/media`.
- **Codecs vidéo** : privilégiez H.264/AAC (mp4) ou VP9 (webm). Ajoutez vos propres séquences pour un rendu fidèle.
- **Perf 1 ms** : les timers Windows peuvent être limités. Ajustez `glyphRateMs` si vous observez des saccades.
- **Build échoué** : assurez-vous d’avoir généré le renderer (`npm run build`) avant `npm run build:win`.
- **Icônes manquantes** : `electron-builder` retombera sur l’icône Electron par défaut. Ajoutez `build/icon.png` et `build/icon.ico` pour un branding complet.

## Mode “Renderer Vanilla” (optionnel)
La structure React peut être remplacée par un renderer TypeScript natif : gardez la même API preload/background, remplacez `packages/renderer` par votre implémentation custom et ajustez Vite en conséquence.

## Licence & branding
Identité originale “THE DARK TRIAD”. Aucun asset externe ni CDN. Remplacez les placeholders visuels/sonores par vos créations pour la distribution finale.
