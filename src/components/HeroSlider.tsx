import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { img, type Slide } from '../lib/catalog';
import { colors } from '../lib/theme';

const AUTOPLAY_MS = 5000;

function VideoSlide({ src, poster, size }: { src: string; poster: string | null; size: number }) {
  const player = useVideoPlayer(src, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  return (
    <View style={{ width: size, height: size, backgroundColor: colors.surface }}>
      <Image source={img(poster, 720)} style={StyleSheet.absoluteFill} contentFit="cover" />
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        playsInline
        allowsPictureInPicture={false}
      />
    </View>
  );
}

/** Sitedeki gibi otomatik dönen video + görsel slaytı. */
export function HeroSlider({ slides, onPressSlide }: { slides: Slide[]; onPressSlide?: (s: Slide) => void }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width, 700);
  const list = useRef<FlatList<Slide>>(null);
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
        keyExtractor={(s, i) => `${s.type}-${i}`}
        getItemLayout={(_, i) => ({ length: size, offset: size * i, index: i })}
        onScrollBeginDrag={() => (touching.current = true)}
        onMomentumScrollEnd={(e) => {
          touching.current = false;
          setIndex(Math.round(e.nativeEvent.contentOffset.x / size));
        }}
        renderItem={({ item }) => (
          <Pressable onPress={() => onPressSlide?.(item)} disabled={!item.link} accessibilityRole="image">
            {item.type === 'video' ? (
              <VideoSlide src={item.src} poster={item.poster} size={size} />
            ) : (
              <Image
                source={img(item.image, 1080)}
                style={{ width: size, height: size, backgroundColor: colors.surface }}
                contentFit="cover"
                transition={200}
              />
            )}
          </Pressable>
        )}
      />
      {slides.length > 1 && (
        <View style={styles.dots} pointerEvents="none">
          {slides.map((s, i) => (
            <View key={`${s.type}-${i}`} style={[styles.dot, i === index && styles.dotActive]} />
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
