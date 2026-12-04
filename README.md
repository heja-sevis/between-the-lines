# Between the Lines

Yazılan metinden MBTI tipini tahmin eden, sonucu bir dil modeliyle açıklayan web sitesi.
Doğal Dil İşleme dersi projesi.

- **Site:** React + Vite
- **Sınıflandırıcı:** İnce ayarlı DistilBERT (ONNX), Transformers.js ile **tarayıcıda** çalışır
- **Açıklama:** Vercel sunucusuz fonksiyonu (`api/explain.js`) üzerinden Gemini API

## Klasör yapısı

```
api/explain.js          Gemini'den açıklama alan sunucu fonksiyonu (API anahtarı burada kalır)
api/feedback.js         "Report a problem" formunu Resend ile e-posta olarak gönderir
src/App.jsx             Sayfa ve uygulama durumu
src/components/         Hero (form), Result (sonuç kartı + açıklama), diğer bölümler
src/worker.js           Modeli arka planda (Web Worker) çalıştırır
src/lib/preprocess.js   Metin temizleme — eğitimdeki temizlemeyle AYNI olmalı
src/lib/types.js        Eksenler, 16 tipin adları, sonucu hesaplama
src/styles.css          Renk paleti, animasyonlar, düzen
notebooks/              Colab eğitim not defteri
```

## Bilgisayarında çalıştırma

Node.js 20 veya üstü gerekir.

```bash
npm install
cp .env.example .env      # Windows'ta: copy .env.example .env
npm run dev
```

Tarayıcıda `http://localhost:5173` adresini aç.

`.env` dosyasındaki değerler:

| Değişken | Ne işe yarar |
|---|---|
| `GEMINI_API_KEY` | Google AI Studio'dan (aistudio.google.com) ücretsiz alınan anahtar. Boşsa açıklama kısmı hata mesajı gösterir, tahmin yine çalışır. |
| `GEMINI_MODEL` | İsteğe bağlı. Varsayılan `gemini-flash-lite-latest` (yoğunsa otomatik olarak `gemini-flash-latest` denenir). |
| `VITE_MODEL_ID` | Eğitilen modelin Hugging Face Hub adresi. Hiç yazılmazsa `bellaares/mbti-distilbert-onnx` kullanılır. Boş bırakılırsa (`VITE_MODEL_ID=`) site demo modunda çalışır: sonuçlar rastgeledir ve kartta "Demo mode" etiketi görünür. |

## Sorun bildirme formu (Resend)

Ziyaretçiler sitedeki "Report a problem" / "Let us know" bağlantısıyla mesaj ve ekran görüntüsü gönderebilir.
E-posta adresin sitede hiçbir yerde görünmez; mesajlar sunucu üzerinden sana iletilir.

1. resend.com'da ücretsiz hesap aç (günde 100, ayda 3.000 e-posta).
2. **API Keys → Create API Key** ile bir anahtar oluştur.
3. Vercel → Settings → Environment Variables'a ekle:
   - `RESEND_API_KEY` = oluşturduğun anahtar
   - `CONTACT_EMAIL` = Resend hesabını açtığın e-posta adresi
4. Redeploy et.

Not: Kendi alan adın olmadığı için mesajlar `onboarding@resend.dev` adresinden gelir ve yalnızca Resend
hesabının e-posta adresine gönderilebilir. Bu form için tam olarak istediğimiz şey bu. İlk mesajlar spam
klasörüne düşebilir.

## Yayınlama (Vercel, ücretsiz)

1. Projeyi GitHub'a yükle (`.env` dosyası `.gitignore`'da, yüklenmez).
2. vercel.com'da GitHub hesabınla giriş yap → **Add New → Project** → bu depoyu seç.
3. Framework olarak **Vite** otomatik seçilir. **Environment Variables** kısmına `GEMINI_API_KEY` değerini ekle (model adresi kodda varsayılan olarak tanımlı).
4. **Deploy**'a bas. Site `proje-adin.vercel.app` gibi bir adreste yayına girer.

Sonrasında GitHub'a her push'ta site kendiliğinden güncellenir.
`VITE_MODEL_ID` değiştirirsen Vercel'de yeniden deploy etmen gerekir (değer derleme sırasında koda gömülür).

## Modeli eğitme (Colab)

`notebooks/mbti_training.ipynb` dosyasını Google Colab'da aç (Dosya → Not defteri yükle) ve T4 GPU seç.
Not defteri sırasıyla şunları yapar:

1. Kaggle MBTI veri setini indirir, sitedekiyle **aynı kurallarla** temizler (tip isimleri `<type>`, linkler `<url>`)
2. TF-IDF + Lojistik Regresyon temel modelini eğitir
3. DistilBERT'i 4 çıkışlı (I, N, T, J) multi-label sınıflandırıcı olarak ince ayarlar
4. Gemini ile sıfır atış tahmin yapar (Colab Secrets: `GEMINI_API_KEY`)
5. Üç modeli karşılaştırır; `veri_dagilimi.png`, `sonuclar.png`, `sonuclar.xlsx`, `results.json` üretir
6. Modeli ONNX'e çevirip 8-bit sıkıştırır ve çıktıların PyTorch ile aynı olduğunu doğrular
7. Hugging Face Hub'a yükler (Colab Secrets: `HF_TOKEN`, yazma yetkili)

Bitince:
- `.env` ve Vercel'e `VITE_MODEL_ID=kullanici-adin/mbti-distilbert-onnx` yaz.
- Not defterinin yazdırdığı `METRICS` satırını `src/components/Sections.jsx` içine yapıştır.

Alternatif: Hub'a yüklemek istemezsen `mbti-distilbert-web` klasörünü `public/models/mbti` olarak kopyalayıp
`VITE_MODEL_ID=/models/mbti` yazabilirsin; model sitenin kendi dosyalarından yüklenir.

## Notlar

- Tahmin tarayıcıda yapılır; metin yalnızca açıklama için bir kez Gemini'ye gönderilir, site tarafından saklanmaz.
  Gemini'nin ücretsiz planında Google gönderilen içeriği ürünlerini geliştirmek için kullanabilir; sitedeki not bunu belirtiyor.
- ONNX Runtime dosyaları CDN yerine sitenin kendisinden sunulur.
- `prefers-reduced-motion` açık olan kullanıcılarda animasyonlar kapanır.
- Yöntem kartlarındaki `[RESULT]` alanlarını `src/components/Sections.jsx` içindeki `METRICS` nesnesinden, eğitim sonuçlarıyla doldur.
