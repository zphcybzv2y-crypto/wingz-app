import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { discountPercent, formatPrice, img, type Product } from '../lib/catalog';
import { colors } from '../lib/theme';

function ProductCardBase({ product }: { product: Product }) {
  const pct = discountPercent(product);
  return (
    <Link href={`/urun/${product.slug}`} asChild>
      <Pressable style={styles.card} accessibilityRole="link" accessibilityLabel={product.name}>
        <View style={styles.imageWrap}>
          <Image
            source={img(product.images[0], 540)}
            style={[styles.image, !product.inStock && styles.dim]}
            contentFit="cover"
            transition={150}
            recyclingKey={product.id}
          />
          {pct > 0 && (
            <View style={[styles.badge, styles.saleBadge]}>
              <Text style={styles.badgeText}>%{pct}</Text>
            </View>
          )}
          {!product.inStock && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>TÜKENDİ</Text>
            </View>
          )}
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <View style={styles.priceRow}>
          {product.oldPrice != null && (
            <Text style={styles.oldPrice}>{formatPrice(product.oldPrice, product.currency)}</Text>
          )}
          <Text style={[styles.price, product.oldPrice != null && { color: colors.sale }]}>
            {formatPrice(product.price, product.currency)}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

export const ProductCard = memo(ProductCardBase);

const styles = StyleSheet.create({
  card: { flex: 1, marginBottom: 20 },
  imageWrap: { aspectRatio: 1, backgroundColor: colors.surface, marginBottom: 8 },
  image: { width: '100%', height: '100%' },
  dim: { opacity: 0.45 },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.black,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  saleBadge: { backgroundColor: colors.sale },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  name: { fontSize: 13, fontWeight: '600', color: colors.text, textTransform: 'uppercase', letterSpacing: 0.3 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2, flexWrap: 'wrap' },
  price: { fontSize: 13, color: colors.text },
  oldPrice: { fontSize: 12, color: colors.muted, textDecorationLine: 'line-through' },
});
