import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { img } from '../lib/catalog';
import { colors } from '../lib/theme';

const AUTOPLAY_MS = 5000;

export type HeroImage = { image: string; link: string | null };

/** Sitedeki gibi otomatik dönen kampanya görselleri. */
export function HeroSlider({ slides, onPressSlide }: { slides: HeroImage[]; onPressSlide?: (s: HeroImage) => void }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width, 700);
  const list = useRef<FlatList<HeroImage>>(null);
  const [index, setIndex] = useState(0);
  const touching = useRef(false);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => {
      if (touching.current) return;
      setIndex((i) => {
        const next = (i + 1) % slides.length;
        list.current?.scrollToOffset({ offset: next * size, animated: true });
        return next;
      });
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [slides.length, size]);

  if (!slides.length) return null;

  return (
    <View style={{ width: size, alignSelf: 'center' }}>
      <FlatList
        ref={list}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.image}
        getItemLayout={(_, i) => ({ length: size, offset: size * i, index: i })}
        onScrollBeginDrag={() => (touching.current = true)}
        onMomentumScrollEnd={(e) => {
          touching.current = false;
          setIndex(Math.round(e.nativeEvent.contentOffset.x / size));
        }}
        renderItem={({ item }) => (
          <Pressable onPress={() => onPressSlide?.(item)} disabled={!item.link} accessibilityRole="image">
            <Image
              source={img(item.image, 1080)}
              placeholder={img(item.image, 180)}
              style={{ width: size, height: size, backgroundColor: colors.surface }}
              contentFit="cover"
              transition={200}
            />
          </Pressable>
        )}
      />
      {slides.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {slides.map((s, i) => (
            <View key={s.image} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { position: 'absolute', bottom: 12, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.55)' },
  dotActive: { backgroundColor: colors.white, width: 18 },
});
