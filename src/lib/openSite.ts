import * as WebBrowser from 'expo-web-browser';

import { colors } from './theme';

/** wingz.com.tr sayfasını uygulama içi tarayıcıda açar (sepet, ödeme, ürün sayfası…). */
export function openSite(url: string) {
  return WebBrowser.openBrowserAsync(url, {
    controlsColor: colors.text,
    toolbarColor: colors.bg,
    dismissButtonStyle: 'close',
  });
}
