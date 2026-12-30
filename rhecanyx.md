# VisuaL10n | Rhecanyx ürün sayfası ve keşfedilebilirlik rehberi

Bu dosyayı Rhecanyx web sitesi projesi kullanır. **1–6. bölümler ziyaretçiye sunulabilecek içeriktir. 7–12. bölümler site ekibi içindir.** İç notları, adres taslaklarını ve kontrol listelerini ürün sayfasına basmayın. Menü adımları için [kullanım kılavuzu](using.md), kanıt için [test kayıtları](test.md), kapsam için [biçim profilleri](docs/formats.md) esas alınır.

## 1. Ürün kartı ve ilk ekran

**Katalog adı**

VisuaL10n

**Kategori**

Mac uygulamaları › Geliştirici araçları › Yazılım yerelleştirme

**Katalog kartı**

Bir dil klasörünü açın. Hangi metnin hangi çeviride eksik olduğunu görün. Kaynak dili değiştirip aynı projeyi başka bir dilin gözünden inceleyin.

**Sayfa başlığı (H1)**

Mac’te çeviri dosyalarını karşılaştırın, eksik anahtarları bulun

**Giriş metni**

VisuaL10n, Rhecanyx’in macOS için geliştirdiği açık kaynaklı bir yerelleştirme editörüdür. Projenizin `lang` veya `locales` klasörünü tarar. Seçtiğiniz temel dildeki anahtarları diğer dillerle karşılaştırır. Eksik bir satırı açtığınızda hem anahtarı hem de çevrilecek cümleyi görürsünüz.

**Ana eylem** — Örnek karşılaştırmayı gör

**İkinci eylem** — Kullanım kılavuzunu aç

**Durum satırı** — macOS · Açık kaynak · MIT lisansı · Geliştirme sürümü

**Rhecanyx hakkında**

Rhecanyx, uygulamalar ve geliştirici araçları üreten bir yazılım stüdyosudur. VisuaL10n, stüdyonun birden çok dilde yazılım geliştiren ekipler için hazırladığı masaüstü aracıdır. Ürünün adı “Visual Localization” ifadesinden gelir. Yazılım yerelleştirmesi için kullanılan L10n kısaltmasını taşır.

## 2. Örnek karşılaştırma

### Beş dilde hangi çeviriler eksik?

Bir uygulamanın ayarlar ekranına yeni bir düğme eklediğinizi düşünün. İngilizce metin hazır. Türkçe ve İspanyolca dosyalarına aynı anahtarın eklenip eklenmediğini nasıl kontrol edersiniz?

**Projeler → Klasör seç → Klasörü tara** yoluyla aşağıdaki örnek klasörü açın. **Genel bakış → Temel dil** alanından İngilizceyi seçin.

```text
lang/
├── en.json
├── tr.js
├── es.json
├── fr.php
└── de.json
```

**Örnek veri.** Tablodaki diğer diller İngilizcedeki anahtarların bir alt kümesini içeriyor. Mevcut değerler dolu.

| Dil | Anahtar sayısı | Eksik | Boş | Fazla |
| --- | ---: | ---: | ---: | ---: |
| İngilizce · temel dil | 100 | 0 | 0 | 0 |
| Türkçe | 95 | 5 | 0 | 0 |
| İspanyolca | 99 | 1 | 0 | 0 |
| Fransızca | 97 | 3 | 0 | 0 |
| Almanca | 100 | 0 | 0 | 0 |

**Eksik anahtarlar** bölümündeki bir satır şöyle görünebilir.

| Anahtar | İngilizce kaynak metin | Anahtarın eksik olduğu diller |
| --- | --- | --- |
| `settings.save` | Save changes | Türkçe, İspanyolca, Fransızca |

İspanyolcayı seçtiğinizde yalnızca bu satırın karşılaştırması açılır. Temel dili İspanyolcaya değiştirirseniz, bu örnekte Türkçedeki 95 anahtarın tamamı İspanyolcada da bulunduğu için Türkçede 4 eksik kalır. İngilizcede ise İspanyolca dosyada bulunmayan 1 fazla anahtar görünür. Temel dili değiştirmek dosyalara yazmaz.

### İki dosyada da 100 anahtar varsa çeviri tamam mı?

İki dosyanın toplamı aynı olsa da içerikleri farklı olabilir. Türkçe dosyada `cart.pay` eksik, eski `cart.continue` anahtarı hâlâ duruyor olabilir. VisuaL10n aynı dosya grubundaki anahtarları eşleştirir. Bu durumda bir eksik ve bir fazla gösterir.

| Durum | Anlamı | İzlenecek adım |
| --- | --- | --- |
| Eksik | Temel dildeki anahtar hedefte bulunmuyor. | Kaynak cümleyi açın. Hedef biçim izin veriyorsa taslak oluşturun. |
| Boş | Anahtar iki dilde de var. Hedef metin boş veya yalnızca boşluk içeriyor. | Mevcut hedef değerini doldurun. |
| Fazla | Anahtar hedefte var, temel dilde bulunmuyor. | Temel dilin güncel olduğunu ve anahtarın kullanılıp kullanılmadığını inceleyin. |
| Yer tutucu uyuşmazlığı | Örneğin `{name}` kaynakta var ama çeviride kaybolmuş. | Değişkeni yazıldığı biçimde geri ekleyin. |

Anahtar sayısı, çeviri birimlerinin sayısıdır. Bir cümledeki sözcük sayısını veya çevirinin dilsel doğruluğunu göstermez. Aynı anahtar iki farklı dosya grubunda kullanılıyorsa iki ayrı kayıt olarak değerlendirilir.

## 3. Kimler hangi iş için kullanır?

### Uygulama geliştiricileri

Bir ekrana yeni metin ekledikten sonra ilgili dil klasörünü tarayın. Eksik dilleri listeleyin. Sorunlu satırı anahtar adıyla bulup kaynak ve hedefi karşılaştırın. Kaynak koddaki kullanım yerlerini incelemek isterseniz proje kökünü açıp referans taramasını etkinleştirin.

### Çevirmenler ve yerelleştirme ekipleri

Kaynak cümleyi hedef metnin yanında okuyun. Tekrarlanan ifadeler için çeviri belleğindeki eşleşmelere bakın. Ürüne özgü terimleri sözlüğe ekleyin. Teslim öncesi boş metinleri, uzunluk sınırını ve değişkenleri kontrol edin.

### Sürüm hazırlayan ekipler

Bir dilin neden eksik göründüğünü dosya grubu ve anahtar düzeyinde inceleyin. Değişiklikleri kaynaktaki dosyaya uygulamadan önce farkları okuyun. İnceleme için bir CSV matrisi veya rapor paylaşın. Raporu göndermeden önce proje adlarını ve metinleri gözden geçirin.

## 4. Özellikler ve dosya desteği

**Uzun çeviri listelerinde klavyeyle gezinme.** Bir satırdaki düzenleme düğmesine odaklanın. Ok tuşlarıyla satır değiştirin, Home veya End ile listenin başına ya da sonuna gidin. Page Up ve Page Down ile daha hızlı ilerleyin. Düzenleyiciyi Escape ile kapattığınızda aynı satırdan devam edebilirsiniz.

**Dosya çakışmaları.** Kayıtlı bir taslağın önceki değeri diskteki hedefle uyuşmuyorsa VisuaL10n yüklemeyi durdurur. Güncel dosyayı yeniden tarayıp iki metni karşılaştırın. Mac’te eşzamanlı yazımlarda uygulama dosya kilidi kullanır. Harici düzenleyiciler bu kilide uymayabilir.

### Dil klasörünü tanıma

`en.json` ve `tr.json` gibi dosya adlarını, `en/messages.php` ve `tr/messages.php` gibi klasörleri veya `pt_BR.json` ve `zh_Hant_TW.json` gibi bölge ve yazı sistemi kodlarını kullanabilirsiniz. İngilizce dosyası gerekmez. Japonca kaynak ile Türkçe hedef de seçilebilir.

Dosya yalnızca `messages.php` adını taşıyorsa ve bulunduğu yol dili belirtmiyorsa **Dosyaya dil ata** bölümünden dil kodunu ve dosya grubunu girin. Eşlemenin uygulanması için tekrar tarayın. Aynı gruba ait iki dosyayı ilişkilendirirken içeriklerinin aynı işlevi temsil ettiğini kontrol edin.

### Hangi dosyalar açılır, hangileri düzenlenir?

| Dosya ailesi | Kullanım | Önemli sınır |
| --- | --- | --- |
| JSON, JSONC, JSON5 | İç içe metinleri ve dizileri inceleme, mevcut değerleri düzenleme | Yeni anahtar ve yapısal işlemler standart JSON’da daha geniştir. |
| JS, MJS, CJS, TypeScript | Statik nesne sözlüklerini okuma ve karşılaştırma | Salt okunur. Proje kodu çalıştırılmaz. Dinamik ifadeler çözümlenmez. |
| PHP | `return` ile dönen sabit dizileri ve mevcut metinleri inceleme | Fonksiyonla üretilen veya çalışma anında birleştirilen değerler kapsam dışıdır. |
| YAML ve YML | Desteklenen metin alanlarını inceleme | Paylaşılan değerler ve karmaşık yapılar kilitlenebilir. |
| CSV ve TSV | Anahtar ve dil sütunlarını eşleme, matris alışverişi | Yinelenen kimlikler ve belirsiz sütunlar reddedilebilir. |
| PO ve POT | Bağlam, çoğul biçimler ve inceleme işaretleri | POT kaynak şablonudur. |
| XML, Android kaynakları, RESX, XLIFF ve Qt TS | Desteklenen birimleri ve hedef bölümleri inceleme | Satır içi işaretlerin sırası ve hedef alanın yapısı düzenlemeyi sınırlayabilir. |
| Apple Strings, StringsDict, XCStrings | Mevcut metinler ve desteklenen varyasyonlar | Bazı kaynak değerleri salt okunurdur. |
| Flutter ARB ve Java Properties | Mesajlar, açıklamalar ve kaçış karakterleri | ARB üst verileri ayrı tutulur. Çok satırlı Properties değerleri düzenlenince tek satıra dönüşebilir. |

Her dosya için **Genel bakış → Biçim profilleri** ekranında geçerli düzenleme iznini kontrol edin. Bir dosyanın açılabilmesi, içindeki her yapının güvenle yeniden yazılabileceği anlamına gelmez.

### Çeviri düzenleme ve kalite kontrolü

Kaynak metin, hedef alanı, karakter sayacı ve durum bilgisi aynı düzenleyicide yer alır. Örneğin `Welcome, {name}` metnini `Hoş geldin` olarak çevirdiğinizde eksik değişkeni görebilirsiniz. `Hoş geldin, {name}` biçiminde düzelterek yeniden kontrol edin. Boşluk, son noktalama, yasak terim ve uzunluk kurallarını proje için ayarlayabilirsiniz.

### Kaynak kodu, Git ve raporlar

Kaynak taraması belirli anahtarların geçtiği dosyaları ve satırları bulmaya yardımcı olur. Dinamik anahtarlar gözden kaçabileceği için kullanılmayanlar aday olarak listelenir. Git ekranı depo durumunu ve farkları incelemeye yarar. Raporlar bölümünden JSON, Markdown, HTML veya CSV çıktısı alabilirsiniz.

### Taslaktan kayda

**Taslağı kaydet** ile yaptığınız değişiklik oturuma eklenir. **Geçmiş** ekranında hedef dosyayı önizleyin. Klasörden açılan yazılabilir dosyalar için uygulama listesini kontrol edip onaylayın. Ayrı bir kopya gerekiyorsa incelenen dosyayı indirin. Yerel disk geçmişinden önceki sürüme dönebilirsiniz. Bir CSV tablosunda farklı gruplar aynı anahtarı kullanıyorsa geçmiş ekranında hangi grubun hangi dilde değiştiğini görebilirsiniz. macOS denemesinde A ve B gruplarındaki `title` anahtarlarından yalnızca A grubunun Türkçe karşılığı değiştirildi ve ardından yedekten geri yüklendi.

### Gizlilik ve yerel çalışma

Klasör tarama, karşılaştırma ve düzenleme için hesap veya çevrimiçi çeviri hizmeti gerekmez. Kaydedilen çalışma alanları, son klasör yolları ve dosya yedekleri Mac’te şifrelenmemiş bir SQLite veritabanında tutulur. Dışa aktardığınız raporlar proje bilgisi içerebilir. Ağ kullanan isteğe bağlı işlemleri başlatmadan önce kapsamlarını kontrol edin.

## 5. Sık sorulan sorular

### Mac’te iki JSON dosyasındaki eksik çevirileri nasıl bulurum?

İki dosyayı birlikte açın. **Genel bakış** ekranında doğru temel dili seçin ve hedef dilin **Eksik** sayısına tıklayın. Anahtarların yanındaki kaynak cümleleri okuyun. Dosyalardaki toplam anahtar sayıları eşit olsa bile bu kontrolü yapın.

### Laravel dil dosyalarını karşılaştırabilir miyim?

`lang/en/messages.php` ve `lang/tr/messages.php` gibi sabit PHP dizileri için ortak `lang` klasörünü seçin. Dosyanın içeriği çalıştırma gerektiriyorsa otomatik çözümleme beklemeyin.

### Bir JavaScript çeviri dosyasını JSON ile karşılaştırabilir miyim?

Evet. Örneğin `en.json` ile nesne dışa aktaran statik bir `tr.js` aynı grupta karşılaştırılabilir. JavaScript dosyası üzerinde düzenleme yapmanız gerekirse kod editörünüzü kullanıp klasörü yeniden tarayın.

### Ana dilim İngilizce değil. Kaynağı değiştirebilir miyim?

Evet. **Temel dil** listesinden projedeki bir dili seçin. Sık kullandığınız dili **Ayarlar → Genel → Varsayılan kaynak dili** alanından sonraki açılışlar için belirleyin.

### Eksik çevirileri tek bir listede görebilir miyim?

**Genel bakış → Eksik anahtarlar** bölümünde her eksik anahtar bir kez görünür. Kaynak metnin altındaki dil düğmeleri o anahtarın nerelerde eksik olduğunu gösterir. Aynı anahtar üç dilde eksikse listede bir satır, ilgili üç dilin sayacında birer eksik vardır.

### Arayüz dili, açabileceğim dosyaları sınırlar mı?

Hayır. Arayüz için 14 seçenek vardır. Türkçe, İngilizce, Almanca, Fransızca, İspanyolca ve İtalyanca ortak sözlüğü kapsar. Portekizce, Hollandaca, Lehçe, Rusça, Ukraynaca, Japonca, Çince ve Korece kısmen çevrilmiştir. Bazı teknik iletiler İngilizce görünebilir. Projedeki dil kodları bu listeye bağlı değildir.

### Değişiklikler otomatik olarak dosyalarıma yazılır mı?

Hayır. Taslak, çalışma alanı kaydı ve hedef dosyaya uygulama ayrı işlemlerdir. Klasörle çalışırken Geçmiş ekranında dosyaları önizleyip yazmayı ayrıca onaylarsınız.

### VisuaL10n nasıl edinilir?

VisuaL10n MIT lisanslı bir macOS projesidir. Bu kılavuz geliştirme sürümünü anlatır. Kaynaktan yerel test uygulaması hazırlama adımları kullanım kılavuzunda yer alır.

## 6. Kısa tanıtım metinleri

**Türkçe paylaşım özeti**

VisuaL10n ile Mac’te dil klasörünüzü açın, temel dili seçin ve eksik çeviri anahtarlarını kaynak cümleleriyle birlikte görün. JSON, statik PHP dizileri ve salt okunur JavaScript sözlüklerini karşılaştırın.

**English product summary**

VisuaL10n is an open-source macOS localization editor by Rhecanyx. Choose a base language to find missing keys, empty translations and extra entries across a folder. Inspect the source sentence, compare JSON with static JavaScript dictionaries or PHP arrays, and preview supported edits before writing files. JavaScript and TypeScript dictionaries are read-only.

**Resumen del producto en español**

VisuaL10n es un editor de localización de código abierto para macOS desarrollado por Rhecanyx. Elige un idioma de referencia para encontrar claves ausentes, traducciones vacías y entradas adicionales. Consulta la frase original y revisa los cambios antes de guardarlos. Los diccionarios estáticos de JavaScript y TypeScript se abren en modo de solo lectura.

---

## 7. Site ekibi için yerleşim ve yayın kuralları

Mac üzerinde doğrulanan bir kullanım örneği olarak en, tr, pt-BR ve zh-Hant klasörlerinde common.json ve other.json bulunan bir projeyi gösterebilirsiniz. Sekiz dosya iki modülde listelendi. Her iki modüldeki title anahtarı ayrı kaldı. Bu örnekteki dört dil proje içeriğine aittir. Arayüz dil sayısını ayrı verin. Yerel Test.app paketini indirme bağlantısı olarak yayımlamayın.

Bu satırdan sonrası uygulama talimatıdır. Sayfa üreticisi aşağıdaki metinleri ziyaretçiye topluca göstermemelidir.

| Alan | Değer veya karar |
| --- | --- |
| Ürün ve stüdyo | VisuaL10n · Rhecanyx. Yazımda büyük V, büyük L, 1 rakamı, 0 rakamı ve küçük n kullanın. |
| Ürün türü | macOS için açık kaynaklı yazılım yerelleştirme editörü. Yazılım geliştirme araçları altında listeleyin. |
| Platform | Yalnız macOS. Yerel test ortamı Apple Silicon. Asgari macOS sürümü veya Intel uyumluluğu iddiası eklemeyin. |
| Lisans | [MIT](LICENSE). Lisans bilgisi mağaza fiyatı veya dağıtım takvimi vermez. |
| Güncel durum | Yerel geliştirme sürümü. Proje içindeki `0.0.0` değerini yayımlanmış sürüm olarak sunmayın. |
| Stüdyo | [Rhecanyx](https://rhecanyx.com/). Üst menüdeki Products, Guides ve dil seçicisiyle aynı yapıyı kullanın. |
| Depo | `https://github.com/rhecanyx/visuaL10n` Git uzak adresidir. Anonim erişimi kontrol etmeden kaynak kod düğmesi, `sameAs` veya indirme bağlantısı üretmeyin. |
| Marka varlıkları | [Kare ikon](assets/branding/icon.png) ve [yatay logo](assets/branding/visual10n.png). Yatay logoyu koyu zeminde, oranını koruyarak gösterin. Yeni logo çizmeyin. |
| Renk | Vurgu `#A3E635`, koyu zemin `#0B101C`. Açık zeminde küçük metinler için koyu yeşil kullanın. |
| Destek | Sitenin mevcut iletişim sayfasına bağlayın. Canlı destek, yanıt süresi veya e-posta adresi uydurmayın. |

### Önerilen sayfa yapısı

Ana sayfada kısa kartı, Ürünler dizininde ürün kartını ve ilgili rehberlerde açıklayıcı bağlantıyı kullanın. Ürün sayfasını ilk ekran → örnek tablo → nasıl çalışır → biçimler → yerel kayıt → SSS → kılavuz sırasıyla kurun. Uzun talimatları kılavuza taşıyın. Kılavuzdan ürün sayfasına geri bağlantı verin.

Aşağıdaki yollar mevcut site yapısına göre önerilmiştir. Canlı oldukları doğrulanmadı. Önce site yönlendiricisindeki kurallarla eşleştirin. Türkçe, İngilizce ve İspanyolca özetleri tek sayfada yığmayın. Tam çevirisi bulunmayan sürüm için sayfa açmayın.

| Dil | Ürün yolu | Kılavuz yolu |
| --- | --- | --- |
| İngilizce | `/products/visual10n` | `/reference/en/visual10n` |
| Türkçe | `/tr/products/visual10n` | `/reference/tr/visual10n` |
| İspanyolca | `/es/products/visual10n` | `/reference/es/visual10n` |

Aynı metnin hem alt alan adında hem ana sitede yayımlanmasını önleyin. `visual10n.rhecanyx.com` ürün şartnamesinde önerilmiş bir adrestir. Ayrı bir siteye ihtiyaç yoksa ana siteyi kullanın. Kullanıma giren eski adresleri karşılık gelen kalıcı sayfaya yönlendirin.

### Görsel çekim listesi

Gerçek uygulamadan, örnek verilerle çekin. Dosya yollarındaki kullanıcı adını, özel proje adlarını ve anahtarları göstermeyin. Görüntü yoksa metin ve HTML tablosu yeterlidir. Yapay arayüz veya ürünün sağlamadığı bir ekranı temsilen görsel oluşturmayın.

| Ekran | Gösterilecek işlem | Önerilen alternatif metin |
| --- | --- | --- |
| Genel bakış | İngilizce temel dil, beş satırlık tablo | İngilizceye göre Türkçede beş, İspanyolcada bir eksik anahtar var. |
| Eksik anahtarlar | Kaynak cümle ile eksik diller | Kaydet düğmesinin çevirisinin eksik olduğu üç dil. |
| Düzenle | Kaynak ve hedefte aynı değişken | Kaynak ve hedef metninde korunan ad değişkeni. |
| Geçmiş | Tek dosyanın önceki ve yeni değeri | Türkçe JSON dosyasına uygulanacak değişikliğin önizlemesi. |

Alternatif metni gerçek kareye göre düzeltin. Görsellerin en ve boyunu belirtin. İlk ekranın altındaki görselleri gerektiğinde yükleyin. Sosyal paylaşım için gerçek ekran görüntüsü veya onaylı marka varlığından hazırlanmış, okunabilir bir önizleme kullanın.

## 8. SEO için sayfa metinleri ve arama niyeti

### Sayfa başlığı ve açıklama seçenekleri

| Sayfa | HTML title | Meta description |
| --- | --- | --- |
| TR ürün | Mac’te eksik çeviri anahtarlarını bulun · VisuaL10n | JSON, PHP ve statik JS dil dosyalarını Mac’te karşılaştırın. Temel dili seçin, eksik anahtarları görün ve değişiklikleri yazmadan önce inceleyin. |
| EN product | Find missing translation keys on Mac · VisuaL10n | Compare JSON, PHP and static JavaScript locale files on macOS. Choose a base language, find missing keys and preview supported edits locally. |
| ES producto | Encuentra claves de traducción ausentes en Mac · VisuaL10n | Compara archivos JSON, PHP y diccionarios estáticos de JavaScript en macOS. Elige el idioma de referencia y revisa las traducciones que faltan. |
| TR kılavuz | VisuaL10n kullanımı · Dil klasöründen yedek geri yüklemeye | Mac’te bir dil klasörü açın, dosyaya dil atayın, eksik çevirileri bulun, taslağı önizleyin ve gerektiğinde yedekten geri dönün. |
| EN guide | How to compare locale files on macOS · VisuaL10n guide | Follow a sample project from folder selection to missing-key review, a JSON edit, a disk preview and restoration from local history. |
| ES guía | Cómo comparar archivos de idioma en macOS · VisuaL10n | Abre una carpeta de idiomas, compara claves, edita un archivo JSON y restaura una copia desde el historial local. |

**İngilizce H1** — Find missing translations across a folder of locale files on Mac

**İspanyolca H1** — Encuentra traducciones ausentes en una carpeta de idiomas en Mac

### Markayı tanımayan bir kullanıcıya ulaşma

Bu sorular editoryal öneridir. Ölçülmüş arama hacmini temsil etmez. İfadeleri bir anahtar kelime bloğuna dönüştürmeyin. Gerçek soruyu yanıtlayan bölümün başlığında, ilk paragrafında ve ilgili bağlantıda doğal dil kullanın.

| Arama örneği | En yararlı hedef | Okurun hemen göreceği yanıt |
| --- | --- | --- |
| JSON çeviri dosyaları nasıl karşılaştırılır? | Kılavuzdaki uygulamalı örnek | Aynı anahtarların kaynak ve hedefteki karşılığı |
| Mac için i18n editörü | Ürün sayfası | Platform, yerel çalışma, biçimler ve örnek tablo |
| Laravel lang klasöründe eksik çeviri bulma | PHP rehberi | `lang/en/messages.php` ile `lang/tr/messages.php` eşlemesi |
| İngilizce olmadan dil dosyası karşılaştırma | Temel dil seçimi | Japonca ve Türkçe örneği |
| find missing i18n keys across locales | EN comparison example | Base selection and a list of affected locales |
| compare JSON translation files with the same key count | EN FAQ | One missing key and one extra key despite equal totals |
| check placeholders in translations offline | EN quality section | Before and after example with `{name}` |
| comparar archivos de traducción JSON en Mac | ES example | Claves ausentes, vacías y adicionales |
| detectar traducciones faltantes en Laravel | ES PHP guide | Carpetas por idioma y límites de los archivos dinámicos |

### Rehber önerileri

1. **İki JSON çeviri dosyasını karşılaştırma.** Aynı uzunlukta iki küçük dosya, farklı anahtarlar, boş değer ve düzeltilmiş çıktı gösterin. Ürün sayfasından “JSON karşılaştırma örneğini aç” bağlantısı verin.
2. **Laravel dil dosyalarında eksik anahtarları bulma.** Ortak üst klasörü seçin, `messages.php` ile `auth.php` gruplarını ayırın. İki grupta da bulunan `title` anahtarının neden iki satır olduğunu gösterin.
3. **Çeviride değişkenleri koruma.** Bir `{name}` örneği, bir biçim belirteci ve kontrol sonrası önizleme gösterin. Düzeltmenin çeviri kalitesini tek başına kanıtlamadığını açıklayın.
4. **Çeviri yedeğini geri yükleme.** Dosya yazıldıktan sonraki geri yükleme akışıyla taslak aşamasındaki Geri al işlemini örnekleyin.

Her rehber kendi örneğini, adımlarını ve beklenen sonucu içersin. Yalnızca uzantı veya şehir adını değiştirerek benzer sayfalar açmayın. Soruyu mevcut sayfada tam yanıtlayabiliyorsanız ilgili bölüme bağlantı verin.

## 9. Teknik uygulama şablonları

### HTML başlığı ve sosyal paylaşım

Aşağıdaki Türkçe örnekte `{{...}}` alanlarını sitenin gerçek, mutlak HTTPS adresleriyle değiştirin. İngilizce ve İspanyolca bağlantıları yalnızca eşdeğer sayfalar yayımlandıysa ekleyin. Her dil sayfası kendi adresini canonical olarak göstermeli ve diğer dil sürümleriyle karşılıklı bağlantı kurmalıdır. [Google’ın çok dilli sayfa kılavuzu](https://developers.google.com/search/docs/specialty/international/localized-versions) bu eşlemenin nasıl kurulacağını açıklar.

```html
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mac’te eksik çeviri anahtarlarını bulun · VisuaL10n</title>
  <meta name="description" content="JSON, PHP ve statik JS dil dosyalarını Mac’te karşılaştırın. Temel dili seçin, eksik anahtarları görün ve değişiklikleri yazmadan önce inceleyin.">
  <link rel="canonical" href="{{PRODUCT_TR}}">
  <link rel="alternate" hreflang="tr" href="{{PRODUCT_TR}}">
  <link rel="alternate" hreflang="en" href="{{PRODUCT_EN}}">
  <link rel="alternate" hreflang="es" href="{{PRODUCT_ES}}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Rhecanyx">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:url" content="{{PRODUCT_TR}}">
  <meta property="og:title" content="VisuaL10n ile Mac’te eksik çevirileri bulun">
  <meta property="og:description" content="Bir klasör açın, temel dili seçin ve eksik anahtarları kaynak cümleleriyle görün.">
  <meta property="og:image" content="{{SOCIAL_IMAGE_TR}}">
  <meta property="og:image:alt" content="{{SOCIAL_IMAGE_ALT_TR}}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="VisuaL10n ile Mac’te eksik çevirileri bulun">
  <meta name="twitter:description" content="Temel dili değiştirin ve tüm dillerdeki eksik anahtarları karşılaştırın.">
  <meta name="twitter:image" content="{{SOCIAL_IMAGE_TR}}">
  <meta name="twitter:image:alt" content="{{SOCIAL_IMAGE_ALT_TR}}">
</head>
```

Sosyal görsel yayımlanmadıysa görsel etiketlerini çıkarın. Dil seçicisi otomatik yönlendirme olmadan da çalışsın. Dil bağımsız bir karşılama sayfası varsa `x-default` için o sayfayı değerlendirin.

### JSON-LD

Ürün sayfasında aşağıdaki nesneyi `application/ld+json` türünde bir script içinde verin. Sitenin mevcut kuruluş kimliği varsa `{{STUDIO_ID}}` için aynı değeri kullanın. `{{APP_ID}}` bütün dillerde aynı ürünü, `{{PRODUCT_TR}}` Türkçe web sayfasını temsil eder. Kılavuza ürün sayfasının metnini kopyalamak yerine kılavuzun kendi başlığını ve adresini kullanın.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "{{STUDIO_ID}}",
      "name": "Rhecanyx",
      "url": "https://rhecanyx.com/"
    },
    {
      "@type": "SoftwareApplication",
      "@id": "{{APP_ID}}",
      "name": "VisuaL10n",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "macOS",
      "author": {"@id": "{{STUDIO_ID}}"},
      "license": "https://opensource.org/license/mit",
      "description": "Bir dil klasöründeki eksik, boş ve fazla çeviri anahtarlarını seçilen temel dile göre karşılaştıran macOS editörü.",
      "image": "{{ICON_URL}}",
      "featureList": [
        "Temel dili değiştirerek tüm dilleri karşılaştırma",
        "Eksik anahtarları kaynak metinle inceleme",
        "Desteklenen dosyalarda değişiklik önizleme",
        "Yerel disk geçmişinden geri yükleme"
      ]
    },
    {
      "@type": "WebPage",
      "@id": "{{PRODUCT_TR}}#page",
      "url": "{{PRODUCT_TR}}",
      "name": "Mac’te eksik çeviri anahtarlarını bulun · VisuaL10n",
      "inLanguage": "tr",
      "publisher": {"@id": "{{STUDIO_ID}}"},
      "mainEntity": {"@id": "{{APP_ID}}"}
    }
  ]
}
```

Şablon ürün kimliğini açıklar. Google’ın uygulama zengin sonucu için gereken koşulları karşıladığı iddia edilmemelidir. Fiyat, derecelendirme, kullanıcı yorumu, yayımlanmış sürüm ve indirme adresini doğrulanmadan eklemeyin. Yayın kararı olduğunda [Google’ın yazılım uygulaması kurallarını](https://developers.google.com/search/docs/appearance/structured-data/software-app) yeniden kontrol edin. SSS metni ziyaretçinin okuyabileceği HTML olarak kalmalıdır.

## 10. Yapay zekâ aramaları, GEO ve llms.txt

Hedef, bir yanıt motorunun ürün adını, ne yaptığını, hangi platformda çalıştığını ve hangi dosyalara yazamadığını doğru aktarabilmesidir. [Google’ın üretken arama rehberi](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) doğrultusunda asıl açıklamayı taranabilir sayfada tutun. Özel bir yapay zekâ dosyası görünürlük garantisi vermez.

- Sayfanın ilk paragrafında VisuaL10n, Rhecanyx, macOS ve çözülen problemi birlikte belirtin. Bölümleri doğrudan soruya yanıt veren bir cümleyle başlatın.
- Temel dil, eksik, boş ve fazla terimlerinin anlamını sabit tutun. Sayısal örneklerin yanına varsayımlarını yazın. Örnek verileri müşteri başarısı gibi göstermeyin.
- Biçim sınırlamalarını ilgili özelliğin hemen yanında tutun. Özellikle “JS dosyalarını karşılaştırır” açıklamasıyla “salt okunur” bilgisini ayırmayın.
- Başlıklar, tablo, açıklamalar, SSS ve kılavuz bağlantıları ilk HTML yanıtında bulunsun. Yalnızca ekran görüntüsü, kapalı etkileşimli bileşen veya istemci tarafında sonradan alınan veri içinde kalmasın.
- Ürün tanımı ile kullanım rehberine kalıcı bağlantılar verin. Bir rehberde gerçek yazar veya inceleyen bilgisi ve güncelleme tarihi varsa gösterin. Sayfa her derlendiğinde tarihi değiştirmeyin.

### Arama tarayıcıları

Herkese açık ürün ve rehber yollarında robots.txt, sayfa içi robots etiketi, HTTP başlıkları ve güvenlik duvarını birlikte kontrol edin. Arama taramasına izin verilmesiyle eğitim izni bağımsızdır. [OpenAI tarayıcı belgesinde](https://developers.openai.com/api/docs/bots) açıklanan `OAI-SearchBot` arama içindir. `GPTBot` için sitenin mevcut eğitim tercihini koruyun. Aşağıdaki parça yalnızca özel bir arama grubu gerekiyorsa mevcut kurallarla birleştirilsin. Site genelindeki kısıtlamaları silmeyin.

```text
User-agent: OAI-SearchBot
Allow: /products/visual10n
Allow: /tr/products/visual10n
Allow: /es/products/visual10n
Allow: /reference/en/visual10n
Allow: /reference/tr/visual10n
Allow: /reference/es/visual10n
```

Grup eklenirse genel gruptaki özel yol yasaklarını da bu kullanıcı aracında koruyun. Yukarıdaki Allow satırları tek başına diğer yolları kapatmaz. Gizli içerikleri kimlik doğrulamayla koruyun.

### İsteğe bağlı llms.txt girdisi

[llms.txt önerisi](https://llmstxt.org/) için mevcut kök dosyasının ürünler bölümüne aşağıdaki girdileri ekleyebilirsiniz. Bütün site dosyasını bu ürünle değiştirmeyin. Ürün sayfası ile kılavuz erişilebilir olduktan sonra değişkenleri gerçek adreslerle doldurun. Dosyanın metni görünür sayfayla aynı bilgileri taşısın.

```markdown
## VisuaL10n

- [VisuaL10n by Rhecanyx]({{PRODUCT_EN}}): Open-source macOS localization editor for comparing missing, empty and extra translation keys across locales. Static JS and TS dictionaries are read-only.
- [Using VisuaL10n]({{GUIDE_EN}}): Select a folder, choose a base language, inspect differences, preview edits and restore a local backup.
- [VisuaL10n Türkçe kullanım kılavuzu]({{GUIDE_TR}}): Dil eşleme, temel dil seçimi, eksik anahtarlar, taslaklar ve disk geçmişi.
- [Guía de VisuaL10n]({{GUIDE_ES}}): Comparar idiomas, revisar claves ausentes y restaurar una copia local.
```

## 11. Yayın öncesi kabul listesi

- [ ] Ürün kartı, ana sayfa, ürün dizini ve kılavuz birbirine gerçek HTML bağlantılarıyla bağlı. Gizli sekmede ürün ve destek bağlantıları açılıyor.
- [ ] Etkin her dilin sayfası HTTP 200 döndürüyor. Sayfa kaynağında ana tanım, H1, örnek tablo, biçim sınırları ve bağlantılar okunuyor.
- [ ] Her sayfanın benzersiz başlığı ve açıklaması var. Canonical adres, sosyal paylaşım adresi, site haritası ve dil alternatifleri aynı URL kurallarını izliyor.
- [ ] Site haritasına yalnızca herkese açık, dizine eklenebilir, kalıcı adresler alındı. Yönlendirmeler, filtre kombinasyonları ve taslak sayfalar çıkarıldı.
- [ ] Şablon değişkeni kalmadı. Yapılandırılmış veri [Schema.org Validator](https://validator.schema.org/) ile kontrol edildi. Uygun sonuç türleri için [Rich Results Test](https://search.google.com/test/rich-results) kullanıldı.
- [ ] Mobil görünümde tablo başlıkları okunuyor. Klavyeyle bağlantılara ulaşılabiliyor. Sosyal önizlemede metin kesilmiyor. Ekran görüntülerinde gerçek kullanıcı verisi yok.
- [ ] İndirme, mağaza, fiyat, gerçek sağlayıcı, güncelleme veya kapsam dışı platform iddiası eklenmedi. Yayınlanmayan bir özelliğin düğmesi yok.
- [ ] Üretim adresi için dizine ekleme durumu Search Console üzerinden kontrol edildi. Tarama engelleri, erişim günlükleri ve varsa sitenin mevcut bot politikası gözden geçirildi.

## 12. Yayın sonrası ölçüm ve bakım

İlk ölçüm döneminde marka aramalarını `VisuaL10n` ve `Rhecanyx` içeren sorgularla ayırın. Diğer sorgularda “eksik çeviri”, “JSON karşılaştırma”, “missing translation keys”, “Laravel lang” ve eşdeğer ifadeleri konu bazında inceleyin. Her 28 günde bir önceki eşit dönemle karşılaştırın.

| Soru | İzlenecek gösterge | Yapılacak iş |
| --- | --- | --- |
| Ürünü daha önce bilmeyenler buluyor mu? | Marka dışı sorgularda gösterim, tıklama ve açılış sayfası | Gösterim var ama tıklama düşükse başlığı gerçek soruya yaklaştırın. |
| Ziyaretçi kullanıma geçiyor mu? | Örnek tabloya ve kılavuza tıklamalar | Ziyaretçi örneğe ulaşamıyorsa giriş metnini ve ilk düğmeyi sadeleştirin. |
| Yapay zekâ araçları doğru bilgi veriyor mu? | Aynı sorularda anılan ürün, kaynak URL, platform ve biçim doğruluğu | Yanlış alıntının kaynağını kontrol edin. Eksik koşulu ilgili özelliğin yanına taşıyın. |
| Yardım metni yeterli mi? | Tekrarlanan destek konuları ve rehber girişleri | Sık sorulan soruya gerçek dosya örneği ve beklenen sonuç ekleyin. |

Ölçümlerde kullanıcıların dosya metinlerini, anahtarlarını veya yerel yollarını toplamayın. Yönlendiren site bilgisi her ziyarette bulunmayabilir. Birkaç yapay zekâ yanıtından pazar payı veya sıralama sonucu çıkarmayın.

Her işlev değişikliğinde önce [doğrulama kaydı](test.md), [sürüm notları](CHANGELOG.md) ve [kullanım kılavuzunu](using.md) karşılaştırın. Etkilenen ürün metnini, diğer dilleri, SSS yanıtını, görseli, JSON-LD verisini ve varsa llms.txt girdisini aynı değişiklikte güncelleyin. Yeni bir sürüm yayımlanınca indirme adresi, sürüm, imza ve sistem gereksinimleri ayrı ayrı doğrulanmalıdır.
