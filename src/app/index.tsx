import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AnnouncementBar } from '../components/AnnouncementBar';
import { HeroSlider, type HeroImage } from '../components/HeroSlider';
import { ALL, img } from '../lib/catalog';
import { useCatalog } from '../lib/CatalogContext';
import { openSite } from '../lib/openSite';
import { colors } from '../lib/theme';

function CategoryCard({
  href,
  name,
  count,
  cover,
  wide,
  width,
}: {
  href: string;
  name: string;
  count: number;
  cover?: string;
  wide?: boolean;
  width: number;
}) {
  const height = wide ? width * 0.62 : width * 1.25;
  return (
    <View style={[styles.card, { width, height }]}>
      <Link href={href} asChild>
        <Pressable style={styles.fill} accessibilityRole="link" accessibilityLabel={`${name}, ${count} ürün`}>
          <Image source={cover} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.05)', 'rgba(0,0,0,0.65)']}
            locations={[0, 0.5, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.cardText}>
            <Text style={[styles.cardName, wide && styles.cardNameWide]}>{name}</Text>
            <View style={styles.cardRow}>
              <Text style={styles.cardCount}>{count} ürün</Text>
              {wide && <Text style={styles.cardCta}>KEŞFET →</Text>}
            </View>
          </View>
        </Pressable>
      </Link>
    </View>
  );
}

export default function Home() {
  const { categories, totalCount, refreshing, refresh, home, site, getProducts } = useCatalog();
  const { width } = useWindowDimensions();
  const full = Math.min(width, 700) - PAD * 2;
  const half = (full - GAP) / 2;

  // Video kare alana sığmadığı için yalnızca görsel slaytları göster.
  const slides = useMemo<HeroImage[]>(
    () => home.slides.flatMap((s) => (s.type === 'image' ? [{ image: s.image, link: s.link }] : [])),
    [home.slides],
  );

  // "Tüm Ürünler" kapağı: kategori kapaklarında kullanılmamış, stokta olan bir ürün.
  const allCover = useMemo(() => {
    const used = new Set(categories.map((c) => c.cover));
    return getProducts(ALL).find((p) => p.inStock && !used.has(p.images[0]))?.images[0] ?? categories[0]?.cover;
  }, [categories, getProducts]);

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <AnnouncementBar text={home.announcement} />
      <HeroSlider
        slides={slides}
        onPressSlide={(s) => s.link && openSite(s.link.startsWith('http') ? s.link : `${site}${s.link}`)}
      />
      <View style={styles.section}>
        <Text style={styles.heading}>KATEGORİLER</Text>
        <Text style={styles.tagline}>Aksesuar, tarzınızın imzasıdır.</Text>
        <View style={styles.grid}>
          {categories.map((c) => (
            <CategoryCard
              key={c.slug}
              href={`/kategori/${c.slug}`}
              name={c.name}
              count={c.count}
              cover={img(c.cover, 720)}
              width={half}
            />
          ))}
          <CategoryCard
            href={`/kategori/${ALL}`}
            name="TÜM ÜRÜNLER"
            count={totalCount}
            cover={img(allCover, 1080)}
            width={full}
            wide
          />
        </View>
      </View>
    </ScrollView>
  );
}

const PAD = 16;
const GAP = 10;

const styles = StyleSheet.create({
  section: { paddingHorizontal: PAD, paddingTop: 28, paddingBottom: 40, maxWidth: 700, width: '100%', alignSelf: 'center' },
  heading: { fontSize: 18, fontWeight: '800', letterSpacing: 2, color: colors.text, textAlign: 'center' },
  tagline: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 4, marginBottom: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  card: { backgroundColor: colors.surface, overflow: 'hidden', justifyContent: 'flex-end' },
  fill: { flex: 1, justifyContent: 'flex-end' },
  cardText: { padding: 12 },
  cardName: { color: colors.white, fontSize: 17, fontWeight: '800', letterSpacing: 1.2 },
  cardNameWide: { fontSize: 22 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  cardCount: { color: colors.white, fontSize: 12, opacity: 0.85 },
  cardCta: { color: colors.white, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
});
