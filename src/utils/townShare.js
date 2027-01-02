import { TOWNS_20 } from '../data/yunlin.js';

// Text and image of the link preview for one town, or null when the id is unknown.
export function townPreview(id, origin) {
  const town = TOWNS_20.find((t) => t.id === id);
  if (!town) return null;
  const quote = town.guide.replace(/[「」]/g, '');
  return {
    title: `${town.name}・${town.trail}｜六境雲林`,
    description: `${quote}散步路線：${town.route.replaceAll('→', '、')}。免下載、免註冊，打開就能逛。`,
    url: `${origin}/?town=${town.id}`,
    // Search engines should list the guide page, not the game view of the same town.
    guideUrl: `${origin}/town/${town.id}/`,
    image: `${origin}/og/${town.id}.jpg`,
    imageAlt: `${town.name} ${town.trail}｜六境雲林`
  };
}
