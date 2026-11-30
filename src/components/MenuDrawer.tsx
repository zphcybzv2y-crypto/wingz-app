import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ALL } from '../lib/catalog';
import { useCatalog } from '../lib/CatalogContext';
import { openSite } from '../lib/openSite';
import { colors } from '../lib/theme';

const WIDTH = 300;

/** Soldan açılan menü: kategoriler + hesap/sepet + site sayfaları. */
export function MenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { categories, site } = useCatalog();
  const insets = useSafeAreaInsets();
  const [x] = useState(() => new Animated.Value(-WIDTH));

  useEffect(() => {
    if (open) {
      x.setValue(-WIDTH);
      Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    }
  }, [open, x]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };
  const web = (path: string) => {
    onClose();
    openSite(`${site}${path}`);
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Menüyü kapat" />
      <Animated.View
        style={[styles.panel, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16, transform: [{ translateX: x }] }]}
      >
        <View style={styles.head}>
          <Text style={styles.headTitle}>MENÜ</Text>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Kapat">
            <Ionicons name="close" size={26} color={colors.text} />
          </Pressable>
        </View>
        <ScrollView>
          {categories.map((c) => (
            <Pressable key={c.slug} style={styles.item} onPress={() => go(`/kategori/${c.slug}`)} accessibilityRole="link">
              <Text style={styles.itemText}>{c.name}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          ))}
          <Pressable style={styles.item} onPress={() => go(`/kategori/${ALL}`)} accessibilityRole="link">
            <Text style={styles.itemText}>TÜM ÜRÜNLER</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>

          <View style={styles.sep} />
          <Pressable style={styles.sub} onPress={() => web('/cart')} accessibilityRole="link">
            <Ionicons name="bag-outline" size={20} color={colors.text} />
            <Text style={styles.subText}>Sepetim</Text>
          </Pressable>
          <Pressable style={styles.sub} onPress={() => web('/account/login?redirect=/account/orders')} accessibilityRole="link">
            <Ionicons name="person-outline" size={20} color={colors.text} />
            <Text style={styles.subText}>Hesabım / Siparişlerim</Text>
          </Pressable>

          <View style={styles.sep} />
          {[
            ['Hakkımızda', '/pages/hakkimizda'],
            ['İade Politikası', '/pages/iade-politikasi'],
            ['Bize Ulaşın', '/pages/bize-ulasin'],
          ].map(([label, path]) => (
            <Pressable key={path} style={styles.link} onPress={() => web(path)} accessibilityRole="link">
              <Text style={styles.linkText}>{label}</Text>
            </Pressable>
          ))}
          <Pressable
            style={styles.link}
            onPress={() => {
              onClose();
              openSite('https://www.instagram.com/wingzcom');
            }}
            accessibilityRole="link"
          >
            <Text style={styles.linkText}>Instagram</Text>
          </Pressable>
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.4)' },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: WIDTH,
    maxWidth: '85%',
    backgroundColor: colors.bg,
    paddingHorizontal: 20,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  headTitle: { fontSize: 13, fontWeight: '700', letterSpacing: 1.5, color: colors.muted },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  itemText: { fontSize: 16, fontWeight: '700', letterSpacing: 0.8, color: colors.text },
  sep: { height: 20 },
  sub: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  subText: { fontSize: 15, color: colors.text },
  link: { paddingVertical: 9 },
  linkText: { fontSize: 14, color: colors.muted },
});
