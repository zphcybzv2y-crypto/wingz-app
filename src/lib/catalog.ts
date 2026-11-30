import data from '../data/catalog.json';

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

export const ALL = 'tum';

export const SITE: string = data.site;
export const categories: Category[] = data.categories;

// Stokta olanlar önce gelsin; kendi aralarında sitedeki sırayı koru.
const products: Product[] = [...(data.products as Product[])].sort(
  (a, b) => Number(b.inStock) - Number(a.inStock),
);

const bySlug = new Map(products.map((p) => [p.slug, p]));

export function getProducts(categorySlug: string): Product[] {
  if (categorySlug === ALL) return products;
  return products.filter((p) => p.categories.includes(categorySlug));
}

export function getProduct(slug: string): Product | undefined {
  return bySlug.get(slug);
}

export function getCategoryName(slug: string): string {
  if (slug === ALL) return 'TÜM ÜRÜNLER';
  return categories.find((c) => c.slug === slug)?.name ?? '';
}

export const totalCount = products.length;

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
