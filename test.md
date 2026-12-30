# VisuaL10n toplu doğrulama planı

## 0.1.0 — macOS arm64

- [x] Önceki ZIP’in SHA-256 sağlama toplamı ve imzası doğrulandı. 0.1.0 için TypeScript, Vite, Cargo release, fmt, Clippy ve 46 Node + 23 Rust birim + 9 CLI testi geçti.
- [x] Apple noter işlem kimliği `14bbed9e-13db-43dd-a223-c958b2c0d22f`, durum Accepted. Bilet eklendi. Gatekeeper ve stapler hem pakette hem ZIP’ten çıkarılan kopyada geçti. ZIP SHA-256 `8b1fb33c77956eb7f717a96d0a481fc272e7ea6cbf22de3fb096224e28e0c0b2`.
- [x] Çıkarılan uygulamanın CLI doğrulayıcısı eksik değişkeni yakaladı. Önizlemede hedef değişmedi. Onaylı yazım sonrası hedef kopyayla aynıydı ve doğrulama geçti. Mac penceresi açıldı. 0.0.0’da kullanılan son deneme klasörü ve Ayarlar → Hakkında → 0.1.0 görüldü. ⌘Q ile kapandı.
- Aynı Mac üzerinde elle sürüm değiştirildi. Başka bir cihazda temiz kurulum sınanmadı. Otomatik güncelleme kanalı ve Intel paketi bu sürüme dahil değil.

## Dokuzuncu tur — Developer ID ile yerel macOS arm64 testi

- [x] `fa1c4ba` revizyonu, mevcut 0.0.0 sürümü, üretim kimliği ve mevcut ikonla derlendi. Standart Tauri CLI yine FSEventStreamStart aşamasında kaldı. Vite ve Cargo release ile oluşturulan pakette Developer ID Application ve hardened runtime kullanıldı. Zaman damgası olmadan imzalanan yerel kopyada codesign --verify --deep --strict ve kimlik kontrolü geçti.
- [x] İmzalı CLI üç JSON dosyasını uyarısız buldu. Mac penceresinde klasör seçimi, en/es/tr tarama, eksik save anahtarını Türkçeye Kaydet olarak ekleme, ⌘Enter, ⌘S, farkı inceleme, diske uygulama ve yeniden tarama geçti. Eksik sayısı 1 → 0 oldu. Yedekten dönüşte restored görüldü ve diskte özgün metin doğrulandı. ⌘Q ile uygulama kapandı.
- İlk denemede Codex komut oturumunda zaman damgası alınamadı, profil bulunamadı ve Gatekeeper alt sistem hatası verdi. Otomatik onay incelemesinin ilk gönderimi engellemesinden sonra kullanıcı Apple noter gönderimini açıkça onayladı.
- [x] Mac Terminal oturumunda ayrı kopya zaman damgalı Developer ID ile imzalandı. Apple noter sonucu `Accepted`, gönderim kimliği `e4d0cc4e-276b-43a9-9cf1-1ebf86f13db6`. Bilet ekleme, stapler validate, codesign ve spctl denetimleri geçti.
- [x] Biletli `VisuaL10n-notarized.zip` SHA-256 `52a4d12660bcd558363a5da7b53e812a0360b490ae3bea9ada82ae7b48415d44`. Ayrı dizine açılan kopyada imza ve bilet dosyası karşılaştırması geçti. CLI üç JSON dosyasını uyarısız taradı. Uygulama açıldı, son klasör korundu ve ⌘Q ile kapandı.
- [ ] Ayrı bir Mac’te temiz kurulum ve güncelleme akışı sınanmadı. Bu sonuç yalnızca belirtilen arm64 uygulama paketini kapsar. Herkese açık yayın yapılmadı.

## Sekizinci tur — macOS arm64

### Yerel uygulama ve gerçek dosyalar

- [x] `npm run desktop:mac-test` ile derlenen VisuaL10n Test.app ayrı uygulama kimliği ve gömülü ön yüzle açıldı. Geçici klasörde en, tr, pt-BR, zh-Hant ve her dilde common.json, other.json görüldü. Sekiz dosya iki gruba ayrıldı. Aynı title alanı gruplar arasında birleşmedi. Rapor üç kaynak anahtarı gösterdi.
- [x] Vue script setup, direktif ve interpolasyonda üç referans bulundu. Yorumdaki çağrı atlandı. Türkçe ve açık tema seçildikten sonra ⌘Q ile çıkıp yeniden açınca dil, tema ve son proje yolu korundu.
- [x] Yerel CLI ile UTF-8 kopyayı UTF-16 LE ve BE hedeflere uyguladım. İlk denemede yazma BOM hatası verdi. Düzeltmeden sonra önizleme, hedef bayt sırası ve özgün yedekler doğrulandı. Bozuk kopya, aynı kaynak ve hedef, eksik anahtar ve farklı biçim reddedildi.
- [x] Yerel export önce properties devam satırını kesiyor, kaçışlı boşluğu ve Apple anahtarını kaybediyordu. Son optimize derlemede continued → Something, open action → Aç, unicode → ç ve menu"open → Aç doğrulandı. JSON5 tek tırnağını ve kaçışları koruma testi geçti.
- [x] Node ve Rust ile karakter sınırı, kenar boşluğu, noktalama, yasaklı terim ve sözlük bulguları eşleşti. Node tarafında negatif sınır ve yanlış türde kural kabul ediliyordu. Düzeltmeden sonra ikisi de reddedildi.

### Arıza ve kurtarma

- [x] Alt süreç yalnız test verisiyle günlük oluşturulduktan sonra, ilk dosya değişiminden sonra ve son kayıt öncesinde ayrı ayrı SIGKILL ile durduruldu. Veritabanını yeniden açıp bekleyen iki dosyayı geri yükleme geçti. Dış değişiklik ve geri alma çakışmaları ayrıca Rust testlerinde sınandı.
- [x] Kısmi geçici yazmada StorageFull benzetimi ve 4096 bayt süreç sınırında gerçek EFBIG (27) hatası denendi. CLI 2 ile çıktı. Özgün dosya değişmedi, geçici dosya kalmadı. SQLite FULL önceki turda denendi. Disk imajı için DiskArbitration hizmetine ulaşılamadı. Fiziksel disk doldurulmadı ve Mac’in gücü kesilmedi.
- [x] İzleyici UTF-16 LE → BE değişimini, silmeyi, yeniden adlandırmayı ve .gitignore kuralı eklenip kaldırılmasını algıladı. Önceki sürüm yeni gizlenen dosyayı kaçırıyordu.

### Chromium ve otomasyon

- [x] `npm run dev:poll` altında tests/browser-workspace.html, browser-formats.html ve browser-provider.html geçti. Sahte IPC ile tarama iptali, hatalı eşleme, tekil ve belirsiz yeniden adlandırma, filtre, bozuk yer tutucu, geri alma, iki dosyalı önizleme, birini çıkarma, iptal ve tek dosya isteği denendi. Bu senaryoda gerçek disk yazımı yoktur.
- [x] Sözlük ekleme, dışa aktarma ve silme, kural istisnası kaydı, yeniden kontrol, taslağı koruma, çoğul ayarları ve JSON rapor sayıları doğrulandı. Yapısal değişiklikler kaydedilmemiş sayılıyor. Aynı ad ve kardeş anahtarla çakışma engellendi. Bozuk istisna kayıtları ve kaynak değeri değişimi için koruma eklendi.
- [x] Türkçe, İngilizce, Fransızca, Almanca, İspanyolca ve İtalyancada 13 ekran dolaşıldı. Menü, belge dili, veri metni ve kodlama kontrol edildi. Kaynak taramasındaki İngilizce açıklama ve durumlar çevrildi. Boş ekran açıklamasının regresyonu geçti. Altı XML örneği ve sahte sağlayıcı kontrolü de geçti.
- [x] `npm run typecheck`, `npm run build`, `npm test` (46), `cargo fmt --check`, `cargo clippy --locked --all-targets -- -D warnings`, `cargo test --locked` (23 birim ve 9 CLI), son optimize paket ve plist kontrolü geçti. Son arayüz metni değişikliğinden sonra Chromium, Node ve paket derlemesi tekrarlandı. Mac penceresi önceki optimize derlemede denendi.
- [x] On dilde benchmark, ayrıştırma ve doğrulama süreleri sırasıyla 10.000 anahtarda 216,2 ve 51,6 ms, 50.000 anahtarda 932,14 ve 213,4 ms. RSS 294.813.696 ve 542.162.944 bayt. Bunlar arayüz kaydırma süreleri değildir.

### Açık kalanlar

- [ ] Standart Tauri CLI ile bağımsız bundle denemesi de Cargo.toml izleyicisinde FSEventStreamStart hatasıyla durdu. desktop:dev ve desktop:poll üzerinden pencere kapanışı ve portun kendiliğinden bırakılması doğrulanmadı. Doğrudan Cargo paketi ve ayrı Vite sunucusu çalıştı.
- [ ] A–K planında açık kutuların bazı alt adımları denendi. Tüm biçim ve hata varyantları, her yerel iletişim kutusu, sistem yazı boyutu ve bütün çeviri dizeleri için eksiksiz manuel tarama yapılmadı.
- Kapsam dışında imzalı dağıtım, VoiceOver, gerçek AI hizmetleri ve diğer işletim sistemleri var.


## Yedinci tur — macOS arm64

### Elle doğrulanan akışlar

- [x] `npm run desktop:live` geliştirme paketini hazırladı. Mac penceresi localhost:1420 üzerinden açıldı. Geçici klasör seçimi ve IPC çalıştı. İki dosyada 100 anahtarın 100’ü geçerli çıktı. Git deposu olmayan klasörde kök seçme uyarısı görüldü.
- [x] ⌘F ve Tab ile ilk düzenleme düğmesine geçtim. İlk denemede End odağı belgeye taşıdı. Düzeltmeden sonra End ile key0099, Home ile key0000, oklar ve sayfa tuşlarıyla key0041, key0040 ve key0037 doğrulandı. Return ile açılan düzenleyici Escape ve taslak kaydından sonra odağı satıra geri verdi.
- [x] İzleme kapalıyken taslağı yerel veritabanına kaydettim. Önizlemeden sonra geçici tr.json değerini dışarıdan değiştirdim. Onaylı yazma reddedildi. Yeni taramada ve uygulama yeniden açıldıktan sonra eski taslak reddedildi. Dış değer korundu. Kanal tanımsız güncelleme uyarısı görüldü. Pencereyi kapatıp geliştirme sunucusunu Ctrl+C ile durdurduktan sonra 1420 portu boştu.
- [x] Chromium’da CSV için yinelenen satır, yanlış kaynak ve yinelenen dil sütunu reddedildi. UTF-16 LE BOM ile Merhaba → Selam önizlendi. Taslağa ekleme, geri alma, yineleme ve JSON farkı doğruydu.
- [x] Site taslağında testlerin başlamadığına ilişkin eski ifade güncellendi. Açık görünümde 360 ve koyu görünümde 1440 pikselde yatay taşma yoktu. Logo yüklendi, beş bağlantının hedefi bulundu ve Tab odağı ilk bağlantıda görünürdü.

### Kontrollü deneyler ve regresyonlar

- [x] Sekiz eşzamanlı yazıcı ilk koşuyu geçti ancak tekrarda üçüncü koşuda ikisi de başarı bildirdi. Unix kilidi eklendikten sonra 100 koşunun her birinde yalnız bir yazıcı başarılı oldu. Kilide uymayan başka yazılımlar için mutlak koruma garantisi yok.
- [x] Test veritabanında max_page_count sınırıyla SQLITE_FULL oluşturuldu. Özgün dosya korundu ve yarım günlük kaydı kalmadı. Gerçek Mac diski doldurulmadı. 4 MiB üzeri çalışma alanı önceki kaydı değiştirmedi. Başka proje kökü kaydı göremedi. Bozuk alanlar ve çakışan taslaklar yükleme öncesinde reddedildi.
- [x] Tarayıcıda altı XML profili, CDATA ayraçları, geçersiz kapanış, karışık yorum, iç içe etiket, pt-BR Android dizileri ve çoğulları, RESX, iki dosyalı XLIFF denendi. RESX açıklaması ilk denemede kayboldu. Düzeltme sonrası tümü geçti. Yerel CLI’de Android dizi öğeleri yinelenen anahtar hatası veriyordu. Düzeltme sonrasında Android, RESX ve çok segmentli XLIFF dışa aktarma testleri geçti.
- [x] Sahte IPC yerel ve bulut kiplerinde toplam 10 istek, 6 yanıt, 3 hata, 1 iptal, 1 kabul ve 1 ret üretti. Tekli ve toplu rezerv, limit aşımı, yeniden deneme ve model değişiminde fiyat sıfırlama doğrulandı. Yerel HTTP sunucusunda 401 ve zaman aşımı da denendi. Gerçek sağlayıcı veya gerçek anahtar kullanılmadı.
- [x] İç içe ICU, ordinal, seçeneğin tekrarı, stil ve derinlik, JSON5 kaçışları ve hatalı satır sonları, aynı metinli Apple varyasyonları, UTF-8 ve UTF-16 LE/BE, CRLF, LF ve emoji denendi. İlk JSON5 örneğinde fazladan ters eğik çizgi, UTF-16 örneğinde Uint8Array bekleyen okuyucuya ArrayBuffer verilmesi testte düzeltildi.
- [x] Gizli klasör ve dış bağlantı atlandı. Geçersiz kodlama ve 2 MiB üstü dosyalar uyarı verdi. 1.001 dosya ve 64 MiB üstü taramalar ayrı ayrı reddedildi.
- [x] İzole kopyada npm ci, desktop:icons, üretim derlemesi ve o aşamadaki 35 Node testi geçti. Son çalışma ağacında 36 Node, 22 Rust birim ve 7 CLI testi, typecheck, Vite, macOS QA paketi, plist, cargo fmt, Clippy ve örnek doğrulama geçti.

### Açık sınırlar

- [ ] Standart Tauri CLI, desktop:dev ve --no-watch ile Cargo.toml izleyicisinde FSEventStreamStart hatası verdi. İzole imzasız desktop:package --debug --bundles app denemesi sandbox içinde ve dışında aynı aşamada durdu. Terminalde open -W çağrısı -10827 döndürdü. Ayrı Dev.app Mac uygulama arayüzü üzerinden açıldı. Bu doğrulama standart CLI sürecinin otomatik kapanışını kapsamaz.
- [ ] Aşağıdaki önceki planlarda karma maddelerin yalnızca kaydedilmiş alt kontrolleri doğrulanmış sayılır. Tüm biçim varyantları, tüm çeviri dizeleri, sistem genelinde yazı boyutu değişiklikleri, fiziksel disk doluluğu ve güç kesintisi için tam manuel kapsama iddiası yok. İmzalı dağıtım, VoiceOver, gerçek AI sağlayıcıları ve diğer işletim sistemleri kapsam dışında.

## Altıncı tur — macOS arm64

### Mac uygulamasında elle doğrulananlar

- [x] QA4 ile klasör seçimini iptal edip tekrar açtım. İki dil ve iki grupta üç JSON dosyası, iki eksik anahtar ve `screen.js:1` referansı bulundu. Uygulamayı yeniden açınca son klasör listelendi ve tekrar seçilmeden taranmadı.
- [x] Geçici depoda dal, izlenmeyen ve değiştirilmiş dosyalar, fark ve commit görüntülendi. İki dal arasında gerçek bir birleştirme çakışması oluşturdum. Git ekranı CONFLICTED, tarama bir uyarı gösterdi. Git indeksinin ve çakışan dosyanın sağlama toplamları değişmedi.
- [x] Sözlüğe Open → Aç ekledim, kaydedip geri yükledim. Dosya adı ve içerik değiştiğinde oturum korundu. Onaylı yenilemeden sonra eksik sayı ikiden bire düştü. Temiz oturumda yeni hedef dosyası otomatik yüklendi ve eksik sayı sıfır oldu.
- [x] Yeni derlemede dil kodu içermeyen sheet.csv otomatik bulundu. A ve B gruplarında aynı title anahtarını kullandım. A grubunda Aç → Açın taslağı, ⌘S, önizleme, onay ve diske yazma geçti. Anahtar geçmişinde yalnız A · title · tr görüldü. Yeniden tarayıp yedeği geri yükledim. Özgün iki satırı diskte kontrol ettim.

### Chromium ve komut satırı

- [x] Temiz kaynak kopyasında Node 24 ile npm ci, tip denetimi ve üretim derlemesi geçti. Giriş sayfası ve derlenmiş CSS/JS dosyaları okundu. Son çalışma ağacında npm test 30/30, typecheck, Vite, desktop:qa ve Info.plist kontrolü geçti. Cargo fmt, kilitli Clippy -D warnings, 19 birim ve 6 CLI testi geçti.
- [x] Chromium’da 1100 × 720 boyutunda %125 yakınlaştırmayla Almanca, Rusça, Türkçe, Japonca, Fransızca ve İngilizce ayarlarını denedim. En uzun dil seçenekleri için ölçülen en yüksek metin genişliği 295 piksel, alan 305 pikseldi. Menü düğmelerinde yatay taşma görülmedi.
- [x] Chromium’da 10.000 çok satırlı İngilizce/Arapça satırda key00000, key05000 ve key09999 görüntülendi. Arama orta satırı tek başına döndürdü. Dört kaynak satırında bir boş, bir hatalı ve aynı metinli iki geçerli hedefle tek onay sonucu doluluk %75, tamamlanma %50, inceleme %25 ve bellek eşleşmesi %50 çıktı. Düzeltilen filled değeri 3 oldu. JSON, CSV, HTML ve Markdown indirme içerikleri bellekte incelendi. HTML etiketi düz metin olarak kodlandı, Markdown kod bloğuna alındı.
- [x] Altı XML dosyası ve iki ret örneği geçti. Sahte IPC ile 5 istek, 3 yanıt, 1 hata, 1 ret, 1 iptal ve 1 kabul doğrulandı. Test sayfasında favicon.ico 404 görüldü. İki test sayfasını mevcut icon.png dosyasına yönlendirdim. Tekrar açıldıklarında her iki test de geçti ve simge 200 döndürdü.
- [x] JS, JSX, TS, TSX, PHP ve Vue dosyalarında konumlar doğrulandı. Yorumlar ve düz değişkenler atlandı. İki işlevde ad alanı, takma ad, açık ns seçimi, dinamik önek ve kapsam dışındaki çağrı ayrıldı.
- [x] Rust ve Node eşiksiz report, info, warning, error çıkışları aynı çıktı. Aynı metinde 0/1/0/0, fazla anahtarda 0/1/1/0, eksikte 0/1/1/1. İçe aktarmada yinelenen, eksik, eski, bilinmeyen alanlar, kaynak farkı, silme, yanlış sürüm ve boyut sınırı reddedildi. Kısmi aktarımda değişmeyen eksik hedef bulgu olarak kaldı.
- [x] Sentetik JSON, JSONC, JSON5, ARB, YAML, YML, XML, RESX, XLF, XLIFF, properties, strings ve PO için yapılandırmalı apply önizlemesi hedefi değiştirmedi. Gerçek yazma sonrası hedef ve yedek baytları karşılaştırıldı. Yinelenen JSON anahtarı önce 0 döndürdü, düzeltmeden sonra 2 döndürdü. Dört JSON profilinde iç içe, kaçışlı tekrarlar yazmayı engelledi.
- [x] Yerel güncelleme manifesti sahte dosya ve imza metniyle oluşturuldu. Eksik .sig, HTTP, yinelenen platform veya dosya adı ve mevcut latest.json reddedildi. İmza doğruluğu sınanmadı.

### Otomatik arıza ve kurtarma deneyleri

- [x] Geçici alt süreçleri SQLite günlüğünün yazılmasından sonra, ilk dosyadan sonra ve iki dosya yazılıp durum kesinleşmeden önce sonlandırdım. Her durumda veritabanı yeniden açıldı ve iki özgün dosya kurtarıldı. Fiziksel güç kesintisi uygulanmadı.
- [x] Geçici dosya oluşturma, diske aktarma ve yeniden adlandırma adımlarında yapay hatalar özgün dosyayı korudu. SQLite tetikleyicisiyle son güncelleme engellendiğinde pending kaydı geri yüklenebildi. Salt okunur dosya, sembolik ve sabit bağlantı denemeleri reddedildi.
- [x] Kilitli, salt okunur ve bozuk veritabanı ile sürümsüz geçiş ve aynı saniyede son sekiz benzersiz proje denendi. İlk denemede salt okunur geçiş kilit bıraktı. İşlemi otomatik geri alacak şekilde düzelttikten sonra tekrar deneme geçti. CLI testinde eksik hedef için ilk beklenen kod 0 idi. Bulguyu doğru bildirdiği için test 1 ve Missing bekleyecek şekilde düzeltildi.

### Sınırlar

- [ ] Otomatik izin incelemesi kullanım sınırı nedeniyle npm run desktop:dev komutunu çalıştırmadı. Tarayıcı dev:poll ile, masaüstü ayrı QA paketiyle sınandı. Daha sonra ayrı izin verilen desktop:poll Vite ve Rust uygulamasını başlattı ancak com.apple.hiservices-xpcservice bağlantı hatası verdi. Pencere görünmedi. Ctrl+C sonrası 1420 portunda dinleyici kalmadı. Standart Tauri geliştirme ve paketleme akışı, desktop:poll ile tam açılış ve imzalı kurulum/güncelleme doğrulanmadı.
- [ ] Aşağıdaki eski listelerde kısmen denenen maddeler açık bırakıldı. Özellikle tüm biçim varyantları, macOS sistem yazı boyutu değişiklikleri, klavyeyle tüm tablo geçişleri, eşzamanlı yazma yarışları ve gerçek disk doluluğu için tam manuel doğrulama yok. VoiceOver, gerçek AI servisleri ve diğer platformlar kapsam dışında.

## Beşinci tur — Dil klasörü ve temel dil karşılaştırması

- [x] 29 Node, 12 Rust birim ve 4 Rust CLI testi geçti. Tip kontrolü, Vite, macOS QA derlemesi, cargo fmt ve sıkı Clippy geçti.
- [x] macOS QA içinde geçici lang klasöründeki en.json, tr.js, es.json, fr.php ve de.json birlikte tarandı. Türkçe 5, İspanyolca 1, Fransızca 3 eksik gösterdi. key99 satırından es seçildiğinde yalnızca ilgili İngilizce metin ve eksik hedef açıldı.
- [x] Chromium üzerinde 100/95/99 anahtarlı en/tr/es ve iki ek dil denendi. İspanyolca temel dil olunca Türkçede 4 eksik, İngilizcede 1 fazla bulundu. Filtrelenmiş karşılaştırma 4 satır gösterdi. messages.php dosyasına tr ve aynı grup atanıp dosyalar tekrar seçilince eksik sayı 1 oldu.
- [x] Otomatik testler eşit sayıda ama farklı anahtarları, boş değerleri, eksik dosya gruplarını, boş JSON nesnesini, taslak etkisini, iç içe PHP klasörlerini, statik betikleri ve dinamik ifadelerin reddini kapsıyor. Son eklenen bağlı sabit dışa aktarımı ve küçük harfli bölge kodları Node üzerinde denendi.
- [ ] Aynı iş akışının Windows ve Linux masaüstü doğrulaması bekliyor.

## 28 Aralık 2026 · Dördüncü tur — macOS arm64 ve Chromium

- [x] npm run typecheck, npm run build, npm test (24/24), cargo fmt --check, kilitli tüm hedefler için Clippy -D warnings, cargo test --locked (12 birim ve 3 CLI), örnek npm run validate --fail-on error ve git diff --check geçti.
- [x] 12 Node biçim grubunda ayrı hedef metinleri değiştirip yeniden okuma geçti. tests/browser-formats.html ile Qt TS, XLF, XLIFF, RESX, stringsdict ve Android XML için altı örnek geçti. İki hatalı XML reddedildi. Bu sonuçlar yalnızca örnek kapsamını doğrular.
- [x] npm run benchmark -- --stress ile 10 dilde 50.000 anahtar, sıfır bulgu. Bu çalıştırmada katalog yaklaşık 797 ms, denetim 212 ms, RSS 535.003.136 bayt. Arayüz yükü ölçüme dahil değil.
- [x] Chromium içinde Ayarlar üzerinden 14 dil seçildi. Altı pakette 192 ortak anahtar, sekiz pakette 83 anahtar var. Yer tutucular doğrulandı. İngilizce olmadan 13 paket okundu ve Japonca metin bellekte değiştirildi. Bölge ve yazı sistemi örnekleri geçti. İngilizce içeren bir projede tercih edilen Türkçe kaynak açıldı.
- [x] 500 × 720 boyutunda 13 bölüm ve dört ayar alt bölümü taşma olmadan açıldı. 1100 × 720 boyutunda dil değiştirme, sunulan ikon ve yatay marka görseli kontrol edildi. Proje açmadan genel ayarlar ve sürüm bilgisine erişildi.
- [x] npm run desktop:qa ile hazırlanan test uygulamasında ja.json ve tr.json tarandı. Hedefe metin girişi, Escape, vazgeçme onayını iptal etme, Cmd+Enter, Cmd+S, fark önizleme, onaylı yazma ve tekrar tarama geçti. Diskten yeni değer okundu. Yedekten sonra her iki dosya özgün içerikteydi.
- [x] Rust testinde ikinci hedefte dış değişiklik ilk dosyanın geri alınmasına yol açtı. Harici değer korunup kayıt pending kaldı. Bekleyen işlem benzetiminde veritabanı yeniden açıldı, UTF-16 sırası değişince geri yükleme reddedildi ve özgün kodlama ile baytlar geri geldi. Gerçek güç kesintisi denenmedi.
- [x] Rust yerel HTTP denemesinde başarılı yanıt, boş sonuç, bozuk JSON, boyut sınırı ve HTTP 429 geçti. tests/browser-provider.html sahte IPC ile onaysız gönderim, tekli hata, ret, toplu iptal ve taslağa kabulü denedi. 5 istek, 3 yanıt, 1 hata, 1 iptal, 1 ret ve 1 kabul kaydedildi. Ücretli istek yapılmadı.
- [x] Menüdeki sürüm etiketi kaldırıldı. Ayarlar → Hakkında ekranında 0.0.0 sürümü ve kanal yok uyarısı görüldü. macOS uygulaması verilen ikonun ICNS dönüşümünü kullanıyor.
- [ ] Standart Tauri build ve bundle dosya izleme başlatılırken sandbox içinde ve dışında FSEventStreamStart hatası verdi. Yerel QA paketi başarılı. İmzalı dağıtım, gerçek güncelleme kanalı, Windows/Linux, VoiceOver, canlı sağlayıcılar ve her biçimin tüm varyantları doğrulanmadı.

## Üçüncü tur — Formlar ve çeviri düzenleyicisi

- [x] npm run typecheck, npm test (21/21), cargo fmt --check, cargo clippy --all-targets -- -D warnings, cargo test (9 birim ve 3 CLI), npm run desktop:standalone (Vite ve macOS arm64 debug) geçti. Son metin düzeltmeleri sonrası Node testleri ve gömülü derleme tekrar geçti.
- [x] Chromium üzerinde 13 bölümde 1100 × 720 ve 500 × 720 boyutlarında başlık, sayfa taşması ve ana içerikteki input, select ve textarea için etiket taraması geçti. Açık ve koyu tema ile Türkçe ve İngilizce örnekleri incelendi. Tarayıcıda bulunmayan masaüstü kontrolleri bu taramaya dahil değil.
- [x] 1.000 sentetik anahtarda son kayda ulaşıldı. Satır yüksekliği 84 ve 168 piksel. Düzenleme eylemi dar pencerede yatay kaydırma olmadan görünüyor.
- [x] Dil takası, sonuçsuz arama, filtre sıfırlama, hedef odağı, değişiklikten vazgeçme sorusunun iptali, odağın dönüşü, yer tutucu düzeltme, karakter sayısı, yinelenen eşleşmelerin teke indirilmesi ve geçmişte taslak kontrol edildi. Ctrl+F, Ctrl+Enter ve Ctrl+S tarayıcıda klavye olaylarıyla denendi.
- [x] Geliştirme sırasında yinelenen createRoot uyarısı görüldü. App ayrıldıktan sonra temiz yükleme ve App bileşeni güncellemesinde konsol hatası görülmedi.
- [x] macOS QA uygulamasında geçici klasör seçildi, iki JSON tarandı, dil ve durum kontrolleri incelendi. Düzenleyici hedef metne odaklandı. Değişiklik öncesinde kayıt düğmesi devre dışıydı.
- [x] Dördüncü turda metin girişi, Cmd+Enter, Escape ve dosyaya uygulama macOS üzerinde tamamlandı.
- [ ] VoiceOver ile tablo eylemleri, büyük yazı, uzun yerelleştirilmiş seçenekler, kalan İngilizce metinler, gerçek sağlayıcı olmadan masaüstü AI alanları ve Windows/Linux görünümü ayrıca kontrol edilmeli.

## 27 Aralık 2026 · İkinci tur — macOS arm64 masaüstü

Bu kayıt ilk turdaki ağ ve tam Rust derleme engellerini günceller. Geçici proje klasörü, ayrı uygulama kimliği ve boş test veritabanı kullanıldı. Ücretli sağlayıcı veya gerçek güncelleme kanalı kullanılmadı.

- [x] Ağ erişimi düzeldikten sonra Cargo önbelleğine ilk yazma izin hatası verdi. Genişletilmiş izinle bağımlılıklar indirildi. Cargo.lock oluşturuldu. cargo check ve cargo build --locked başarılı.
- [x] npm run typecheck, npm run build ve npm test geçti. 21 Node testi başarılı. Tam src-tauri/Cargo.toml ile cargo test --locked çalıştı. 9 birim ve 3 CLI entegrasyon testi geçti. Yeni CLI testleri kaynak taraması, ignore kapsamı, rapor, fark, aktarım, eski satır reddi, eşikler, gerçek geçici dosyaya yazma ve yedek içeriğini kapsıyor.
- [x] cargo fmt --check geçti. İlk Clippy çalışması döngü içinde iki regex oluşturulmasını bildirdi. Derlemeler döngü dışına alındı. cargo clippy --locked --all-targets -- -D warnings geçti.
- [x] npm run desktop:poll ilk açılışta eksik plugins.updater yapılandırmasıyla kapandı. Yapılandırma eklendi. Kanal olmadan açılış ve güncelleme denetiminde No release channel configured mesajı gözlendi. Doğrudan süreçte macOS bağlantı hataları görüldü. Pencere doğrulaması aynı debug kodunun geçici .app paketiyle yapıldı.
- [x] Vite polling ve macOS WebView ile klasör seçimi, iki sentetik JSON dosyası, üç anahtar ve sıfır bulgu görüldü. İlk yerel onay görünmediği için uygulama içi dialog eklendi. İptal taslağı korudu. Onaydan sonra yalnız iç içe menu.open değişti. Gerçek noktalı anahtar ve dizi değişmedi. Yeniden tarama ve yedekten dönüş sonrası cmp her iki dosyada geçti. SQLite journal kaydı restored, integrity_check sonucu ok.
- [x] npm run desktop:standalone ile gömülü ön yüz derlendi. Test kimliğiyle oluşturulan .app, 1420 portunda sunucu yokken tauri://localhost/ üzerinden açıldı. Klasör taraması ve önceki işlem geçmişi görüldü. Yerel çalışma alanı kaydedildi. Başarı bildiriminin erken silinmesi düzeltildikten sonra tekrar derlendi ve sonraki açılışta Loaded saved workspace görüldü.
- [ ] npm run tauri -- build --no-bundle standart CLI dosya izleyicisi FSEventStreamStart hatası verdi. İki denemede de aynı. Standart paketleme, imzalama, Windows/Linux, gerçek güncelleme ve kapsamlı platform kontrolleri açık. Aşağıdaki diğer açık kutular toplu olarak geçmiş sayılmaz.


## 27 Aralık 2026 · İlk toplu doğrulama

macOS arm64, Node 24.16.0, npm 11.13.0, Cargo 1.99.1. Yalnız sentetik dosyalar ve geçici dizinler kullanıldı. Kısmen uygulanan adımların kutuları açık bırakıldı. Aşağıdaki kayıt, önceki bölümlerdeki “çalıştırılmadı” ifadelerinden daha günceldir.

| Kapsam | Gözlenen sonuç |
|---|---|
| Temiz ön yüz kopyası | `npm ci --offline --no-audit --no-fund` ile 28 paket. `npm run typecheck`, `npm run build` ve `npm test` başarılı. Vite 8.4.4, 41 modül. |
| Derleme düzeltmeleri | İlk TS18048 hatası için öneri isteğine boş metin kontrolü eklendi. Form adları eklenirken oluşan TS1003 ve TS1382 giderildi. Son derleme geçti. |
| Node testleri | İlk 18 testte JSON eksik dizi elemanı ve noktalı anahtar ekleme başarısızdı. Düzeltilip CLI testleri eklendikten sonra **21/21** geçti. JSON, JSONC, JSON5, YAML, PHP, properties, UTF-16 strings, ARB, PO/POT, xcstrings, CSV ve TSV örneklerinde yeniden okuma ve tek değişiklik kontrolü yapıldı. CLI çıkış kodları, CSV önizlemesi ve sentetik güncelleme manifesti de kapsandı. Gerçek imza doğrulanmadı. |
| Chrome | Vite sunucusu 127.0.0.1:1420 için EPERM verdi. Üretim çıktısındaki HTML, CSS ve JS geçici tek dosyada açıldı. B örneği 6 kaynak, 7 satır, 3/6 geçerli. Taslak sonrası 4/6. Geri al ve yinele sayacı 0 ve 1. Altı dil, iki tema, 12 çalışma alanı başlığı, 500 px menü, dil değişimi ve eksik dizi elemanı önizlemesi gözlendi. Form adı uyarısı düzeltildikten sonra son matris kontrolünde konsol temizdi. Gerçek dosya seçici ve sunucu bağlantısı doğrulanmadı. |
| Tarayıcı XML testleri | Vite ile ayrı paketlenen tests/browser-formats.mjs Chrome üzerinde Qt TS, XLIFF 1.2 ve 2, RESX, stringsdict ve Android XML için 6 dosyada toplam 9 metni düzenleyip yeniden okudu. Bozuk XML ve harici DTD reddedildi. Sunucu kullanılabildiğinde /tests/browser-formats.html adresinden tekrarla. |
| Performans | `npm run benchmark` ile 10 dil × 10.000 anahtarda katalog 217 ms, doğrulama 66 ms. `npm run benchmark -- --stress` ile 10 × 50.000 anahtarda 889 ve 205 ms. İki çalışmada da 0 bulgu. Tek ölçüm, yalnız bellek içi sentetik veri. |
| Rust alt kümesi | `cargo fmt --check` ilk çalışmada biçim farkları bildirdi. cargo fmt sonrası geçti. Geçici Cargo projesi doğrudan encoding.rs, rules.rs, files.rs ve migrations.rs kaynaklarını kullandı. Önbellekteki bağımlılıklarla `cargo test --offline` **9/9** geçti. UTF-16, ICU, Unicode uzunluğu, SQLite yeni kurulum, v1 geçmişi, ileri şemayı reddetme, symlink, dosya değişimi ve geri yazma sınandı. Kodlama modülündeki iki Clippy uyarısı düzeltildi ve bu alt kümede `cargo clippy --offline --all-targets --no-deps -- -D warnings` geçti. Bağımlılıklar derlenirken uyarılar vardı. |
| Tam masaüstü | Cargo check iki denemede index.crates.io DNS hatası verdi. Çevrimdışı check, build, test ve Clippy git2 eksikliğinde durdu. Tauri build --no-bundle iki denemede FSEventStreamStart hatası verdi. Tam Rust uygulaması, yerel CLI, IPC, klasör taraması, toplu geri alma, sağlayıcılar, imzalama ve dağıtım henüz doğrulanmadı. |

## A · Kurulum ve derleme

- [x] macOS üzerinde klasör izleme EMFILE verirken Vite polling modunda localhost:1420 HTTP 200 döndü ve geçici TypeScript dosyası için change olayı alındı. npm run typecheck ve node --check scripts/desktop-poll.mjs geçti.
- [ ] npm run desktop:poll ile çevrimiçi tam başlatma, pencere, IPC ve kapatınca portun serbest kalmasını doğrula. Son deneme Cargo aşamasını geçti, macOS pencere bağlantısında durdu. Altıncı tur kaydına bakın.

- [x] Temiz kopyada Node 24 ile npm ci, npm run typecheck ve npm run build çalıştır. Çıktıdaki CSS, JS ve giriş sayfasını aç.
- [x] src-tauri altında Cargo bağımlılıklarını çöz, Cargo.lock değişikliklerini incele. cargo fmt --check, cargo clippy --all-targets -- -D warnings ve cargo test çalıştır. Sıfır test sonucunu özellik kanıtı sayma.
- [ ] npm run desktop:dev ile macOS'ta yerel pencereyi aç. CSP, IPC, klasör seçme ve iptal davranışını kaydet. Tarayıcıda npm run dev ile dosya seçimini ayrıca kontrol et.
- [ ] Koyu ve açık tema, klavye odağı, dar pencere, menü, ekran okuyucu, hata mesajları ve uzun metinleri kontrol et.

## B · Proje ve tarama

Yalnız geçici bir dizinde şu örnekleri oluştur. Kullanıcının gerçek projesini değiştirme.

```json
{"home":{"title":"Hello {name}","save":"Save"},"home.title":"Product","items":["One","Two"],"ok":"OK"}
```

Yukarıdaki dosya en.json, aşağıdaki dosya tr.json olsun.

```json
{"home":{"title":"Merhaba","save":" "},"home.title":"Ürün","items":["Bir"],"ok":"OK","extra":"Fazla"}
```

- [ ] İki dosyayı birlikte aç. İngilizce kaynakta altı metin bekle. Noktalı anahtar ile iç içe yol farklı satırlarda olmalı. Dil değişiminde eksik ve fazla ters dönmeli.
- [x] Masaüstünde locales/en/common.json, locales/tr/common.json ve ikinci bir modül dene. Aynı anahtar farklı gruplarda bağımsız kalmalı. pt-BR, zh-Hant ve belirsiz yolları incele.
- [ ] Gizli dizinler, .gitignore, vendor, node_modules, üst dizine giden symlink, erişim hatası, 2 MiB üstü dosya, 64 MiB toplam, 24 seviye ve 1000 dosya sınırlarını dene. İptal veya hata önceki matrisi korumalı.
- [ ] Dosya seçimini iptal et. Bozuk UTF-8, yinelenen JSON anahtarı, yanlış sözdizimi, derin dizi, boş katalog ve çakışan eşlemeler için uyarı bekle. Başarısız projede sonuçlar sıfır hata diye gösterilmemeli.
- [ ] SQLite ilk açılışı, yeniden başlatma, son sekiz benzersiz yol, yazılamayan dizin ve bozuk DB durumlarını kontrol et. Son projeler otomatik dosya izni vermemeli.

## C · Matris, taslak ve dışa aktarma

- [x] B örneğinde bir eksik, bir boş, bir yer tutucu uyuşmazlığı, bir fazla, bir kaynakla aynı ve iki çevrilmiş satır bekle. Geçerli dolu oranı 3/6 olmalı. Kaynakla aynı uyarısını hata sayma.
- [ ] Anahtar ve değer araması, durum, grup, dil değişimi ve 100 satırlık sayfalama birlikte çalışmalı. Seçili satır filtre sonrası başka değere dönüşmemeli.
- [ ] Merhaba {name} taslağını kaydet. Durum ve sayılar güncellenmeli. Geri al, ileri al, yeni düzenlemeyle ileri geçmişini kes. Modül geçişinde taslakları koru. Proje değişimi ve kapanış uyarısını sınayarak veri kaybını kaydet.
- [ ] Boş değer ve bozuk yer tutucuyla JSON kopyasını engelle. Düzelttikten sonra önizleme ile kopyayı karşılaştır. BOM, CRLF, Unicode, ters eğik çizgi, kaçışlar, sayısal anahtar, emoji, dizi, aynı metnin birden çok tekrarı ve girinti için yalnız seçilen string tokenları değişmeli.
- [ ] Yeni anahtar ve diğer biçimler yalnız taslak listesinde yer almalı. İndirme iptali, tarayıcı ve Tauri indirme davranışı ile orijinallerin bayt bütünlüğünü kontrol et.
- [ ] JSON raporu ve CSV matrisini aç. Virgül, çift tırnak, satır sonu ve formül başlangıçlarında doğru kaçış bekle. Dosya yolları ve hassas metinler açısından raporu incele.

## D · Modüller ve biçimler

- [x] YAML basit eşleme, yinelenen anahtar, etiket, anchor, alias ve özel karakterli metinleri dene. Destek dışı içeriği kayıpsız yazılabilir gösterme.
- [ ] ARB metadata, tekil PO, properties, Android XML, RESX ve XLIFF için basit metin ile karmaşık varyantları karşılaştır. XML DTD ve harici entity erişimi olmamalı. Atlanan alanları kaydet.
- [x] Kaynak taramasını kapalı ve açık dene. JS, TS, JSX, Vue ve PHP çağrıları için yol ve satırı kontrol et. Yorumlar ve dinamik anahtarlar kesin bulgu sayılmamalı. Kullanılmayan adaylar silinmemeli.
- [x] Geçici Git deposunda izlenmeyen, değişmiş ve çakışan dosyaları, yanlış kökü ve dalı kontrol et. Index ve çalışma ağacı değişmemeli.
- [ ] Aynı kaynak metni iki farklı bağlamda dene. Eşleşmeler otomatik uygulanmamalı. Sözlükte terim ekle, sil, dışa aktar. Proje geçişinde terimler sızmamalı.
- [ ] Node 24 ile npm run validate -- en.json tr.json çalıştır. B örneği çıkış 1, geçerli çeviriler 0, bozuk dosya veya yanlış argüman 2 vermeli. JSON çıktısını matris ile karşılaştır.

## E · Uygulama tamamlandıkça açılacak kontroller

Bu bölüm ilk planı gösterir. Kısmen doğrulanan maddelerde tur kayıtlarını esas alın.

- [ ] Tam BCP 47 eşleme, dosya izleyici, artımlı tarama, özel ignore, sanallaştırma ve 10 bin × 10 dil performansı.
- [ ] PHP statik dizi, çoğul PO/POT, Apple biçimleri, JSONC ve diğer adaptörlerde yorum, metadata, sıra ve round-trip kontrolleri.
- [ ] Kontrollü disk yazımı, başlangıç hash kontrolü, bağlantı yarışı, izin, disk dolması, çoklu dosya çökmesi, kurtarma ve kalıcı geri alma.
- [ ] ICU çoğul, HTML, RTL, terim kuralları, kaynak değişimi, istisnalar ve AST tarayıcı doğruluğu.
- [ ] AI için yalnız sahte sağlayıcıyla kimlik, bütçe, iptal, süre aşımı, gizli anahtar ve doğrulama senaryoları. Gerçek ücretli çağrı yapma.
- [ ] Kalıcı bellek, sözlük, içe aktarma, Git geçmişi, CI, kurulum, imza ve güncelleyici. Her işletim sistemi için ayrı sonuç tut.

## F · İkinci geliştirme turunun toplu kontrolleri

Tüm maddeler beklemede. Bu bölüm, yukarıdaki ilk tur beklentileriyle çelişen yerlerde güncel kapsamı belirtir. Özellikle JSON kök anahtarı ekleme, diske uygulama ve proje belleği eklendi. Yalnız geçici dosya ve izole uygulama verisi kullan.

### Faz 0 ve 1

- [x] Mevcut sürümsüz SQLite veritabanından v1 geçişinde son projeleri koru. Boş, kilitli, salt okunur ve ileri sürümlü veritabanını dene. Başarısız geçişi tekrar başlat.
- [x] Altı dilde tüm menü başlıklarını ve yeniden açılışta dil tercihini kontrol et. İç ekranlarda kalan İngilizce metinleri kaydet.
- [ ] Tarama ilerlemesi, hızlı iptal, tarama sırasında proje değiştirme ve yeniden açmayı dene. Önceki projeye ait veriler yeni köke yazılmamalı.
- [ ] Dil eşlemesini yol | dil | grup biçiminde dene. Hatalı BCP 47, aynı grup ve dil, eksik dosya, alt dizin ve özel adlarda sonuçları kaydet.
- [ ] İzlemeyi açıp dışarıdan değiştir, sil ve yeniden adlandır. On saniyelik döngüde uyarı ve yazma engelini dene. İzleme kapalıyken de yazım öncesi çakışma korunmalı.
- [ ] 10.000 satırda ilk, orta ve son anahtara kaydır. Filtre, grup, dil, çok satırlı metin, düzenleyici odağı ve klavye gezinmesinde satır atlanmamalı.

### Faz 2

- [ ] B örneğine kaynakta yeni basit bir kök anahtarı ekle. Hedefe ekleme, değer güncelleme ve bozuk iç içe ekleme dene. Önizlemede gerçek değişikliklerin tamamı görünmeli. Sayısal anahtarlar, BOM ve aynı anahtarın iki kez gelmesi dahil.
- [ ] İki ayrı hedef JSON dosyasını önizle. Birini listeden çıkar ve onayı iptal et. Disk değişmemeli. Onaylanan işlemde yalnız seçili dosyalardaki beklenen metinler değişmeli.
- [ ] Geçici dosya oluşturma, flush, rename ve journal güncellemesinde arıza simüle et. İkinci dosyada hata olunca ilk dosya geri alınmalı. Geri alma da başarısızsa bekleyen kayıt ve dosya adı gösterilmeli.
- [x] Uygulamayı journal oluşturulduktan sonra, ilk rename sonrası ve son kayıt öncesi sonlandır. Yeniden başlatıp aynı kökü tara. Bekleyen kayıtlardan elle kurtar. Dış düzenleme varsa geri yükleme onu ezmemeli.
- [ ] Mutlak yol, üst dizin, symlink değişimi, hard link, izinler, eşzamanlı yazım, büyük boyut, eski tarama ve başka köke ait journal kimliğiyle IPC çağrılarını izole ortamda dene. Yarış koşulları giderilmeden gerçek veride yazmayı doğrulanmış sayma.
- [ ] PHP tek ve çift tırnak, yorum, kısa ve uzun dizi, dinamik ifade, include ve birleştirme dene. Kod çalışmamalı. YAML girintisi ve yorumları, properties, Apple strings kaçışlarını kopyada karşılaştır. Desteklenmeyen yazım reddedilmeli.

### Faz 3 ve 4

- [ ] PO çok satırlı msgid, context, plural, fuzzy, obsolete, POT, XML plurals, inline tags ve DTD dene. Atlanan veya yanlış eşleşen varyantları raporla.
- [ ] ICU iç içe plural, selectordinal, other, apostrof, geçerli yer değiştirme, sayı dizilimi, URL, markup ve satır sonları için doğru ve yanlış örnekleri karşılaştır. Sezgisel sonuçları tam ICU doğrulaması sayma.
- [ ] CSV ve TSV için BOM, kaçış, gömülü yeni satır, eksik sütun, tekrar satır, formül öneki ve değişmiş kaynak dene. İçe aktarma yalnız kullanıcı önizlemesinden sonra taslak oluşturmalı.
- [ ] HTML çıktısında etiketler çalışmamalı. Markdown, JSON, CSV ve ayar çıktılarında gizli bilgi ve kullanıcı yollarını kontrol et.
- [ ] JS, JSX, TS, TSX ve PHP AST taramasında yorum, dinamik argüman, kaçış ve i18n.t çağrılarını dene. Vue eşleşmelerini ayrı değerlendir. Git HEAD olmayan depo, büyük diff, staged ve unstaged değişiklikler, geçmiş ve indeks bütünlüğünü kontrol et.

### Faz 5 ve 6

- [ ] Aynı ve farklı proje köklerinde gözden geçirilmiş eşleşme ve terim kaydet, kapat, yeniden yükle, sil. Bağlam ve dil çifti korunmalı. Terim değişiminde bulgu güncellenmeli.
- [ ] Sağlayıcıları sahte HTTP yanıtları ve geçici kimlik deposuyla sınırla. Ücretli istek gönderme. Onaydan önce ağ isteği, yönlendirme, istenmeyen veri, günlük veya SQLite içinde API anahtarı olmamalı.
- [ ] Hatalı model, 429, 401, süre aşımı, bozuk JSON, 64 KiB sınırı, boş sonuç, bozuk placeholder, ret ve düzenlenip kabul durumlarını dene. Kabul yalnız taslak üretmeli.
- [ ] Apple xcstrings dil ve varyasyonları, stringsdict, ARB metadata, JSONC yorum ve trailing comma, JSON5 destek dışı söz dizimi, XLIFF 1.2 ve 2.x, RESX tipleri için gerçek kapsamı kaydet.

### Faz 7 ve 8

- [ ] Node 24 ile npm run validate -- scan en.json tr.json komutunu ve diff, export, report, validate kiplerini dene. CLI ve UI bulgularını karşılaştır. Rust çalıştırılabilir dosyasında scan ve references komutlarına geçici kök ver. İçerik sızıntısı ve disk değişimi olmamalı.
- [ ] Elle tetiklenen CI tanımını incele. Rust sürümleri, keyring, tree-sitter gramerleri, TLS, Linux sistem paketleri, Tauri izinleri ve platform ikonlarını doğrula. CI tetikleme ve yayın ayrı işlemlerdir.
- [ ] npm run benchmark ve npm run benchmark -- --stress ile sentetik 10.000 ve 50.000 anahtar ölçümlerini kaydet. UI kaydırma, RAM ve gerçek cihaz süreleri ayrıca ölçülmeli.
- [ ] npm run desktop:icons ve npm run desktop:package işlemlerini izole kopyada çalıştır. Her işletim sisteminde temiz kurulum ve açılışı kontrol et. İmza ve notarization sonuçlarını ayrı kaydet.
- [ ] Güncelleme URL ve anahtarı yokken ağ isteği olmamalı. Yerel deneme kanalında iki imzalı sürümle geçersiz imza, sürüm değişimi, kullanıcı iptali, taslak varken engel, kesilen indirme, kurulum ve yeniden açılışı sınayarak sonuçları kaydet. Üretime yayın yapma.

### Ek kabul maddeleri

- [x] Masaüstünde taslak kaydet, yeniden aç ve yükle. Hedef metin değişmişse kayıt geri yüklenmemeli. Eski kayıt, 4 MiB üst sınırı, yanlış kök ve bozuk veri durumlarında mevcut oturumu koru.
- [ ] Karakter sınırı ve gerekçeli istisna ekle. Dil veya değer değiştiğinde eski istisna uygulanmamalı. Yeniden denetleme ve yerel kayıt sonrası sonucu karşılaştır.
- [x] npm run import -- --dry-run en.json tr.json matrix.csv ile geçerli, hatalı ve yinelenen satırları dene. Disk içeriği sabit kalmalı. CLI ve arayüzde aynı bulguları bekle.

## G · Üçüncü geliştirme turu

Bu bölüm ilk planı gösterir. Kısmen doğrulanan maddelerde tur kayıtlarını esas alın.

- [ ] Faz 0. Altı dilde proje, matris, geçmiş, bellek, AI ve ayar kontrollerini değiştir. Alan değerleri, dosya anahtarları ve kullanıcı içerikleri çevrilmemeli. İngilizce kalan açıklama, hata ve erişilebilirlik metinlerini listele.
- [ ] Faz 1. İzlenen proje içinde ekleme, silme, yeniden adlandırma, .gitignore değişimi ve erişim hatasını dene. Yenilemede aynı içerikli dosyaların ayrıştırma önbelleği kullanılmalı. Taslak varsa onaydan önce kaybolmamalı. Bölge, yazı sistemi, alt çizgi, sayısal bölge, üç harfli dil, özel etiket ve ad alanı çakışmalarını dene.
- [x] Faz 2. JSON içinde eksik üst nesne, ortak üst nesneye iki yeni anahtar, sayısal üye adı, dizi ve gerçek noktalı anahtarları karşılaştır. İlk, orta, son ve tek üye silme, aynı adla yeniden adlandırma ve çakışma senaryolarını dene. Kaynak kod otomatik değiştirilmemeli.
- [ ] Statik PHP uzun ve kısa dizi, ters eğik çizgi ve tek tırnak ile salt metin değişimini doğrula. Dinamik PHP, değişken, yorumla gizlenmiş kod, dizi dışına taşma ve fonksiyon çağrısı reddedilmeli. YAML girinti, yorum, veri türü, BOM ve CRLF korunmalı. Destek dışı dosya yazımı engellenmeli.
- [ ] Faz 3. PO çok satır, msgctxt, fuzzy ve çoğul girişlerini değiştir. XML, Android çoğul, XLIFF ve RESX için özel karakterleri yeniden aç. Inline etiket, yorum, CDATA ve belirsiz segmentlerde kayıplı değişiklik engellenmeli. Çıktıyı bayt düzeyinde karşılaştır.
- [ ] ICU iç içe select ve plural, offset, tam sayı dalları, çift apostrof, sayı ve tarih kalıpları, eksik other, fazla kapanış, aynı varyant ve farklı dillerde çoğul sınıflarını dene. Kaynak ve hedef argümanları karşılaştır.
- [ ] Faz 4. Vue script setup, şablon interpolasyonu, direktif ve yorumları tara. Tek ve çok namespace, aynı anahtarın iki modülde kullanımı ve dinamik t çağrılarını karşılaştır. History içinde eklenen, değişen, silinen ve yeniden adlandırılan anahtarları gerçek dosya farkıyla karşılaştır.
- [ ] Faz 5. Yakın eşleşmelerin sıralamasını, bağlamı ve farklı dil çiftlerini dene. Sahte sağlayıcıyla istek ve karakter sınırı, işlem sırasında iptal, iptalden sonra geç dönen yanıt, 429, zaman aşımı, başarısızları tekrar deneme, düzenle, kabul ve reddet akışlarını kontrol et. Kabul öncesinde taslak oluşmamalı. İptal edilmiş HTTP isteğinin sağlayıcıda ücret üretmediği varsayılmamalı.
- [ ] Faz 6. Yerel klasör taramasında JSON5 tek tırnak, yorum, tırnaksız üye, hex, trailing comma ve yinelenen anahtarı dene. Tarayıcıdaki sınırlı profil ile karşılaştır. ARB metadata ve Apple varyasyonlarını incele. Düzenlenemeyen biçimler için yazma düğmesi sunulmamalı.
- [ ] Faz 7. Yerel çalıştırılabilir dosyada validate en.json tr.json ve apply en.json tr.json reviewed.json --dry-run dene. Önizlemede disk aynı kalmalı. Yalnız geçici kopyada --write ile yedek, bozuk dosya, kaynakla aynı hedef, yetki ve dış değişim kontrollerini dene. Yerel, Node ve arayüz sonuçlarını karşılaştır. Gelişmiş kuralların kaydı, yeniden açılması ve ayar çıktısını denetle.
- [x] Faz 8. website/index.html taslağını dar ve geniş ekranda, klavye ve açık/koyu sistem tercihiyle incele. Logo yolu ve geliştirme durumu doğru olmalı. İmza, canlı dağıtım, domain ve yayın işlemleri bu testin dışında.

## H · Son geliştirme turu

Bu bölüm ilk planı gösterir. Kısmen doğrulanan maddelerde tur kayıtlarını esas alın.

- [ ] Altı dilde ana menü, durum, ekran okuyucu etiketleri, hata mesajları, dil değişimi ve HTML lang değerini incele. Kullanıcı metni, model adı ve dosya yolu çevrilmemeli. Çevrilmeden kalan metinleri kaydet.
- [ ] Özel dosya yolunu ve özel dil takma adını eşle. Klasör dışındaki veya ignore kapsamındaki dosya okunmamalı. Bölge ve Apple .lproj adlarını karşılaştır.
- [ ] İzlemeyi aç. İçeriği eşsiz bir dosyayı yeniden adlandır ve sonra aynı içeriğe sahip iki dosyayı taşı. Yalnız kesin eşleşmede özel eşleme taşınmalı. Taslak, açık düzenleyici, yazma işlemi ve hazırlanmış önizleme varken yenileme bunları kaybetmemeli. Bozuk ve kaybolan tüm dosyalarda önceki görünüm korunmalı.
- [ ] JSON5 ve JSONC yorumları, tek tırnak, kaçış, dizi, trailing comma ve tırnaksız anahtarlarda yalnız seçilen değerin değiştiğini bayt düzeyinde karşılaştır. Yinelenen ve belirsiz anahtarların yazımı engellenmeli.
- [ ] Apple xcstrings aynı anahtarın farklı dilleri, cihaz ve plural varyasyonlarında birden fazla hedefi düzenle. stringsdict üstbilgisi, anahtar sırası, metadata ve seçilmeyen varyantlar aynı kalmalı. Eksik stringUnit durumunu dene.
- [ ] XML ve XLIFF iç içe etiketler, boş kod, entity, yorum ve çoklu segmentlerle açılmalı. Sabit kod işaretçisi eksikse veya sırası değişmişse dışa aktarma durmalı. Değişmeyen etiketler öznitelikleriyle korunmalı. CDATA ve desteklenmeyen içerik güvenli biçimde reddedilmeli.
- [ ] ICU spellout, ordinal, duration, number/date stilleri, tırnak kaçışı, sayısal tam eşleşme ve hatalı varyantı incele. Aynı mesajdaki etiket, bağlantı ve satır sonu hataları da görünmeli.
- [x] Aynı dosyada farklı fonksiyonlara ait useTranslation çağrıları, takma adlar, açık ns parametresi ve şablon değişkenlerini dene. Dinamik önek yalnız aday olmalı. Kullanımı belirsiz anahtarlar otomatik silinmemeli.
- [ ] Gerçek sağlayıcı çağırmadan, sahte yanıtlarla OpenAI isteklerinde model fiyatı, pozitif USD sınırı, tekli ve toplu ortak rezerv, tekrar deneme, iptal ve eşzamanlı istekleri dene. Limit aşımında ağ isteği çıkmamalı. Model değişince fiyatlar sıfırlanmalı. Yerel sağlayıcı fiyat gerektirmemeli. Tahmini rezervi gerçek fatura gibi göstermemeli.
- [ ] Rust validate için JSON, JSONC, JSON5, YAML, ARB, XML, XLIFF ve RESX çiftleri kullan. Node ve arayüzle ortak kuralları karşılaştır. CLI apply genişletilmiş biçimlerde yazmayı reddetmeli. UI ve CLI için boş kaynak, metadata, markup ve satır sonu kapsamını belgeleyin.
- [ ] Son aşamada izole kopyada bağımlılık çözümleme, tür denetimi, Rust kontrolleri, derleme, çalışma zamanı, CI, yarış/çökme kurtarma, platform paketleri ve imzalı güncelleme provasını A–G ile birleştir. Yayın ve ücretli istek başlatma.

## I · Proje kuralları, biçimler ve dağıtım hazırlığı

Bu bölüm ilk planı gösterir. Kısmen doğrulanan maddelerde tur kayıtlarını esas alın.

- [ ] Menü dilini altı dil arasında değiştir. Silme, geri alma, anahtar adı, güncelleme, AI onayı, toplu tekrar ve SQLite bildirimlerinde yer tutucuların doğru sayı, yol, sürüm ve modelle değiştiğini kontrol et. Kullanıcı metnindeki süslü parantezler ikinci kez yorumlanmamalı.
- [ ] Reports ekranından workspace.json dışa aktar. Dosyada hedefe ait kardinal ve sıra sayısı sınıfları, eşlemeler, terimler, uzunluk ve noktalama ayarları olmalı. Kimlik bilgisi ve taslak içeriği bulunmamalı.
- [ ] npm run validate -- en.json tr.json --config workspace.json ve visual10n validate en.json tr.json --config workspace.json sonuçlarını aynı dil çiftinin matris bulgularıyla karşılaştır. Boşluk, Unicode uzunluk, yasaklı sözcük, tercih edilen çeviri, son noktalama ve hatalı ayar şemalarını ayrı dene.
- [ ] ICU iç içe select, plural, selectordinal, offset, tam sayı dalları, yinelenen seçenek, other eksikliği, tırnaklı ayraçlar, stil ve derinlik sınırı için yerel CLI ve arayüz sonuçlarını kaydet. Ayarsız CLI ile dışa aktarılan hedef sınıfları kullanılan CLI arasındaki farkı kontrol et.
- [ ] Yerel validate ile PHP sabit dizi, PO bağlam ve çoğul, Apple strings ve properties girdilerini karşılaştır. Dinamik PHP çalıştırılmamalı. Farklı biçimleri aynı dosya grubu gibi yazmaya çalışma engellenmeli.
- [ ] Her yazılabilir CLI biçiminde visual10n apply SOURCE TARGET COPY --dry-run --config workspace.json ile başla. Hedefin değişmediğini doğrula. Geçici hedefte --write kullan, yedek içeriğini karşılaştır. Eski anahtar kaybı, bozuk biçim, eşit kaynak ve hedef, dış düzenleme, eksik alan ve PHP yazımı engellenmeli.
- [x] JSON5 içinde kaçışlı tek ve çift tırnak, Unicode ve hex, satır devamı, köşeli parantezli gerçek anahtar ve dizi indisini karşılaştır. Önceki değer farklıysa yama oluşmamalı. Apple kataloglarında aynı metne sahip farklı varyantları ayrı dene.
- [ ] PO yorum, referans, bağlam, msgid_plural ve fuzzy bayrağını matriste incele. Fuzzy çeviriler gözden geçirilmiş belleğe kendiliğinden eklenmemeli. Kaydetme sonrası diğer alanlar aynı kalmalı.
- [x] Tek CDATA düğümünde özel karakterleri değiştir ve ayraçların korunduğunu denetle. Geçersiz kapanış dizisi, yorum ve düz metinle karışık CDATA kayıplı yazılmamalı.
- [ ] Dağıtım provasını docs/distribution.md ile izole ortamda yap. Eksik anahtar, ayrı platform imzası, eksik .sig, hatalı URL, yinelenen platform, aynı dosya adı ve mevcut latest.json için beklenen hataları incele. İmza geçerliliğini ayrıca doğrula. Gerçek yayın yapma.

## J · Biçim uyumluluğu ve dosya bütünlüğü

Bu bölüm ilk planı gösterir. Kısmen doğrulanan maddelerde tur kayıtlarını esas alın.

- [ ] Önce bağımlılıkları çöz, ardından `npm run typecheck`, `npm run build`, `cargo check --manifest-path src-tauri/Cargo.toml` ve `cargo test --manifest-path src-tauri/Cargo.toml` çalıştır. Önceki bölümleri de uygula.
- [ ] Her profil için değişiklik yapmadan açıp kapat. SHA-256 aynı kalmalı. Tek hücre değiştir, farkı incele, indir veya geçici klasöre uygula. Yeniden açınca yalnız seçili değer değişmeli. Geri yükleme sonrası baytları özgün kopyayla karşılaştır.
- [ ] UTF-8 BOM ve BOM’suz, UTF-16 LE/BE, CRLF/LF, emoji, bozuk kod birimi, dış düzenleme ve boyut sınırlarını dene. CLI yedeği dahil kodlama korunmalı.
- [ ] JSON/JSONC/JSON5 örneklerinde gerçek noktalı anahtarı, iç içe alanı ve diziyi ayrı düzenle. Tek tırnak, yorum, son virgül, kaçış, yinelenen anahtar ve bozuk ayraçları dene. ARB için @@locale, @key, ICU ve yer tutucu bilgilerinin değişmediğini incele.
- [ ] YAML blok, alıntılı anahtar, liste, yorum ve normal ünlem karakterini dene. Ortak anchor ve alias düzenlenememeli. Döngü, genişleme sınırı, özel etiket ve merge alanları kayıplı yazılmamalı.
- [ ] PHP kısa ve uzun statik dizilerde iç içe anahtarları masaüstü ve CLI ile karşılaştır. Yorum, sayısal indis, tek tırnak, kaçış ve skalerleri dene. Dinamik ifadeler çalıştırılmamalı. Properties için boş değer, kaçışlı ayraç ve boşluk, devam satırı ve Unicode dene.
- [ ] messages.pot ile tr.po eşleşmeli. POT kaynağı değiştirilememeli. Başlık, eski kayıt, bağlam, çoğul, çok satırlı msgstr, fuzzy ve yorumları kontrol et.
- [ ] Android values, values-pt-rBR, string-array, plurals, translatable=false ve satır içi etiketleri dene. RESX açıklamaları görünmeli, sayısal ve ikili değerler düzenlenmemeli. Harici DTD ve entity reddedilmeli.
- [ ] XLIFF 1.2 ve 2.x için çoklu dosya, aynı unit içindeki farklı segmentler, eksik ve kendiliğinden kapanan hedef, ad alanı ve kod sırasını dene. Qt TS için bağlam, numerus, kaynak dili ve eski iletileri dene. TypeScript hiçbir durumda çeviri hedefi olmamalı.
- [ ] Apple strings yorum ve kaçışları, stringsdict çoğulları, xcstrings sourceLanguage, shouldTranslate, state ve cihaz varyantlarını karşılaştır. Sentezlenen kaynak metin yazılamamalı.
- [ ] CSV/TSV içinde sütun sırası, atlanan sütun, Group, alıntı, çift tırnak, çok satırlı hücre, tekrarlı anahtar, çakışan dil ve formül riskini dene. Hatalı son satırdan önceki kayıtlar matrise sızmamalı.
- [ ] Genel bakıştaki profil, kodlama ve salt okunur durumunu altı dilde dene. Masaüstü ile tarayıcı farklarını ve CLI kapsamını kaydet. Her profilin sonucu ayrı doğrulanana kadar web sitesinde tam uyumluluk iddiası kullanma.

## K · Yerel CLI, raporlar, kodlama ve proje belgeleri

Bu bölüm ilk planı gösterir. Kısmen doğrulanan maddelerde tur kayıtlarını esas alın.

- [ ] Boş veritabanı, sürüm 1 kopyası ve desteklenmeyen ileri şema ile açılışı dene. Sürüm 2 geçişi yalnız bir kez gerçekleşmeli. Eski işlem, taslak ve bellek kayıtları korunmalı. Yeni kayıtlarda encoding alanını doğrula.
- [ ] UTF-16 LE dosyasını taramadan sonra metni değiştirmeden BE yap. İzleyici bunu algılamalı. Uygulama, geri alma ve yarıda kalan toplu yazma sırasında dış değişikliğin ezilmediğini kontrol et. Eski kayıtlarda kodlama bilinmediği için bu sınırı ayrıca belgele.
- [x] [CLI kılavuzundaki](docs/cli.md) diff, report, export ve import --dry-run komutlarını sentetik en.json ve tr.json kopyalarıyla dene. Eklenen, silinen ve değişen anahtarlar ayrılmalı. Dışa aktarılan JSON içinde yalnız value değiştir. İçe aktarma önizlemesi hiçbir dosya veya günlük kaydı yazmamalı.
- [x] İçe aktarmada yinelenen, eksik, eski veya bilinmeyen satır, bozuk sürüm, silme isteği, 2 MiB üstü belge ve kaynak çatışmasını dene. Kısmi satır listesinde değişmemiş hedeflerin de kalite kontrolüne girdiğini doğrula.
- [ ] Rust ve Node için info, warning ve error eşiklerini kaynakla aynı metin, fazla anahtar ve eksik çeviriyle karşılaştır. Eşiksiz report 0, seçilen eşikte bulgu 1, geçersiz komut 2 dönmeli. Eşik apply kurallarını gevşetmemeli. Node tarafında BOM işaretli UTF-16, JSON5 ve POT örneklerini de dene.
- [ ] Raporlarda dört kaynak anahtarı için bir boş, bir hatalı, iki geçerli çeviri hazırla. Aynı metin çiftini kullanan iki geçerli anahtardan birini onayla. Doluluk %75, tamamlanma %50, inceleme %25 ve bellek eşleşmesi %50 olmalı. Onaylanan metni değiştir, kaydet ve yeniden yükle. Eski bellekte kimliği olmayan kayıtlar inceleme oranını artırmamalı.
- [ ] Hedef seçilmediğinde veya kaynak sayısı sıfırken oranlar null kalmalı. Yok sayılan bulgular kalite oranını artırmamalı. Grup özetleri, zaman damgası, taslaklar, dinamik adaylar ve kaynak taraması kapalı durumunu JSON, HTML ve Markdown çıktılarında incele. HTML ve Markdown içeren anahtarlar çalıştırılmamalı.
- [ ] Sahte sağlayıcıyla tekli ve toplu talep, kabul, ret, iptal ve hata sayılarını izle. Rapor sayaçlarında metin veya sır bulunmamalı. Salt okunur kaynaklar ve kilitli YAML alanları AI veya tablo içe aktarımı üzerinden değiştirilememeli.
- [ ] Elle başlatılan CI iş akışındaki örnek doğrulamayı üç platformda incele. Ekran görüntüleri, bağımlılık lisansları, platform imzaları ve güncelleme provası için docs/distribution.md listesini uygula. Ayrı yayın onayı olmadan dağıtım yapma.
