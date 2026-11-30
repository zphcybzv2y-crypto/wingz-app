// Wingz katalog senkronizasyonu
// wingz.com.tr site haritasındaki tüm ürün sayfalarını okur ve
// src/data/catalog.json dosyasını üretir.
//
// Kullanım: npm run sync

import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://wingz.com.tr';
const CDN = 'https://cdn.myikas.com/images';
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/catalog.json');
const CONCURRENCY = 6;

// Uygulamada gösterilecek kategoriler (sitenin üst menüsüyle aynı sıra).
const MENU = ['kolye', 'bileklik', 'yuzuk', 'saat', 'yilbasi', 'yeni-gelenler', 'kombinler'];

async function get(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'WingzAppCatalogSync/1.0' } });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return await res.text();
    } catch (err) {
      if (i >= tries) throw err;
      await new Promise((r) => setTimeout(r, 500 * i));
    }
  }
}

function nextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('__NEXT_DATA__ bulunamadı');
  return JSON.parse(m[1]).props.pageProps;
}

function locs(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

function htmlToText(html) {
  if (!html) return '';
  return html
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h\d|ul|ol)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function toProduct(p, merchantId) {
  const v = p.variants.find((x) => x.isActive !== false) ?? p.variants[0];
  const price = v.prices?.[0] ?? {};
  const sell = price.sellPrice ?? null;
  const discount = price.discountPrice ?? null;
  const images = (v.images ?? [])
    .filter((im) => !im.isVideo)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((im) => `${CDN}/${merchantId}/${im.imageId}/{size}/${im.fileName || 'image'}.webp`);
  const stock = p.variants.reduce(
    (sum, x) => sum + (x.stocks ?? []).reduce((s, st) => s + (st.stockCount ?? 0), 0),
    0,
  );
  const sellIfOutOfStock = p.variants.some((x) => x.sellIfOutOfStock);
  return {
    id: p.id,
    slug: p.metaData?.slug,
    name: p.name.trim(),
    price: discount && discount < sell ? discount : sell,
    oldPrice: discount && discount < sell ? sell : null,
    currency: price.currencySymbol ?? '₺',
    images,
    description: htmlToText(p.description) || htmlToText(p.shortDescription) || '',
    categories: (p.categories ?? []).map((c) => c.metaData?.slug ?? c.slug).filter(Boolean),
    inStock: stock > 0 || sellIfOutOfStock,
    rating: p.averageRating ?? null,
    reviewCount: p.reviewCount ?? 0,
  };
}

const themeImage = (id) =>
  id ? `${CDN}/${id.startsWith('theme-images/') ? id : `theme-images/${id}`}/image_{size}.webp` : null;

/** Ana sayfa bileşenlerinden duyuru metnini ve slaytları çıkar. */
function readHome(pp) {
  const val = (x) => (x && typeof x === 'object' && 'value' in x ? x.value : x);
  let announcement = '';
  const slides = [];
  for (const comp of pp.propValues ?? []) {
    const props = comp.propValues ?? {};
    if (!announcement && typeof val(props.text) === 'string' && 'speed' in props) {
      announcement = val(props.text).replace(/\s+/g, ' ').trim();
    }
    const list = val(props.animatedSlider) ?? val(props.slider) ?? null;
    if (!slides.length && Array.isArray(list)) {
      for (const item of list) {
        const v = val(item) ?? {};
        const video = val(v.video) ?? {};
        const isVideo = val(video.isVideo) === true;
        const mv = val(video.mobileVideo) ?? val(video.video) ?? {};
        const link = val(v.containerLink);
        const href = typeof link === 'string' ? link : link?.href ?? null;
        const image = themeImage(val(v.mobileImage)?.id ?? val(v.image)?.id);
        if (isVideo && mv.videoSrc) {
          slides.push({ type: 'video', src: mv.videoSrc, poster: themeImage(mv.thumbnailImage?.id) ?? image, link: href });
        } else if (image) {
          slides.push({ type: 'image', image, link: href });
        }
      }
    }
  }
  return { announcement, slides };
}

async function pool(items, n, fn) {
  const out = new Array(items.length);
  let next = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++;
        try {
          out[i] = await fn(items[i]);
        } catch (err) {
          console.warn(`\n  ! ${items[i]}: ${err.message}`);
          out[i] = null;
        }
        process.stdout.write(`\r  ${++done}/${items.length}`);
      }
    }),
  );
  process.stdout.write('\n');
  return out;
}

async function main() {
  console.log('Site haritası okunuyor…');
  const productUrls = locs(await get(`${SITE}/products.xml`));
  console.log(`${productUrls.length} ürün sayfası bulundu.`);

  // Kategori adları ve kapak görselleri için kategori sayfalarını oku.
  const categories = [];
  for (const slug of MENU) {
    try {
      const pp = nextData(await get(`${SITE}/${slug}`));
      const c = pp.pageSpecificData ?? {};
      const name = (c.name ?? pp.pageTitle ?? slug).trim();
      // Kategori sayfasındaki ürün listesi (sitede en çok satana göre sıralı).
      const list = (pp.propValues ?? []).map((x) => x.propValues?.productList).find((l) => l?.data?.length);
      const top = (list?.data ?? []).map((p) => p.metaData?.slug).filter(Boolean);
      categories.push({ slug, name, top });
    } catch (err) {
      console.warn(`  ! kategori ${slug}: ${err.message}`);
    }
  }

  // Ana sayfa: kayan duyuru bandı ve slayt gösterisi (video + görseller).
  let home = { announcement: '', slides: [] };
  try {
    home = readHome(nextData(await get(`${SITE}/`)));
    console.log(`Ana sayfa: ${home.slides.length} slayt.`);
  } catch (err) {
    console.warn(`  ! ana sayfa: ${err.message}`);
  }

  let merchantId = null;
  const products = (
    await pool(productUrls, CONCURRENCY, async (url) => {
      const pp = nextData(await get(url));
      if (pp.pageType !== 'PRODUCT' || !pp.pageSpecificData) return null;
      merchantId ??= pp.merchantSettings?.merchantId ?? pp.settings?.merchantId;
      const mid = merchantId ?? url.match(/images\/([0-9a-f-]{36})\//)?.[1];
      return toProduct(pp.pageSpecificData, mid ?? '64f244e7-0f9b-42f4-a93b-c2f67c6d6029');
    })
  ).filter((p) => p && p.slug && p.price != null && p.images.length > 0);

  // Her kategoriye ürün sayısı ve kapak görseli ekle; boş kategorileri gizle.
  // Kapak: kategorinin en çok satan, stokta olan ürünü (kategoriler arasında tekrar etmeden).
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const used = new Set();
  const withCounts = categories
    .map(({ top, ...c }) => {
      const items = products.filter((p) => p.categories.includes(c.slug));
      const ranked = [...top.map((s) => bySlug.get(s)).filter(Boolean), ...items];
      const pick =
        ranked.find((p) => p.inStock && !used.has(p.slug)) ?? ranked.find((p) => p.inStock) ?? ranked[0];
      if (pick) used.add(pick.slug);
      return { ...c, count: items.length, cover: pick?.images[0] ?? null };
    })
    .filter((c) => c.count > 0);

  // Ürünler değişmediyse tarihi de değiştirme (gereksiz güncelleme olmasın).
  let updatedAt = new Date().toISOString();
  try {
    const prev = JSON.parse(await readFile(OUT, 'utf8'));
    const same =
      JSON.stringify(prev.categories) === JSON.stringify(withCounts) &&
      JSON.stringify(prev.products) === JSON.stringify(products) &&
      JSON.stringify(prev.home) === JSON.stringify(home);
    if (same && prev.updatedAt) updatedAt = prev.updatedAt;
  } catch {
    // İlk çalıştırma: önceki dosya yok.
  }

  const catalog = {
    updatedAt,
    site: SITE,
    home,
    categories: withCounts,
    products,
  };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(catalog));
  console.log(
    `Tamam: ${products.length} ürün, ${withCounts.length} kategori → ${OUT}\n` +
      withCounts.map((c) => `  ${c.name}: ${c.count}`).join('\n'),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
