# Muh. Rezky Syaputra — Portfolio

Personal portfolio of Muh. Rezky Syaputra, Backend Engineer (Go/Golang).

[Portfolio domain](https://rezky.kalodev.tech) · [Artwork and image prompts](docs/artwork.md)

Astro renders one static page. Space Grotesk and Plus Jakarta Sans are bundled locally. The opening illustration uses WebGL 2 for the planets and a separate canvas for the stars.

Drag or use the arrow keys while the planet has focus to rotate it. The two buttons below the planet switch between Saturn, Earth and Mars. The header motion control follows the system's reduced motion preference on initial load. Static WebP renders keep the planet picker usable without WebGL.

## Develop

```bash
npm ci
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

Development and production builds assemble the CV from the parts in `public/` when the PDF is missing. The production build also generates the social sharing image and writes the site to `dist/` for Vercel.
