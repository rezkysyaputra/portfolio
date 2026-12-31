import sharp from 'sharp';

const rack = await sharp('public/rack.webp')
  .resize(720, 576)
  .png()
  .toBuffer();
const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="shade">
      <stop stop-color="#06070a" stop-opacity=".99"/>
      <stop offset=".75" stop-color="#06070a" stop-opacity=".69"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#shade)"/>
  <g font-family="Arial, sans-serif" font-weight="bold" fill="#faf9f6">
    <text x="82" y="180" font-size="18" letter-spacing="3" fill="#f7bf82">BACKEND ENGINEER</text>
    <text x="77" y="283" font-size="86" letter-spacing="-4">Muh. Rezky</text>
    <text x="77" y="374" font-size="86" letter-spacing="-4">Syaputra<tspan fill="#f7bf82">.</tspan></text>
    <text x="82" y="467" font-size="23" font-weight="normal" fill="#c3cad6">rezky.kalodev.tech</text>
  </g>
</svg>`);
await sharp('public/aisle.webp')
  .resize(1200, 630)
  .composite([{ input: label }, { input: rack, left: 480, top: 26 }])
  .png()
  .toFile('public/og.png');
