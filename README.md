# Wingz Mobil Uygulama

wingz.com.tr için iOS ve Android uygulaması (Expo / React Native).

**Ekranlar:** Ana sayfa (kategoriler) → Kategori (2 sütunlu ürün ızgarası ve arama) → Ürün detayı (görseller, fiyat, indirim, açıklama, "Satın Al").
"Satın Al" ürünü wingz.com.tr'de uygulama içi tarayıcıda açar; sepet ve ödeme sitede yapılır.

## Ürünleri güncelleme

Ürün verileri `src/data/catalog.json` dosyasındadır. Bu dosya sitedeki tüm ürün sayfalarından üretilir:

```bash
npm run sync
```

Uygulamada gösterilen kategoriler `scripts/sync-catalog.mjs` içindeki `MENU` listesinde tanımlıdır.
Katalog güncellendikten sonra mağazaya yeni sürüm göndermeden kullanıcılara ulaştırmak için `npx eas-cli@latest update` kullanılabilir.

## Çalıştırma

```bash
npm install
npx expo start
```

Telefonda **Expo Go** ile QR kodu okutarak açılır. Tarayıcıda denemek için: `npx expo start --web`.

## Mağazalara yükleme

```bash
npx eas-cli@latest build --platform all
npx eas-cli@latest submit
```

Apple Developer ve Google Play Console hesapları gerekir. Uygulama kimliği: `tr.com.wingz.app` (`app.json`).

## Kontroller

```bash
npx tsc --noEmit
npx expo lint
```
