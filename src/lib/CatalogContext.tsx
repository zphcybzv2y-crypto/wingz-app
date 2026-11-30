import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { CATALOG_URL } from '../config';
import { buildIndex, bundledCatalog, isCatalog, type CatalogData, type CatalogIndex } from './catalog';

type Ctx = CatalogIndex & { refreshing: boolean; refresh: () => Promise<void> };

const CatalogContext = createContext<Ctx | null>(null);

async function fetchRemote(): Promise<CatalogData | null> {
  if (!CATALOG_URL) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const sep = CATALOG_URL.includes('?') ? '&' : '?';
    const res = await fetch(`${CATALOG_URL}${sep}t=${Date.now()}`, { signal: controller.signal });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    return isCatalog(json) ? json : null;
  } catch {
    return null; // Çevrimdışı ya da sunucu hatası: mevcut katalogla devam.
  } finally {
    clearTimeout(timer);
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CatalogData>(bundledCatalog);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const remote = await fetchRemote();
    if (remote) setData((cur) => (remote.updatedAt >= cur.updatedAt ? remote : cur));
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  // Açılışta güncel kataloğu arka planda çek.
  useEffect(() => {
    let active = true;
    fetchRemote().then((remote) => {
      if (active && remote) setData((cur) => (remote.updatedAt >= cur.updatedAt ? remote : cur));
    });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({ ...buildIndex(data), refreshing, refresh }), [data, refreshing, refresh]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): Ctx {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog, CatalogProvider içinde kullanılmalı');
  return ctx;
}
