import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnnouncementBar } from '../components/AnnouncementBar';
import { HeroSlider } from '../components/HeroSlider';
import { ALL, img } from '../lib/catalog';
import { useCatalog } from '../lib/CatalogContext';
import { openSite } from '../lib/openSite';
import { colors } from '../lib/theme';

function CategoryTile({ href, name, count, cover }: { href: string; name: string; count: number; cover?: string }) {
  return (
    <Link href={href} asChild>
      <Pressable style={styles.tile} accessibilityRole="link" accessibilityLabel={`${name}, ${count} ürün`}>
        <Image source={cover} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <View style={styles.tileShade} />
        <View style={styles.tileText}>
          <Text style={styles.tileName}>{name}</Text>
          <Text style={styles.tileCount}>{count} ürün</Text>
        </View>
      </Pressable>
    </Link>
  );
}

export default function Home() {
  const { categories, totalCount, refreshing, refresh, home, site } = useCatalog();
  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <AnnouncementBar text={home.announcement} />
      <HeroSlider
        slides={home.slides}
        onPressSlide={(s) => s.link && openSite(s.link.startsWith('http') ? s.link : `${site}${s.link}`)}
      />
      <View style={styles.container}>
        <Text style={styles.tagline}>Aksesuar, tarzınızın imzasıdır.</Text>
        {categories.map((c) => (
          <CategoryTile
            key={c.slug}
            href={`/kategori/${c.slug}`}
            name={c.name}
            count={c.count}
            cover={img(c.cover, 1080)}
          />
        ))}
        <CategoryTile
          href={`/kategori/${ALL}`}
          name="TÜM ÜRÜNLER"
          count={totalCount}
          cover={img(categories[0]?.cover, 1080)}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40, gap: 12 },
  tagline: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    marginVertical: 6,
    letterSpacing: 0.3,
  },
  tile: {
    height: 170,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  tileShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  tileText: { padding: 16 },
  tileName: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tileCount: { color: colors.white, fontSize: 12, opacity: 0.85, marginTop: 2 },
});
