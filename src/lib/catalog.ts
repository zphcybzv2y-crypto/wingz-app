import bundled from '../data/catalog.json';

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  oldPrice: number | null;
  currency: string;
  images: string[];
  description: string;
  categories: string[];
  inStock: boolean;
  rating: number | null;
  reviewCount: number;
};

export type Category = {
  slug: string;
  name: string;
  count: number;
  cover: string | null;
};

export type Slide =
  | { type: 'video'; src: string; poster: string | null; link: string | null }
  | { type: 'image'; image: string; link: string | null };

export type Home = { announcement: string; slides: Slide[] };

export type CatalogData = {
  updatedAt: string;
  site: string;
  home?: Home;
  categories: Category[];
  products: Product[];
};

export const ALL = 'tum';
export const bundledCatalog = bundled as CatalogData;

/** Uzaktan gelen JSON'un beklenen biçimde olup olmadığını kontrol et. */
export function isCatalog(x: unknown): x is CatalogData {
  const c = x as CatalogData;
  return (
    !!c &&
    typeof c.site === 'string' &&
    Array.isArray(c.categories) &&
    Array.isArray(c.products) &&
    c.products.length > 0 &&
    typeof c.products[0]?.slug === 'string'
  );
}

/** Katalog üzerinde hızlı sorgular için yardımcı nesne. */
export function buildIndex(data: CatalogData) {
  // Stokta olanlar önce gelsin; kendi aralarında sitedeki sırayı koru.
  const products = [...data.products].sort((a, b) => Number(b.inStock) - Number(a.inStock));
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return {
    site: data.site,
    updatedAt: data.updatedAt,
    home: data.home ?? { announcement: '', slides: [] },
    categories: data.categories,
    totalCount: products.length,
    getProducts(categorySlug: string): Product[] {
      if (categorySlug === ALL) return products;
      return products.filter((p) => p.categories.includes(categorySlug));
    },
    getProduct(slug: string): Product | undefined {
      return bySlug.get(slug);
    },
    getCategoryName(slug: string): string {
      if (slug === ALL) return 'TÜM ÜRÜNLER';
      return data.categories.find((c) => c.slug === slug)?.name ?? '';
    },
  };
}

export type CatalogIndex = ReturnType<typeof buildIndex>;

/** CDN görsel adresi; size: 180 | 360 | 540 | 720 | 1080 */
export function img(url: string | null | undefined, size: 180 | 360 | 540 | 720 | 1080 = 540) {
  return url ? url.replace('{size}', String(size)) : undefined;
}

export function formatPrice(value: number, currency = '₺') {
  return `${currency} ${value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function discountPercent(p: Product) {
  return p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
}

/** Türkçe karakterlere duyarsız arama için normalleştir. */
export function normalize(s: string) {
  return s
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}
