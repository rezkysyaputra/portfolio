import sharp from 'sharp';

const planet = await sharp('public/saturn-view.webp')
  .resize(1000, 700)
  .extract({ left: 0, top: 35, width: 816, height: 630 })
  .png()
  .toBuffer();
const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="shade">
      <stop stop-color="#030509" stop-opacity=".82"/>
      <stop offset=".7" stop-color="#030509" stop-opacity="0"/>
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
await sharp('public/milky-way.webp')
  .resize(1200, 630)
  .composite([{ input: planet, left: 384, top: 0 }, { input: label }])
  .png()
  .toFile('public/og.png');
