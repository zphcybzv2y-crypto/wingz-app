import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { useCatalog } from '../lib/CatalogContext';
import { openSite } from '../lib/openSite';
import { colors } from '../lib/theme';

export function MenuButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={10} style={styles.btn} accessibilityRole="button" accessibilityLabel="Menü">
      <Ionicons name="menu-outline" size={26} color={colors.text} />
    </Pressable>
  );
}

export function CartButton() {
  const { site } = useCatalog();
  return (
    <Pressable
      onPress={() => openSite(`${site}/cart`)}
      hitSlop={10}
      style={styles.btn}
      accessibilityRole="button"
      accessibilityLabel="Sepet"
    >
      <Ionicons name="bag-outline" size={23} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { paddingHorizontal: 4, paddingVertical: 4 },
});
