import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { discountPercent, formatPrice, img } from '../../lib/catalog';
import { useCatalog } from '../../lib/CatalogContext';
import { colors } from '../../lib/theme';

export default function ProductScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { getProduct, site } = useCatalog();
  const product = getProduct(slug);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);

  if (!product) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: '' }} />
        <Text style={styles.muted}>Ürün bulunamadı.</Text>
      </View>
    );
  }

  const pct = discountPercent(product);
  const openOnSite = () =>
    WebBrowser.openBrowserAsync(`${site}/${product.slug}`, {
      controlsColor: colors.text,
      toolbarColor: colors.bg,
    });

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title: '' }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
        <FlatList
          data={product.images}
          keyExtractor={(u) => u}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <Image
              source={img(item, 1080)}
              placeholder={img(item, 180)}
              style={{ width, height: width, backgroundColor: colors.surface }}
              contentFit="cover"
              transition={200}
            />
          )}
        />
        {product.images.length > 1 && (
          <View style={styles.dots}>
            {product.images.map((u, i) => (
              <View key={u} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>
        )}

        <View style={styles.body}>
          <Text style={styles.name}>{product.name}</Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, product.oldPrice != null && { color: colors.sale }]}>
              {formatPrice(product.price, product.currency)}
            </Text>
            {product.oldPrice != null && (
              <>
                <Text style={styles.oldPrice}>{formatPrice(product.oldPrice, product.currency)}</Text>
                <Text style={styles.pct}>%{pct} indirim</Text>
              </>
            )}
          </View>
          {product.reviewCount > 0 && product.rating != null && (
            <Text style={styles.muted}>
              ★ {product.rating.toFixed(1)} · {product.reviewCount} değerlendirme
            </Text>
          )}
          {!product.inStock && <Text style={styles.soldOut}>Bu ürün şu anda stokta yok.</Text>}
          {!!product.description && <Text style={styles.description}>{product.description}</Text>}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: 12 + insets.bottom }]}>
        <Pressable
          onPress={openOnSite}
          style={({ pressed }) => [styles.buy, !product.inStock && styles.buyAlt, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
        >
          <Text style={[styles.buyText, !product.inStock && { color: colors.text }]}>
            {product.inStock ? 'SATIN AL' : 'SİTEDE GÖRÜNTÜLE'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.text },
  body: { padding: 16, gap: 8 },
  name: { fontSize: 20, fontWeight: '800', color: colors.text, textTransform: 'uppercase', letterSpacing: 0.5 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  price: { fontSize: 18, fontWeight: '600', color: colors.text },
  oldPrice: { fontSize: 14, color: colors.muted, textDecorationLine: 'line-through' },
  pct: { fontSize: 13, color: colors.sale, fontWeight: '600' },
  muted: { fontSize: 13, color: colors.muted },
  soldOut: { fontSize: 14, color: colors.sale, fontWeight: '600' },
  description: { fontSize: 15, lineHeight: 22, color: colors.text, marginTop: 8 },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.bg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  buy: { backgroundColor: colors.black, paddingVertical: 16, alignItems: 'center' },
  buyAlt: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.text },
  buyText: { color: colors.white, fontSize: 15, fontWeight: '700', letterSpacing: 1 },
});
