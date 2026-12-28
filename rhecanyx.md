# VisuaL10n — Rhecanyx web sitesi içerik kaynağı

> Durum: Yerel doğrulama sürüyor. Bu dosyada belirtilen ürün hedeflerinin bazıları **kısmen kodlandı, doğrulanmadı**; tamamlanmış veya yayınlanmış işlevler olarak sunulmamalıdır.
> Kaynak: [VisuaL10n-Codex-Proje-Baslangic.md](VisuaL10n-Codex-Proje-Baslangic.md), 22 Aralık 2026, sürüm 1.0.
> Bu dosya, Rhecanyx web sitesi üzerinde VisuaL10n sayfasını hazırlayan proje tarafından okunmak üzere tutulur. Uygulamadaki doğrulanmış değişikliklerle birlikte güncellenmelidir.

**Doğrulanan düzenleme akışı** — Kaynak ve hedef metin geniş ekranda yan yana görünür. Yazarken karakter sayısı ve kalite durumu güncellenir. Taslaklar geçmişte incelenebilir. Kullanıcı filtreleri temizleyebilir ve kaynak ile hedef dilleri değiştirebilir. Tarayıcıda sentetik JSON ile denendi. macOS uygulamasında yeni düzenleyicinin açılışı ve hedef odağı doğrulandı. Taslak kaydı dosyayı değiştirmez.

## Tüm dillerin anahtar karşılaştırması

Genel bakışta kullanıcı temel dili seçer. Her dil için dosyalar, anahtar toplamı, eksik anahtarlar, boş çeviriler ve fazlalıklar görünür. Eksik anahtarlar listesi kaynak cümleyi ve o anahtarın bulunmadığı dilleri gösterir. Dil seçildiğinde ilgili karşılaştırma açılır. Beş dil içeren JSON, JavaScript ve PHP örneği macOS üzerinde tarandı. Statik JavaScript ve TypeScript desteği salt okunurdur. Dil bilgisi belirsiz dosyalara kullanıcı dil ve grup atayabilir. Tüm betikleri veya her dosya biçimini okuyabildiği iddia edilmemelidir.

## 28 Aralık 2026 · Ayarlar ve dil desteği

Ayarlar proje açmadan kullanılabilir. Genel bölümünden arayüz ve sonraki projeler için varsayılan kaynak dili seçilebilir. Görünüm bölümünde açık veya koyu tema seçilir. Kalite kuralları açık projeye uygulanır. Hakkında bölümünde sürüm ve masaüstü güncelleme denetimi bulunur. Test paketinde yayın kanalı bağlı değildir.

Arayüzde 14 dil seçeneği vardır. İngilizce, Türkçe, Almanca, Fransızca, İspanyolca ve İtalyanca ortak sözlükteki tüm anahtarlara sahiptir. Portekizce, Hollandaca, Lehçe, Rusça, Ukraynaca, Japonca, Çince ve Korece kısmen çevrilmiştir. Bazı metinler İngilizce görünür. Site bunu 14 eksiksiz çeviri olarak tanıtmamalıdır.

Projenin İngilizce dosyası içermesi gerekmez. macOS üzerinde Japonca kaynak ve Türkçe hedef kullanılarak düzenleme, önizleme, dosyaya uygulama, yeniden tarama ve yedeğe dönüş doğrulandı. [Kullanım kılavuzu](using.md) örnek dosyalar içerir.

## 27 Aralık 2026 doğrulama kaydı

macOS arm64 üzerinde geliştirme sürümü derlendi. 21 Node, 9 Rust birim ve 3 yerel CLI entegrasyon testi geçti. Gömülü arayüz Vite sunucusu olmadan açıldı. İki sentetik JSON dosyasıyla klasör seçimi, matris, taslak, fark önizleme, iptal, onaylı yazma, geçmiş ve geri yükleme denendi. Geri yüklenen dosyalar özgün kopyalarla bayt bayt eşleşti. Çalışma alanı kaydı yeniden başlatma sonrasında yüklendi.

Bu sonuçlar yalnızca belirtilen geliştirme ortamı ve senaryoları kapsar. İmzalı yükleyici, genel biçim uyumluluğu ve diğer platformlar doğrulanmadı. İndirme bağlantısı açılmamalı. Ayrıntılar [test.md](test.md) dosyasındadır.

## Ürün kimliği

| Alan | İçerik |
|---|---|
| Ürün adı | VisuaL10n |
| Üretici | Rhecanyx Open Source |
| Kategori | Açık kaynaklı, local-first masaüstü yerelleştirme stüdyosu |
| Kısa açıklama | Çok dilli yazılım projelerinin çeviri dosyalarını tek çalışma alanında incelemek, düzenlemek ve doğrulamak için geliştirici aracı. |
| Slogan | Every language. One workspace. |
| Web başlığı | VisuaL10n. In motion. |
| Önerilen adres | https://visual10n.rhecanyx.com — **plan**, yayın durumu doğrulanmadı |
| Hedef kitle | Yazılım geliştiricileri, çevirmenler ve küçük ürün ekipleri |
| Mevcut durum | Ürün şartnamesi, marka görselleri ve tüm ana modüller için gezilebilir arayüz önizlemesi mevcut. İlk yerelleştirme akışları kodlandı. Doğrulama ve dağıtım bekliyor. |

VisuaL10n, çeviri kaynaklarını kullanıcının kendi proje dosyalarında ve Git deposunda tutmayı hedefler. Temel kullanım için hesap, zorunlu bulut bağlantısı veya AI servisi gerekmeyecektir. AI desteği ayrı bir isteğe bağlı özellik olarak planlanır.

## Web sitesi için yayın ilkesi

- Aşağıdaki modül açıklamaları tam ürün hedefleridir. Kısmi çalışmalar için geliştirme kaydını esas al. Tasarım maketi, şartname veya boş ekran bir özelliğin çalıştığı anlamına gelmez.
- Özellik kartları yalnız uygulamada gerçekleşen ve doğrulanan işlevlere göre **Çalışıyor ve test edildi**, **Uygulandı, doğrulanmadı** veya **Planlandı** durumuna geçirilmelidir.
- İndirme, GitHub, dokümantasyon ve bağış düğmeleri ancak gerçek ve doğrulanmış hedefleri varsa etkinleştirilmelidir. Şu an indirme için uygun ifade: **Geliştirme aşamasında**.
- Desteklenen biçim, işletim sistemi, AI sağlayıcısı, güvenli yazma ve performans iddiaları test kanıtı olmadan yayımlanmamalıdır.
- Ekran görüntüsü kullanılırsa gerçek uygulamadan alındığı doğrulanmalı; maket veya örnek veri açıkça etiketlenmelidir.

## Geliştirme kaydı · Uygulandı, doğrulanmadı

Bu bölüm web sitesi için geliştirme haberi olarak kullanılabilir. Çalışan özellik veya platform desteği iddiaları toplu doğrulamayı bekliyor.

- Proje seçiminde özel dosya ve dil eşlemesi, tarama ilerlemesi ve yüklü dosyaların isteğe bağlı izlenmesi kodlandı. Menü başlıkları 14 dil paketinde yer alır. İç ekranların çevirisi sürüyor.
- Matris görünür satırları işler. Kaynak ve hedef dil karşılaştırması, eksik değer, yer tutucu, terim, uzunluk ve temel çoğul kontrolleri ile gerekçeli istisnalar eklendi.
- Masaüstünde JSON değişikliklerini önizleme, seçili dosyaları onayla uygulama, yerel işlem günlüğü ve yedeğe dönme akışları yazıldı. Tek JSON dosyasıyla geri yükleme doğrulandı. Çok dosyalı çökme senaryoları bekliyor.
- Sınırlı PHP, YAML, Apple strings ve properties kopya çıktıları ile PO, XML, Apple katalogları, ARB, XLIFF, RESX ve yorumlu JSON okuma kodu var. Tam biçim desteği doğrulanmadı.
- Kaynak kodu referansları, Git farkı ve geçmişi, CSV/TSV içe aktarma önizlemesi, HTML, Markdown, CSV ve JSON çıktıları eklendi.
- Taslak, sözlük ve gözden geçirilmiş çeviri belleği masaüstünde kullanıcı isteğiyle yerel olarak kaydedilebilir. Tek metin için Ollama veya OpenAI önerisi, kullanıcı incelemesi ve taslağa alma akışları kodlandı. Sağlayıcı entegrasyonları sınanmadı.
- CLI, elle başlatılan CI, ölçüm betiği, paketleme ve güncelleme yapılandırması hazırlandı. İmzalı sürüm, doğrulanmış performans ve indirme bağlantısı yok. [Test planı](test.md) beklemede.

### Son geliştirme turu · Doğrulama bekliyor

- İzleme yeni dosya adaylarını da arıyor. Kullanıcı yenilemeyi başlattığında aynı kalan girdilerin ayrıştırılmış içeriği tekrar kullanılabiliyor.
- İç içe JSON anahtarları, hedef anahtar adı değişikliği ve silme önizlemesi eklendi. Kısıtlı PHP, YAML, PO, XML ve ilişkili biçimler için dosya uygulama kodu yazıldı. Karmaşık varyantların desteği henüz doğrulanmadı.
- Menü ve ortak kontroller ayrı JSON dosyalarına taşındı. Bazı açıklamalar ve hata metinleri İngilizce kaldı.
- ICU seçim ve çoğul yapıları, terim, boşluk ve noktalama denetimleri genişletildi. Vue kaynak incelemesi ve işlem geçmişinde anahtar farkları eklendi.
- İncelenmiş bellekte benzerlik sıralaması ve toplu öneriler için istek sayısı, karakter sınırı, iptal ve elle tekrar deneme eklendi. Kullanıcının girdiği birim fiyatlarla panel bazında tahmini USD sınırı eklendi. Sağlayıcı faturası bu tahminden farklı olabilir.
- Yerel JSON5 okuma, JSON komut satırı doğrulaması ve incelenmiş kopyayı yedekle uygulama kodlandı. Web sitesi taslağı yereldir. Test, imza ve yayın bekliyor.

### Son eklemeler · Toplu test bekliyor

- Taslaksız klasörlerde otomatik yenileme ve benzersiz içerik eşleşmesiyle taşınmış dosya eşlemesini koruma kodlandı.
- JSON5 ve Apple kataloglarında mevcut metinlere yönelik düzenlemeler, XML satır içi kod işaretleri, çoklu XLIFF segmentleri ve ek ICU biçimleri için kod eklendi.
- Kaynak taramasında kapsam ve takma adlar ile dinamik anahtar önekleri değerlendiriliyor. Çalışma zamanına bağlı kullanımlar aday olarak kalıyor.
- OpenAI tekli ve toplu önerileri için kullanıcı fiyatına dayalı ortak tahmini maliyet kontrolü eklendi. Panelden çıkıldığında hesap sıfırlanır.
- Komut satırı doğrulama kapsamı genişletildi. Biçim desteği, platformlar ve güvenli yazma iddiaları test sonuçları beklenerek yayımlanmalı.

### Proje kuralları ve sürüm hazırlığı · Doğrulanmadı

- Proje ayarları terimler, dil çiftine ait çoğul sınıfları ve kalite kurallarıyla dışa aktarılacak şekilde genişletildi. Komut satırında bu ayarları okuyan doğrulama ve aynı biçimdeki incelenmiş kopyayı uygulama kodu eklendi.
- PO için bağlam, yorum, kaynak referansı, çoğul metni ve inceleme gerektiren fuzzy işareti görünümü eklendi. XML tek CDATA bloğunu koruma ve JSON5 kaçışlı anahtar eşleme kodu güncellendi.
- Dinamik onay mesajları altı dile bağlandı. İmzalı paketleme profili ve yerel güncelleme manifesti hazırlığı eklendi. Henüz imzalanmış uygulama, çalışan dağıtım kanalı veya doğrulanmış indirme bağlantısı yok.

## Temel değer önerisi

VisuaL10n, farklı dillerdeki dosyaları ve ad alanlarını görsel bir matriste bir araya getirmeyi; eksik, boş, tutarsız veya geçersiz çevirileri kanıtlarıyla göstermeyi; değişiklikleri dosyaya yazmadan önce gerçek fark olarak inceletmeyi amaçlar. Kaynak kodundaki çeviri anahtarı kullanımları, Git değişiklikleri, yerel çeviri belleği ve isteğe bağlı AI önerileri aynı çalışma alanında erişilebilir olacaktır. Ürün, geliştiricinin mevcut dosya ve Git akışına uyacak şekilde tasarlanır.

## Özellikler ve ayrıntıları

### 1. Projeler ve çalışma alanları — Planlandı

Bir klasör veya seçili dosyalar açılarak yerelleştirme projesi oluşturulması planlanır. Uygulama dil dosyalarını, dilleri ve ad alanlarını keşfedecek; kullanıcı kaynak dili, hedef dilleri, dosya eşlemesini ve tarama kapsamını doğrulayacaktır. Birden fazla proje, son açılanlar, favoriler ve monorepo içindeki modül grupları destek hedefidir. `pt-BR` ve `zh-Hant` gibi BCP 47 etiketleri ile projeye özel locale eşlemesi öngörülür. Tarama iptal edilebilir olacak; kapsam, izinler ve dış değişiklikler açıkça gösterilecektir.

### 2. Görsel çeviri matrisi — Planlandı

Ana düzenleyici, her çeviri anahtarını satır; kaynak ve hedef dilleri sütun olarak gösterecek. Arama, sıralama, sorun filtreleri, ad alanı ağacı, sütun seçimi ve büyük projelerde sanallaştırılmış kaydırma planlanır. Yan ayrıntı paneli kaynak ve hedef metni, dosya konumunu, yorumları, placeholder'ları, çoğul varyantları ve gözden geçirme durumunu gösterecek. Tekil ve toplu düzenlemeler önce taslakta tutulacak; geri alma, doğrulama ve fark önizlemesinden sonra dosyaya uygulanacaktır.

### 3. Biçim desteği — Kodlandı, toplu doğrulama bekliyor

Aşağıdaki kapsam geliştirme bilgisi olarak tutulur. Web sitesinde doğrulanmış destek veya kayıpsız yazma garantisi olarak yayımlanmasın. Genel bakışta dosyanın kodlaması, düzenleme kapsamı ve yeniden okuma testi ayrı gösterilir. Masaüstünde klasöre yazma, tarayıcıda incelenmiş kopyayı indirme akışı bulunur.

| Biçim | Hazırlanan kapsam | Sınır |
|---|---|---|
| JSON, JSONC, JSON5 | İç içe yollar, dizi indisleri, noktalı anahtarlar ve yorumlu dosyalarda metin konumları | Yapısal düzenleme JSON ile sınırlı |
| YAML/YML, PHP | İç içe alanlar, blok metinler, statik kısa ve uzun PHP dizileri | Paylaşılan YAML değerleri kilitli. Dinamik PHP reddedilir |
| PO/POT | Bağlam, çoğul, açıklamalar, referanslar ve fuzzy işareti | POT salt okunur kaynak |
| XML, Android, RESX | Metin dizileri, çoğullar, açıklamalar ve satır içi etiketler | Karma içerik önizlemeyi engelleyebilir |
| XLIFF 1.2/2.x, Qt TS | Gömülü kaynak ve hedef dilleri, bölüm ve bağlam kimlikleri | Yalnız hedef metin düzenlenir |
| Apple strings, stringsdict, xcstrings | Yorumlar, çoğul varyantları, çeviri durumu ve BOM işaretli UTF‑16 | Mevcut metin alanları |
| ARB, Java properties | Yer tutucu adları, dil bilgisi, kaçışlar ve devam satırları | Üst veri ayrı tutulur |
| CSV/TSV | Dil sütunları, grup, alıntılı hücreler ve satır sonları | Formül riski taşıyan yeni değerler engellenir |

### 4. Sorunlar ve kalite denetimi — Planlandı

Eksik, boş, fazla ve yinelenen anahtarlar; tür uyuşmazlığı; parse hataları; kaynak metinle aynı kalan olası çevrilmemiş değerler; placeholder, ICU çoğul yapısı, inline etiket ve terim tutarsızlıkları raporlanacaktır. Her bulgu kural kodu, önem derecesi, dil, anahtar, dosya/satır ve kanıtla sunulacaktır. Kesin olmayan analizler güven düzeyiyle gösterilecek. Kullanıcı gerekçeli istisna tanımlayabilecek ve sonucu yeniden denetleyebilecektir. Kaynakta kullanılmayan anahtarlar yalnız aday olarak bildirilecek; otomatik silinmeyecektir.

### 5. Dashboard ve kapsama görünümü — Planlandı

Kaynak anahtar sayısı, hedef dillere göre tamamlanma oranı, dosyalar, son tarama ve sorun dağılımı gerçek analizden hesaplanacaktır. Kartlar ilgili filtreye açılacaktır. Kapsama, doğrulama ve insan inceleme oranları ayrı gösterilecektir. Henüz taranmamış proje, sıfır sorunlu veya tamamlanmış gibi sunulmayacaktır.

### 6. Kaynak kodu taraması — Planlandı

JavaScript, TypeScript, JSX/TSX, PHP ve Vue dosyalarında statik çeviri anahtarı kullanımlarını bulma ilk hedeftir. Kodda referansı olup çeviri dosyasında bulunmayan anahtarlar dosya ve satır kanıtıyla gösterilecektir. Statik kullanım bulunmayan çeviri anahtarları yalnız “kullanılmıyor olabilir” adayı olarak işaretlenecektir; dinamik anahtarlar ve dış tüketiciler hesaba katılacaktır. Otomatik kod değiştirme varsayılan olarak kapalıdır ve ileri aşama hedefidir.

### 7. Karşılaştırma, geçmiş ve geri alma — Planlandı

Diller, dosyalar veya kaynak ve hedef değerler arasında yapısal ve satır farkı planlanır. İşlem geçmişi manuel düzenleme, içe aktarma ve AI kaynaklı değişiklikleri ayıracak; önceki ve sonraki durumu gösterecektir. Geri alma işleminde dosyanın sonradan dışarıdan değişip değişmediği kontrol edilecek, çakışma varsa sessizce üzerine yazılmayacaktır.

### 8. Güvenli önizleme ve dosyaya yazma — Planlandı

Düzenlemeler önce taslak olarak tutulacak. Uygulama seçili dosyalar için gerçek diff üretecek, değişiklikleri yeniden doğrulayacak ve kullanıcı onayından sonra yazacaktır. Dosya yolu, izin, bağlantı ve başlangıç hash'i tekrar kontrol edilerek dış değişiklikler korunacaktır. Çok dosyalı işlemlerde yedek, kurtarma kaydı ve kısmi başarısızlık durumunun raporlanması hedeflenir. Bu mekanizma test edilene kadar web sitesinde “güvenli yazma mevcut” denmemelidir.

### 9. İsteğe bağlı AI çeviri önerileri — Planlandı

Kullanıcının kendi anahtarıyla OpenAI veya uyumlu sağlayıcı ve yerel Ollama ilk hedeflerdir. Dış servise yalnız seçilen kaynak metin, hedef dil ve gerekli bağlam gönderilecek; anahtarlar işletim sisteminin güvenli kimlik bilgisi deposunda tutulacaktır. Öneriler placeholder ve biçim kurallarından geçecek, kullanıcı tarafından kabul veya düzenleme sonrasında taslağa alınacaktır. AI çıktısı doğrudan dosyaya yazılmayacaktır. Sağlayıcı, veri kapsamı ve olası maliyet işlem öncesinde gösterilecektir.

### 10. Yerel çeviri belleği ve sözlük — Planlandı

Çeviri belleği daha önce onaylanan kaynak/hedef çiftleri için tam ve benzer eşleşme önerileri sağlayacaktır; otomatik üzerine yazma yapmayacaktır. Sözlük, tercih edilen karşılıkları, yasaklı terimleri ve çevrilmemesi gereken ürün veya kod adlarını tutacaktır. Proje kapsamı, içe/dışa aktarma, yinelenen kayıt denetimi ve silme seçenekleri planlanır. Dış AI sağlayıcısına belleğin tamamı gönderilmeyecektir.

### 11. Git, raporlar ve CLI — Kodlandı, doğrulama bekliyor

Git görünümü salt okunur inceleme için hazırlandı. Masaüstü raporunda seçili dil çiftinin doluluk, kural uyumu ve anahtar bazlı insan onayı oranları ayrılır. Bellekte aynı metin bulunsa bile başka bir anahtar onaylanmış sayılmaz. Rapor ayrıca grup bazında sayılar, yok sayılan bulgular, tarama adayları ve oturumdaki yapay zekâ işlem sayılarını içerir.

Yerel CLI için fark, rapor, sürümlü JSON aktarımı, dosyaya yazmayan içe aktarma önizlemesi ve önem derecesine göre çıkış kodları hazırlandı. Node tarafındaki tablo aktarımı CSV/TSV kullanır. Masaüstü işlem günlüğü yeni kayıtlarda dosya kodlamasını tutar. Bunlar toplu doğrulama bekleyen geliştirme bilgileridir. Web sitesinde test edilmiş uyumluluk veya yayınlanmış sürüm olarak sunulmamalıdır.

### 12. Gizlilik ve çevrimdışı kullanım — Planlandı

Ürünün temel işlevleri yerel dosyalarda çalışacak; ilk sürümde zorunlu hesap, merkezi veritabanı, bulut senkronizasyonu veya telemetri olmayacaktır. AI çağrıları kullanıcının açık seçimine bağlıdır. API anahtarları, ham prompt ve yanıtlar proje dosyasına, Git'e veya düz metin loga yazılmamalıdır. Bu ifadeler tasarım hedefidir; uygulama güvenlik denetimi tamamlanmadan doğrulanmış garanti olarak sunulmamalıdır.

## Platform, arayüz ve marka

macOS arm64 üzerinde yerel geliştirme paketi denendi. Windows ve Linux için doğrulama bekleniyor. Açık ve koyu tema ile temel klavye işlemleri denendi. Ekran okuyucu uyumluluğu henüz doğrulanmadı.

| Marka öğesi | Değer |
|---|---|
| Birincil renk | `#A3E635` |
| Ara yeşil | `#65A30D` |
| Derin yeşil | `#15803D` |
| Koyu zemin | `#0B101C` |
| Açık metin | `#F8FAFC` |
| Mevcut görseller | `icon.png`, `visual10n.png` — kullanım biçimi ve şeffaflık henüz doğrulanmadı |

Web sayfasında koyu zemin, geometrik V/L amblemi ve lime/emerald vurgu önerilir. Önerilen gezinme başlıkları: Modules, Development, About, Rhecanyx. Modül sayfaları çalışma alanı, editör/biçimler, kalite, kaynak tarama, AI, bellek/sözlük, karşılaştırma, Git, raporlar ve gizliliği kapsayabilir.

## Geliştirme aşamaları

| Faz | Hedef | Durum |
|---|---|---|
| 0 | Masaüstü uygulama temeli, tema, marka, IPC, SQLite ve belgeler | Kısmi, doğrulanmadı |
| 1 | Çalışma alanı keşfi, JSON/YAML okuma ve matris | Kısmi, doğrulanmadı |
| 2 | JSON/YAML/PHP düzenleme, önizleme, çakışma ve geri alma | Kısmi, doğrulanmadı |
| 3 | PO/POT/XML, kalite kuralları, dashboard ve farklar | Kısmi, doğrulanmadı |
| 4 | Kaynak kodu taraması, Git görünümü, geçmiş ve raporlar | Kısmi, doğrulanmadı |
| 5 | İsteğe bağlı AI, çeviri belleği ve sözlük | Kısmi, doğrulanmadı |
| 6 | Ek dosya biçimleri | Kısmi, doğrulanmadı |
| 7 | CLI/CI ve gelişmiş kurallar | Kısmi, doğrulanmadı |
| 8 | Performans, platform QA, paketleme, web sitesi ve yayın | Kısmi, doğrulanmadı |

## Bu dosyanın güncellenmesi

Uygulamada her anlamlı özellik değişikliğinde bu dosya da aynı değişiklik kapsamında güncellenmelidir. İlgili modülün açıklaması, desteklenen biçim ve platform tablosu, faz durumu ve bağlantılar gerçek uygulama davranışına göre düzeltilmelidir. “Çalışıyor ve test edildi” durumu için geçen test veya gerçek doğrulama; “Uygulandı, doğrulanmadı” durumu için henüz eksik doğrulama açıkça belirtilmelidir. Kaldırılan veya kapsamı değişen özellikler de aynı anda yansıtılmalıdır. Bu dosya web sitesinin içerik kaynağıdır; site uygulaması içerik çekerken durum etiketlerini ve yayın ilkelerini korumalıdır.
