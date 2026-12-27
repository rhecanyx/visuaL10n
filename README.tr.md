# VisuaL10n

Yerel çeviri dosyalarını karşılaştırmak, sorunları incelemek ve düzenlemeleri önizlemek için geliştirilen masaüstü uygulaması. Ön yüz derlendi. 21 Node testi ve ayrı derlenen 9 Rust testi geçti. Masaüstü uygulamasının tamamı henüz derlenemedi.

## Kurulum ve kullanım

Node 24, npm, Rust ve [Tauri ön koşullarını](https://v2.tauri.app/start/prerequisites/) hazırlayın. Bağımlılıklar için `npm ci`, tarayıcı için `npm run dev`, masaüstü için `npm run desktop:dev` kullanılır.

1. Projeler ekranında aynı gruba ait kaynak ve hedef dosya kopyalarını seçin. Gerekirse `göreli yol | dil | grup` eşlemesi girin.
2. Genel bakışta uyarıları ve [biçim kapsamını](docs/formats.md) inceleyin. Kaynak ve hedef dilleri seçin.
3. Çeviri matrisinde taslak oluşturun. Geçmiş ekranında dosya farkını inceleyin. Tarayıcıda kopyayı indirin veya masaüstünde seçilen değişiklikleri onaylayın.
4. Raporlarda doluluk, kalite ve anahtar bazında insan incelemesini ayrı değerlendirin. Bellek eşleşmesi başka bir anahtara onay vermez.

Yerel kayıtlar ve yedekler şifrelenmemiş SQLite veritabanındadır. Yapay zekâ isteğe bağlıdır. Seçilen metin, dil çifti ve model sağlayıcıya gönderilir. Ücretli hizmet kullanmadan önce veri kapsamını ve maliyeti gözden geçirin.

[İngilizce README](README.md) · [Komut satırı](docs/cli.md) · [Güvenlik](docs/security.md) · [Toplu test planı](test.md) · [Yol haritası](docs/roadmap.md)
