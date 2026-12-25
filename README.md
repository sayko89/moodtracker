<div align="center">

# DevMood

**Bugün hangi moddasın: Low Battery Mode mu, In the Zone mu?**

DevMood, yazılımcılar için günlük ruh hâli takip uygulamasıdır. Her gün bir ruh hâli seçersin; uygulama puan, seri ve rozet verir, zamanla hangi modda daha çok kaldığını gösterir.

[![Demo videosu](https://img.shields.io/badge/demo-videoyu%20izle-7C6FF7?style=for-the-badge)](docs/demo.mp4)

[![CI](https://github.com/sayko89/moodtracker/actions/workflows/ci.yml/badge.svg)](https://github.com/sayko89/moodtracker/actions/workflows/ci.yml)
[![Testler](https://img.shields.io/badge/testler-14%20ge%C3%A7iyor-1d7a4f)](tests/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2054-0b1b24)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-1764d8)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-1764d8)](tsconfig.json)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-6b8591)](LICENSE)

[Kurulum](#kurulum) · [Nasıl çalışır?](#nasıl-çalışır) · [APK oluşturma](#apk-oluşturma) · [Testler](#testler) · [Sınırlar](#sınırlar)

</div>

![DevMood ekranları: günün ruh hâli ve öneri, açılan rozet penceresi, son 7 günü gösteren geçmiş ekranı](docs/images/ekranlar.png)

<div align="center"><sub>Ekran görüntüleri ve demo videosu web sürümünden, örnek veriyle alındı. Uygulamanın arayüzü İngilizce.</sub></div>

## Ne yapıyor?

- **Günlük kayıt:** Beş ruh hâlinden birini seçersin. Ekranın rengi ve öneriler seçimine göre değişir.
- **Öneriler:** Her ruh hâli için üç kısa öneri var, karta dokununca sıradakine geçer.
- **Puan, seviye ve seri:** Beginner Dev'den Senior Dev'e dört seviye, art arda günler için seri, beş rozet.
- **Analiz:** En sık ruh hâli, odak oranı ve bu haftanın baskın ruh hâli.
- **Geçmiş:** Son 7 günün özeti ve bütün kayıtların listesi.
- **Günün sözü:** Her gün değişen kısa bir motivasyon cümlesi.

Hesap açmak gerekmez, sunucu yoktur. Kayıtlar AsyncStorage ile yalnızca cihazda durur.

## Kurulum

Node.js 20.19+ gerekir. Telefonda denemek için [Expo Go](https://expo.dev/go) uygulamasını yükle.

```bash
git clone https://github.com/sayko89/moodtracker.git
cd moodtracker
npm ci
npm start              # QR kodu Expo Go ile okut
```

| Komut | Ne yapar? |
|---|---|
| `npm run web` | Tarayıcıda açar |
| `npm run android` | Android için derler ve emülatörde ya da bağlı telefonda çalıştırır (Android Studio gerekir) |
| `npm run ios` | iOS simülatöründe çalıştırır (macOS ve Xcode gerekir) |
| `npm run typecheck` | TypeScript tip kontrolü |
| `npm test` | Testleri çalıştırır |
| `npm run build:web` | Web sürümünü `dist/` klasörüne derler |

## Nasıl çalışır?

```mermaid
flowchart LR
  B[Ruh hâli düğmesi] --> C[AppContext<br/>selectMood]
  C --> K[checkIn.ts<br/>puan, seri, geçmiş]
  K --> G[gamification.ts<br/>yeni rozet var mı?]
  G --> C
  C --> S[(AsyncStorage<br/>cihazda)]
  C --> E[Ana ekran ve geçmiş]
  E --> A[analytics.ts<br/>oranlar, son 7 gün]
```

Bir kaydın sonucunu `utils/checkIn.ts` içindeki `applyCheckIn` hesaplar. Ekrana ya da depolamaya dokunmayan saf bir fonksiyon olduğu için telefon olmadan test edilebiliyor.

### Puan ve seri

| Kural | Değer |
|---|---|
| Her kayıt | 10 puan |
| Günün ilk kaydı | +20 bonus |
| Seri | Dün de kayıt varsa bir artar, bir gün atlanırsa sıfırlanır |

| Seviye | Puan |
|---|---|
| Beginner Dev | 0–49 |
| Junior Dev | 50–99 |
| Mid-Level Dev | 100–199 |
| Senior Dev | 200+ |

### Rozetler

| Rozet | Koşul |
|---|---|
| First Step | İlk kayıt |
| Consistent Developer | 3 günlük seri |
| Focus Master | 5 kez Focused |
| Mood Explorer | En az 4 farklı ruh hâli |
| 100 Club | 100 puan |

Yeni bir ruh hâli eklemek için `data/moods.ts`, rozet için `utils/gamification.ts`, günün sözleri için `data/messages.ts` dosyasını düzenlemek yeterli.

## APK oluşturma

Ücretsiz bir [Expo](https://expo.dev) hesabı gerekir; derleme Expo'nun sunucularında yapılır.

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Derleme bitince `.apk` için indirme bağlantısı verir. `production` profili Google Play için `.aab` üretir. Kendi hesabında derlemek istersen `app.json` içindeki `projectId` ve paket adını (`com.safiye.devmood`) değiştir.

## Testler

```bash
npm test
```

14 test puan, seri, rozet, analiz ve tarih hesaplarını kontrol eder. Her push'ta GitHub Actions tip kontrolünü, testleri ve web derlemesini çalıştırır. Ekranların kendisi için otomatik test yok.

## Sınırlar

- Aynı gün içinde kayıt sayısı sınırlı değil. Düğmeye art arda basarak puan toplanabilir.
- Yedekleme ve cihazlar arası eşitleme yok; uygulama silinirse kayıtlar da gider.
- Geçmiş listesi son 1000 kaydı tutar. Toplam sayılar ve oranlar bütün kayıtlardan hesaplanır.
- Hatırlatma bildirimi ve karanlık tema yok.
- Öneriler sabit metinlerdir, kişiye göre üretilmez. Uygulama bir sağlık aracı değildir.

## Depo yapısı

```
app/          Ekranlar (Expo Router): ana ekran ve geçmiş
components/   Ruh hâli düğmesi, kartlar, rozet penceresi, 7 günlük şerit
context/      Uygulama durumu, yükleme ve kaydetme
data/         Ruh hâlleri ve günün sözleri
utils/        Kayıt, puan, analiz, tarih ve depolama yardımcıları
tests/        Birim testleri
docs/         Demo videosu ve ekran görüntüleri
```

## Lisans

Kod [MIT](LICENSE) lisanslıdır.

---

*English summary: DevMood is a daily mood tracker for developers, built with Expo and React Native. Pick one of five moods a day, earn points, streaks and badges, and see which mood you spend most time in. All data stays on the device.*

<div align="center"><sub>Safiye Özkan · Samsun Üniversitesi, Yazılım Mühendisliği</sub></div>
