import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { ProductCard } from '../../components/ProductCard';
import { getCategoryName, getProducts, normalize } from '../../lib/catalog';
import { colors } from '../../lib/theme';

export default function CategoryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [query, setQuery] = useState('');

  const all = useMemo(() => getProducts(slug), [slug]);
  const items = useMemo(() => {
    const q = normalize(query.trim());
    return q ? all.filter((p) => normalize(p.name).includes(q)) : all;
  }, [all, query]);

  return (
    <>
      <Stack.Screen options={{ title: getCategoryName(slug) }} />
      <FlatList
        data={items}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={8}
        windowSize={7}
        ListHeaderComponent={
          <View style={styles.header}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Ürün ara"
              placeholderTextColor={colors.muted}
              style={styles.search}
              clearButtonMode="while-editing"
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel="Ürün ara"
            />
            <Text style={styles.count}>{items.length} ürün</Text>
          </View>
        }
        ListEmptyComponent={<Text style={styles.empty}>Aramanla eşleşen ürün yok.</Text>}
        renderItem={({ item }) => <ProductCard product={item} />}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  row: { gap: 12 },
  header: { paddingTop: 4, paddingBottom: 12 },
  search: {
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
  },
  count: { fontSize: 12, color: colors.muted, marginTop: 10 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
});
