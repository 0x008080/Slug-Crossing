# Slug Crossing

Slug crossing is an interactive browser experience set in 2099. The UC Santa Cruz slugs have mutated and now hunt students after dark.

Try it out down below

[Play Slug Crossing](https://0x008080.github.io/Slug-Crossing)

## Development

Built with [Phaser 4](https://phaser.io), TypeScript and Vite. Needs Node 20.19+ or 22.12+.

```sh
npm install
npm run dev        # dev server on http://localhost:5173
npm run build      # typecheck, then build to dist/
npm run preview    # serve the built dist/
```

Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Layout

| Path | What it holds |
| --- | --- |
| `src/config.ts` | Every layout position and gameplay number: speeds, jump, spawn timings, knockback |
| `src/ui.ts` | Shared text styles, buttons, the sky and ground backdrop, the info-screen layout |
| `src/scenes/Game.ts` | The run: intro, spawning, jumping, scoring, rock hits, getting caught |
| `src/scenes/*` | Boot, Preloader, MainMenu, Credits, Instructions, GameOver |
| `public/assets/` | Images, atlases (`JSON/`) and audio |

The game is drawn at 720x1280 and scaled to fit the window. In dev builds the Phaser game is available as `window.game` in the browser console.
