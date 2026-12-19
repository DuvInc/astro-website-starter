#!/usr/bin/env node
/**
 * Draws the grey placeholder pictures and `public/share.png`. Maintainers only:
 * on your site, put your own files in their place.
 */
import sharp from 'sharp';

const picture = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <rect width="100%" height="100%" fill="#bdbdbd"/>
  <path d="M0 ${h * 0.78} L${w * 0.3} ${h * 0.46} L${w * 0.52} ${h * 0.7} L${w * 0.7} ${h * 0.54} L${w} ${h * 0.82} V${h} H0 Z" fill="#8f8f8f"/>
  <circle cx="${w * 0.74}" cy="${h * 0.26}" r="${Math.min(w, h) * 0.075}" fill="#e6e6e6"/>
</svg>`;
const share = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="100%" height="100%" fill="#ffffff"/>
  <text x="80" y="300" font-family="Inter, Helvetica, Arial, sans-serif" font-size="84" font-weight="600" letter-spacing="-2.5" fill="#0c0c0c">Here goes your</text>
  <text x="80" y="396" font-family="Inter, Helvetica, Arial, sans-serif" font-size="84" font-weight="600" letter-spacing="-2.5" fill="#0c0c0c">share image</text>
  <text x="80" y="540" font-family="Inter, Helvetica, Arial, sans-serif" font-size="34" fill="#5c5c5c">1200 by 630, in public/share.png</text>
</svg>`;

const png = (svg, file) => sharp(Buffer.from(svg)).png({ palette: true }).toFile(file);
await png(picture(2000, 1250), 'src/assets/placeholder-wide.png');
await png(picture(1200, 1500), 'src/assets/placeholder-tall.png');
await png(share, 'public/share.png');
