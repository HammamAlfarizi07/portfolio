/**
 * Monochrome geometric SVG placeholder builder.
 * Keeps placeholder frames visually distinct across portfolio slots without external assets.
 */

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderGeometryVariant(variant, w, h) {
  const cx = Math.round(w / 2);
  const cy = Math.round(h / 2);
  const pattern = Math.abs(Number(variant) || 0) % 6;

  switch (pattern) {
    case 0:
      return `
        <rect x="${Math.round(w * 0.14)}" y="${Math.round(h * 0.16)}" width="${Math.round(w * 0.34)}" height="${Math.round(h * 0.56)}" fill="#040707"/>
        <circle cx="${Math.round(w * 0.68)}" cy="${Math.round(h * 0.44)}" r="${Math.round(Math.min(w, h) * 0.19)}" fill="none" stroke="#040707" stroke-width="2"/>
        <line x1="0" y1="${Math.round(h * 0.78)}" x2="${w}" y2="${Math.round(h * 0.78)}" stroke="#D4D6D6" stroke-width="1"/>`;
    case 1:
      return `
        <polygon points="${cx},${Math.round(h * 0.16)} ${Math.round(w * 0.78)},${Math.round(h * 0.72)} ${Math.round(w * 0.22)},${Math.round(h * 0.72)}" fill="#D4D6D6" stroke="#040707" stroke-width="1.5"/>
        <rect x="${Math.round(w * 0.42)}" y="${Math.round(h * 0.34)}" width="${Math.round(w * 0.16)}" height="${Math.round(h * 0.16)}" fill="#040707"/>`;
    case 2:
      return `
        <rect x="${Math.round(w * 0.16)}" y="${Math.round(h * 0.18)}" width="${Math.round(w * 0.68)}" height="${Math.round(h * 0.18)}" fill="#040707"/>
        <rect x="${Math.round(w * 0.16)}" y="${Math.round(h * 0.42)}" width="${Math.round(w * 0.42)}" height="${Math.round(h * 0.26)}" fill="#D4D6D6"/>
        <rect x="${Math.round(w * 0.64)}" y="${Math.round(h * 0.42)}" width="${Math.round(w * 0.20)}" height="${Math.round(h * 0.26)}" fill="none" stroke="#040707" stroke-width="1.5"/>`;
    case 3:
      return `
        <circle cx="${cx}" cy="${Math.round(h * 0.45)}" r="${Math.round(Math.min(w, h) * 0.25)}" fill="#D4D6D6"/>
        <circle cx="${cx}" cy="${Math.round(h * 0.45)}" r="${Math.round(Math.min(w, h) * 0.12)}" fill="#040707"/>
        <line x1="${Math.round(w * 0.15)}" y1="${Math.round(h * 0.45)}" x2="${Math.round(w * 0.85)}" y2="${Math.round(h * 0.45)}" stroke="#040707" stroke-width="1.5"/>`;
    case 4:
      return `
        <line x1="${Math.round(w * 0.18)}" y1="${Math.round(h * 0.18)}" x2="${Math.round(w * 0.82)}" y2="${Math.round(h * 0.72)}" stroke="#040707" stroke-width="2"/>
        <line x1="${Math.round(w * 0.82)}" y1="${Math.round(h * 0.18)}" x2="${Math.round(w * 0.18)}" y2="${Math.round(h * 0.72)}" stroke="#040707" stroke-width="1"/>
        <rect x="${Math.round(w * 0.36)}" y="${Math.round(h * 0.28)}" width="${Math.round(w * 0.28)}" height="${Math.round(h * 0.34)}" fill="none" stroke="#040707" stroke-width="2"/>`;
    default:
      return `
        <rect x="${Math.round(w * 0.15)}" y="${Math.round(h * 0.2)}" width="${Math.round(w * 0.18)}" height="${Math.round(h * 0.5)}" fill="#040707"/>
        <rect x="${Math.round(w * 0.41)}" y="${Math.round(h * 0.2)}" width="${Math.round(w * 0.18)}" height="${Math.round(h * 0.5)}" fill="#D4D6D6"/>
        <rect x="${Math.round(w * 0.67)}" y="${Math.round(h * 0.2)}" width="${Math.round(w * 0.18)}" height="${Math.round(h * 0.5)}" fill="none" stroke="#040707" stroke-width="1.5"/>`;
  }
}

export function buildPlaceholderSvg({
  id = 'placeholder',
  label = 'PLACEHOLDER',
  ratioWidth = 800,
  ratioHeight = 600,
  variant = 0
} = {}) {
  const w = Math.max(120, Math.round(Number(ratioWidth) || 800));
  const h = Math.max(90, Math.round(Number(ratioHeight) || 600));
  const safeLabel = escapeXml(label);
  const safeId = escapeXml(id);
  const pad = Math.round(Math.min(w, h) * 0.05);
  const fontSize = Math.max(11, Math.round(Math.min(w, h) * 0.032));

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${safeLabel}">`,
    `<rect width="${w}" height="${h}" fill="#F3F4F4"/>`,
    `<line x1="0" y1="${Math.round(h * 0.5)}" x2="${w}" y2="${Math.round(h * 0.5)}" stroke="#E3E4E4" stroke-width="1"/>`,
    `<line x1="${Math.round(w * 0.5)}" y1="0" x2="${Math.round(w * 0.5)}" y2="${h}" stroke="#E3E4E4" stroke-width="1"/>`,
    `<g data-slot="${safeId}">${renderGeometryVariant(variant, w, h)}</g>`,
    `<text x="${pad}" y="${h - pad}" fill="#040707" font-family="Helvetica Neue, Arial, sans-serif" font-size="${fontSize}" font-weight="600" letter-spacing="0.06em">${safeLabel}</text>`,
    `</svg>`
  ].join('');
}

export function buildPlaceholderDataUri(options) {
  const svg = buildPlaceholderSvg(options);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
