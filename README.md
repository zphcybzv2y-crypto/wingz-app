# Wingz Mobil Uygulama

wingz.com.tr için iOS ve Android uygulaması (Expo / React Native).

**Ekranlar:** Ana sayfa (kategoriler) → Kategori (2 sütunlu ürün ızgarası ve arama) → Ürün detayı (görseller, fiyat, indirim, açıklama, "Satın Al").
"Satın Al" ürünü wingz.com.tr'de uygulama içi tarayıcıda açar; sepet ve ödeme sitede yapılır.

## Ürünler nasıl güncel kalır?

1. `scripts/sync-catalog.mjs` sitedeki tüm ürün sayfalarını okuyup `src/data/catalog.json` dosyasını üretir (`npm run sync`).
2. `.github/workflows/sync-catalog.yml` bunu GitHub'da **günde iki kez otomatik** çalıştırır ve değişiklik varsa kaydeder.
3. Uygulama her açılışta (ve ekranı aşağı çekince) `src/config.ts` içindeki `CATALOG_URL` adresinden güncel kataloğu çeker.
   İnternet yoksa ya da adres boşsa uygulamanın içindeki kopya kullanılır.

Yani sitede ürün ekleyip fiyat değiştirdiğinde uygulama birkaç saat içinde kendiliğinden güncellenir; mağazaya yeni sürüm göndermek gerekmez.

Kategoriler `scripts/sync-catalog.mjs` içindeki `MENU` listesinde tanımlıdır.

## Yayına alma (bir kerelik)

1. **GitHub:** Bu projeyi bir GitHub reposuna gönder. `CATALOG_URL`'i reponun ham dosya adresine ayarla:
   `https://raw.githubusercontent.com/<kullanici>/<repo>/main/src/data/catalog.json`
   (Bu adresin çalışması için reponun **herkese açık** olması gerekir.)
2. **Expo hesabı:** https://expo.dev adresinden ücretsiz hesap aç, ardından:
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   ```
3. **Android:** Google Play Console hesabı (tek seferlik 25$).
   ```bash
   npx eas-cli@latest build --platform android --profile production
   npx eas-cli@latest submit --platform android
   ```
   Önce denemek için telefona kurulabilir APK: `npx eas-cli@latest build --platform android --profile preview`
4. **iOS:** Apple Developer Program üyeliği (yıllık 99$).
   ```bash
   npx eas-cli@latest build --platform ios --profile production
   npx eas-cli@latest submit --platform ios
   ```
   EAS sertifikaları ve imzalamayı kendisi yönetir; Mac veya Xcode gerekmez.
5. Mağaza sayfası için: uygulama açıklaması, ekran görüntüleri (`screenshots/`), gizlilik politikası adresi
   (ör. `https://wingz.com.tr/pages/gizlilik-sozlesmesi`) ve destek adresi gerekir.

## Geliştirme

```bash
npm install
npx expo start        # Telefonda Expo Go ile QR kodu okut
npx expo start --web  # Tarayıcıda dene
npx tsc --noEmit      # Tip kontrolü
npx expo lint         # Lint
```

Uygulama kimliği: `tr.com.wingz.app` (`app.json`).
