# Muh. Rezky Syaputra — Portfolio

Personal portfolio of Muh. Rezky Syaputra, Backend Engineer (Go/Golang).

[Portfolio domain](https://rezky.kalodev.tech) · [Artwork and image prompts](docs/artwork.md)

Astro builds a static homepage and a page for each project. Space Grotesk and Plus Jakarta Sans are bundled locally. Move the pointer over the introduction to inspect the server rack. Scrolling separates its four modules while the fiber cables stay attached to their ports. A still render covers reduced motion and devices without WebGL 2.

Lenis smooths scrolling with a mouse wheel, trackpad, keyboard or section link. Touch gestures retain native momentum. The rack and the server aisle move at different speeds. Pausing motion or enabling reduced motion restores native scrolling and disables parallax.

In Skills, hover over or tap a server module to highlight its skill group. Hovering over a group lights up the corresponding module. The illustration uses inline SVG and CSS. When motion is paused, the highlight stays visible without shifting the modules.

## Projects

The [project data](src/data/projects.ts) supplies the homepage and each detail page at `/projects/{slug}/`. The slug matches the GitHub repository name. Update the summaries here when the [Payment Aggregator](https://github.com/rezkysyaputra/go-payment-aggregator#readme) or [Beli Galon](https://github.com/rezkysyaputra/begal-backend#readme) README changes. The build runs without fetching from GitHub.

The two project demos use local sample data. Replay the same webhook to see the difference between delivery count and recorded payments, or simulate a change to an order’s payment status. Neither demo contacts a payment provider.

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
