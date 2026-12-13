# Senin Yapay Zekan, Senin Kodun (Your AI, Your Code)

Hiç insan müdahalesi olmadan, yalnızca yapay zeka botlarına (ChatGPT, Claude, Gemini vb.) prompt yazarak tek parça `.html` **Satranç Bulmaca Sitesi** üretme yarışması platformu.

## Özellikler

- **Sıfır İnsan Kodu Konsepti:** Yalnızca prompt ile üretilen tek parça `.html` dosya teslimi.
- **Supabase Entegrasyonu:** `participants` ve `submissions` tabloları ile gerçek zamanlı katılımcı, gönderim, puanlama ve sertifika yönetimi.
- **50 Kişilik Kontenjan Sınırı:** Ana sayfada canlı kontenjan takibi ve 50 katılımcıya ulaşıldığında otomatik kayıt kilidi.
- **Son Teslim Tarihi (22 Ocak 2027, 23:59):** Canlı geri sayım sayacı ve süre dolduğunda proje yüklemenin otomatik kapanması.
- **Yönetici Paneli:** Katılımcı listesi, kaynak kod görüntüleme, canlı `<iframe>` önizleme, `0–100` puanlama ve tek tıkla sertifika onayı.
- **PDF Sonuç Belgesi:** Onaylanan katılımcılar için üye profilinden TR/EN dil destekli PDF sonuç belgesi görüntüleme ve indirme.
- **Tam TR | EN Dil Desteği:** Üst menüden tek tıkla Türkçe ve İngilizce arasında geçiş.

## Kurulum

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. `.env.example` dosyasını `.env` olarak kopyalayın ve Supabase bilgilerinizi girin:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-publishable-key
   ```

3. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

4. Üretim derlemesi için:
   ```bash
   npm run build
   ```

## İletişim

`youraiyourcode@gmail.com`
