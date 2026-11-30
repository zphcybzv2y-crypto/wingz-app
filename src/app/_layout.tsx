import { Image } from 'expo-image';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { CartButton, MenuButton } from '../components/HeaderButtons';
import { MenuDrawer } from '../components/MenuDrawer';
import { CatalogProvider } from '../lib/CatalogContext';
import { colors } from '../lib/theme';

function Logo() {
  return (
    <Image
      source={require('../../assets/wordmark.png')}
      style={{ width: 118, height: 16 }}
      contentFit="contain"
      accessibilityLabel="Wingz"
    />
  );
}

export default function RootLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <CatalogProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: colors.bg },
          headerTitleStyle: { fontWeight: '700', fontSize: 15 },
          headerTitleAlign: 'center',
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.bg },
          headerRight: () => <CartButton />,
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Wingz',
            headerTitle: () => <Logo />,
            headerLeft: () => <MenuButton onPress={() => setMenuOpen(true)} />,
          }}
        />
      </Stack>
      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </CatalogProvider>
  );
}
