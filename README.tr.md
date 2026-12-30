# VisuaL10n

[Mac için VisuaL10n 0.1.0 sürümünü indirin](https://github.com/rhecanyx/visuaL10n/releases/tag/v0.1.0). Apple Silicon için imzalı ve Apple noter onaylı `VisuaL10n-0.1.0-mac-arm64.zip` dosyasını açın. VisuaL10n.app’i Uygulamalar klasörüne taşıyın. Güncellemeler elle kurulur.

Yerel çeviri dosyalarını karşılaştırmak, sorunları incelemek ve düzenlemeleri önizlemek için geliştirilen masaüstü uygulaması. macOS arm64 üzerinde ön yüz ve masaüstü geliştirme sürümü derlendi. 46 Node ve 32 Rust testi geçti. macOS denemesinde yeni CSV dosyalarının algılanması, grup bazında geçmiş ve geri yükleme doğrulandı. Sunucusuz geliştirme sürümü için npm run desktop:standalone kullanılır. Bu komut imzalı yükleyici oluşturmaz.

Çeviri tablosunda Ctrl veya Cmd ile F aramayı açar. Düzenleyicide Ctrl veya Cmd ile Enter taslağı kaydeder. Ctrl veya Cmd ile S geçmişi açar. Değişikliklerin kalıcı olması için ayrıca uygulayın veya dışa aktarın.

[Kullanım kılavuzu](using.md) · Ayarlar içinde arayüz dili, varsayılan kaynak, tema, proje kalite kuralları ve Hakkında bulunur. 14 arayüz dilinin sekizi kısmen çevrildi. İngilizce dosyası gerekmez. macOS için yerel test paketi `npm run desktop:qa` komutuyla oluşturulur.

Ayarları ayrı tutulan optimize test uygulaması için `npm run desktop:mac-test` çalıştırın ve `src-tauri/target/qa/VisuaL10n Test.app` paketini açın. Bu komut dağıtım imzası oluşturmaz.

## Tüm dilleri karşılaştırma

Projeler ekranından ortak dil klasörünü tarayın. Genel bakışta temel dili seçin. Tüm diller tablosunda anahtar sayıları, eksikler, boş değerler ve fazlalıklar görünür. Eksik anahtarları genişletip kaynak cümle üzerinden ilgili dile geçin. Statik JavaScript ve TypeScript sözlükleri salt okunurdur. Algılanamayan dosyalara dil ve grup atayıp yeniden tarayın.

## Kurulum ve kullanım

Node 24, npm, Rust ve [Tauri ön koşullarını](https://v2.tauri.app/start/prerequisites/) hazırlayın. Bağımlılıklar için `npm ci`, tarayıcı için `npm run dev`, masaüstü için `npm run desktop:dev` kullanılır. Mac’te Tauri izleyicisi başlatılamıyorsa `npm run desktop:live` komutunu çalıştırın. Kendi Vite sunucunuz hazırken Finder üzerinden `src-tauri/target/qa/VisuaL10n Dev.app` paketini açın. Çıkışta sunucuyu Ctrl+C ile durdurun.

1. Projeler ekranında aynı gruba ait kaynak ve hedef dosya kopyalarını seçin. Gerekirse `göreli yol | dil | grup` eşlemesi girin.
2. Genel bakışta uyarıları ve [biçim kapsamını](docs/formats.md) inceleyin. Kaynak ve hedef dilleri seçin.
3. Çeviri matrisinde taslak oluşturun. Geçmiş ekranında dosya farkını inceleyin. Tarayıcıda kopyayı indirin veya masaüstünde seçilen değişiklikleri onaylayın.
4. Raporlarda doluluk, kalite ve anahtar bazında insan incelemesini ayrı değerlendirin. Bellek eşleşmesi başka bir anahtara onay vermez.

Yerel kayıtlar ve yedekler şifrelenmemiş SQLite veritabanındadır. Yapay zekâ isteğe bağlıdır. Seçilen metin, dil çifti ve model sağlayıcıya gönderilir. Ücretli hizmet kullanmadan önce veri kapsamını ve maliyeti gözden geçirin.

[İngilizce README](README.md) · [Komut satırı](docs/cli.md) · [Güvenlik](docs/security.md) · [Toplu test planı](test.md) · [Yol haritası](docs/roadmap.md)
