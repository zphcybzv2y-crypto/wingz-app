import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { colors } from '../lib/theme';

/** Sitedeki gibi sürekli kayan siyah duyuru bandı. */
export function AnnouncementBar({ text }: { text: string }) {
  const [x] = useState(() => new Animated.Value(0));
  const [w, setW] = useState(0);

  useEffect(() => {
    if (!w) return;
    x.setValue(0);
    const anim = Animated.loop(
      Animated.timing(x, {
        toValue: -w,
        duration: w * 22, // ~45 px/sn
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    anim.start();
    return () => anim.stop();
  }, [w, x]);

  if (!text) return null;
  const item = `${text}     `;
  return (
    <View style={styles.bar} accessibilityRole="text" accessibilityLabel={text}>
      <Animated.View style={[styles.row, { transform: [{ translateX: x }] }]}>
        <Text style={styles.text} numberOfLines={1} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {item}
        </Text>
        <Text style={styles.text} numberOfLines={1}>
          {item}
        </Text>
        <Text style={styles.text} numberOfLines={1}>
          {item}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.black, height: 34, overflow: 'hidden', justifyContent: 'center' },
  row: { flexDirection: 'row', width: 10000 },
  text: { color: colors.white, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
});
