# VisuaL10n | macOS kullanım kılavuzu

**Ürün** VisuaL10n · **Geliştirici** Rhecanyx · **Kapsam** macOS geliştirme sürümü

Bu kılavuz, bir yazılımın farklı dillerdeki metinlerini karşılaştırmak, düzeltmek ve kontrol edilmiş değişiklikleri dosyaya aktarmak isteyen kullanıcılar içindir. İlk uygulamayı yapmak için programlama bilmeniz gerekmez.

> **İlk kullanımdan önce**
>
> Denemeyi proje klasörünüzün bir kopyasıyla yapın. Orijinal klasörü ayrı tutun. **⌘S, Geçmiş ekranını açar.** Dosyaya yazma işlemi ayrıca önizleme ve onay gerektirir.

## Hızlı başvuru

| Yapmak istediğiniz işlem | Başlangıç noktası |
| --- | --- |
| Uygulamayı açmak ve Türkçe yapmak | [1. İlk çalıştırma](#ilk-acilis) |
| Hangi düğmenin ne yaptığını öğrenmek | [2. Kontrol paneli](#panel) |
| Örnek dosyalarla baştan sona denemek | [3. İlk uygulama](#ilk-uygulama) |
| Kendi dil klasörünüzü açmak | [4. Dosya ve dil eşlemesi](#dosyalar) |
| Beş dilin eksiklerini aynı anda görmek | [5. Dil karşılaştırması](#karsilastirma) |
| Metni ve değişkenleri düzeltmek | [6. Çeviri ve kalite kontrolü](#duzenleme) |
| Dosyaya yazmak veya bir kopya almak | [7. Kayıt işlemleri](#kayit) |
| Uygulanmış değişikliği geri çevirmek | [8. Yedekten dönüş](#yedek) |
| Sözlük, bellek, kaynak kodu ve Git ile çalışmak | [9. Yardımcı araçlar](#araclar) |
| Rapor çıkarmak veya CSV alışverişi yapmak | [10. Raporlar ve tablolar](#raporlar) |
| Ayarları ve kısayolları bulmak | [11. Ayarlar ve tuşlar](#ayarlar) |
| Bir sorunu gidermek ve oturumu kapatmak | [12. Sorun giderme](#sorunlar) |

## Ürünün amacı

Bir uygulamanın ödeme ekranına yeni bir düğme eklendiğini düşünün. Türkçe dosyada “Ödemeyi tamamla” yazısı hazır, İspanyolca dosyada ise aynı düğmenin metni yok. VisuaL10n bu farkı bulur, eksik çevirinin hangi satıra ait olduğunu gösterir ve desteklenen dosyalarda düzeltmenizi sağlar.

Aynı aracı yeni bir dil eklerken eksik metinleri listelemek, değişkenleri kaybolmuş çevirileri bulmak, ekip içinde terim birliği sağlamak veya sürüm öncesi rapor hazırlamak için kullanabilirsiniz.

### Bu kılavuzdaki terimler

| Terim | Anlamı | Örnek |
| --- | --- | --- |
| Dil dosyası | Uygulamanın ekranda gösterdiği metinleri içerir. | `tr.json` |
| Anahtar | Yazılımın belirli bir metni bulmak için kullandığı ad. | `save` |
| Değer | Ekranda okunacak metin. | Kaydet |
| Temel dil | Tüm dillerin karşılaştırılacağı ölçüt. | İngilizce · `en` |
| Kaynak ve hedef | Düzenleme sırasında okuduğunuz ve çevirdiğiniz diller. | `en` → `tr` |
| Dosya grubu | Farklı dillerde aynı görevi üstlenen dosyaları bir araya getirir. | `en/messages.php` ve `tr/messages.php` |
| Yer tutucu | Çalışma anında ad, sayı veya başka değerle doldurulan bölüm. | `{name}` |
| Taslak | Henüz proje dosyasına uygulanmamış değişiklik. | “Kaydet” → “Değişiklikleri kaydet” |
| Çalışma alanı | Seçilen proje için kullanılan taslak, kural, terim ve bellek kayıtları. | Aynı klasöre daha sonra dönmek |

Bir menü yolu okuduğunuzda **→** işaretinden sonraki adı önceki ekranda arayın. Örneğin **Ayarlar → Genel → Arayüz dili** için önce sol menüde **Ayarlar**’ı açın, ardından **Genel**’i seçin ve **Arayüz dili** listesini açın.

<a id="ilk-acilis"></a>

## 1. İlk çalıştırma

### 1.1 Hazır macOS test uygulaması varsa

1. Finder’da proje klasörünü açın.
2. `src-tauri → target → qa` klasörüne gidin.
3. **VisuaL10n QA4.app** dosyasını çift tıklayın. Finder uzantıları gizliyorsa uygulama adı **VisuaL10n QA4** olarak görünebilir.
4. Sol üstteki VisuaL10n simgesini ve **Projects** veya **Projeler** başlığını kontrol edin.

**Beklenen sonuç** — Proje seçimi ekranı açılır. Bir klasör seçene kadar kendi dosyalarınız üzerinde işlem başlamaz.

Bu yerel test uygulaması ayrı bir uygulama kimliği kullanır. Başka bir geliştirme paketinde sakladığınız geçmiş ve ayarlar bu pakette görünmeyebilir. İmzalı dağıtım paketi henüz doğrulanmamıştır.

### 1.2 Uygulama ilk açıldığında İngilizce görünüyorsa

1. Sol menünün sonundaki **Settings** düğmesine tıklayın. Pencere darsa önce sol üstteki **☰** düğmesini kullanın.
2. **General** bölümünü seçin.
3. **Navigation language** listesinden **Türkçe** seçin.
4. Başlığın **Ayarlar** olarak değiştiğini kontrol edin.
5. **Görünüm** bölümünde **Açık** veya **Koyu** temayı seçin.

Bu işlem arayüzü değiştirir. Açtığınız dosyaların dili veya içeriği değişmez.

### 1.3 Yalnızca kaynak kod varsa

Bu bölüm uygulamayı kendisi hazırlayacak kullanıcılar içindir. Hazır uygulamayı açabildiyseniz 2. bölüme geçin.

Node.js 24, npm, Rust ve [macOS için Tauri ön koşulları](https://v2.tauri.app/start/prerequisites/) kurulu olmalıdır. Açık QA4 uygulamasını kapatın. Terminal’de `package.json` dosyasının bulunduğu proje klasörüne geçin ve şu komutları sırayla çalıştırın.

```sh
npm ci
npm run desktop:qa
```

İşlem başarıyla bittiğinde Terminal’de oluşturulan uygulamanın yolu görünür. 1.1 bölümündeki adımları izleyin. Bu paketi açmak için geliştirme sunucusunu çalışır durumda bırakmanız gerekmez.

Optimize edilmiş yerel sürüm için proje klasöründe `npm run desktop:mac-test` çalıştırın. Finder’da ⌘⇧G ile proje içindeki `src-tauri/target/qa` klasörüne gidip **VisuaL10n Test.app** dosyasını açın. Bu sürüm ayrı ayarlar ve son projeler listesi kullanır. Dağıtım imzası içermez.

Geliştirme sırasında canlı önizleme için `npm run desktop:live` komutunu çalıştırın. Kendi Vite sunucunuzun 1420 portunda hazır olduğunu gördükten sonra Finder’da `src-tauri/target/qa/VisuaL10n Dev.app` paketini açın. Bu paket ayrı bir çalışma alanı kullanır. Önyüz değişikliklerini otomatik alır. Rust kodu değişirse uygulamayı kapatıp komutu yeniden çalıştırın. İşiniz bitince uygulamadan çıkın ve Terminal’de Ctrl+C ile sunucuyu durdurun.

<a id="panel"></a>

## 2. Kontrol paneli ve menüler

**Sol menü** çalışma ekranını değiştirir. **Üstteki yol** bulunduğunuz bölümün adını gösterir. **Orta alan** seçilen işleme ait tablo, form ve düğmeleri içerir. Çoğu bölüm için önce bir proje açılmalıdır. Ayarlara dosya açmadan ulaşabilirsiniz.

| Sol menü | Ne zaman kullanılır? | Ekranda ne yapılır? |
| --- | --- | --- |
| Projeler | Çalışmaya başlarken veya başka klasöre geçerken | Klasör seçin, dosya açın, dil eşleyin ve tarama başlatın. |
| Genel bakış | Projenin tamamını görmek için | Temel dili seçin, eksikleri ve dosya profillerini inceleyin. |
| Çeviriler | Bir metni bulmak veya düzenlemek için | Arayın, filtreleyin, hedefi düzenleyin veya tablo içe aktarın. |
| Sorunlar | Hatalı veya incelenmesi gereken çeviriler için | Sorunlu satırı açın, düzeltin veya gerekçeyle yoksayın. |
| Kaynak taraması | Anahtarın kodda kullanıldığı yeri bulmak için | Dosya ve satırları inceleyin, kullanılmayan adayları görün. |
| Yapay zekâ | İsteğe bağlı öneri paneli | Sağlayıcı gerektiren bu ekran ilk kullanım için gerekli değildir. |
| Bellek | Daha önce incelenmiş çevirileri kullanmak için | Eşleşmeleri inceleyin, onayladığınız kayıtları işaretleyin. |
| Sözlük | Ürün terminolojisini belirlemek için | Terim ve tercih edilen çeviriyi ekleyin. |
| Karşılaştır | İki dili yan yana okumak için | Belirli bir dosya grubuna, anahtara veya duruma odaklanın. |
| Geçmiş | Taslağı denetlemek, uygulamak veya geri çevirmek için | Farkı okuyun, kopya indirin, klasörde yazmayı onaylayın veya yedek yükleyin. |
| Git | Proje bir Git deposuysa | Durumu, değişiklikleri ve kayıtları inceleyin. |
| Raporlar | Bulguları paylaşmak için | Rapor, CSV matrisi veya ayar dosyası alın. |
| Ayarlar | Tercihleri değiştirmek için | Genel, Görünüm, Kalite kuralları ve Hakkında bölümlerini kullanın. |

### Sık kullanılan kontroller

- **Temel dil / Kaynak** — Okuyacağınız ve diğer dilleri karşılaştıracağınız dili belirler.
- **⇄** — Kaynak ve hedef dillerin yerini değiştirir. Bir dosyadaki metinleri diğerine kopyalamaz.
- **Hedef** — Düzenlenecek dili belirler. Kaydetmeden önce dil kodunu kontrol edin.
- **Taslakları incele (n)** — Geçmiş ekranını açar. Parantez içindeki sayı bekleyen değişiklikleri gösterir.
- **Proje aç** — Projeler ekranına döner. Başka projeye geçmeden önce açık taslakları koruyun.
- **Üçgen işaretli başlık** — Altındaki listeyi açar veya kapatır. Dosya yolları ve eksik anahtarlar bu şekilde gösterilir.

<a id="ilk-uygulama"></a>

## 3. İlk uygulama · Bir eksik çeviriyi tamamlayın

**Amaç** — Bir eksik anahtarı, bir boş metni ve bir hatalı değişkeni ayırt etmek. Yalnızca eksik anahtarı düzeltip sonucu diskten yeniden okumak.

### 3.1 Deneme klasörünü hazırlayın

Finder’da `VisuaL10n-Deneme` adlı boş bir klasör oluşturun. Düz metin düzenleyicisiyle aşağıdaki iki dosyayı UTF-8 olarak bu klasöre kaydedin. TextEdit kullanıyorsanız **Biçim → Düz Metin Yap** seçeneğini kullanın. Dosya adlarının sonuna `.txt` eklenmediğini kontrol edin.

**en.json**

```json
{
  "hello": "Hello {name}",
  "save": "Save changes",
  "cancel": "Cancel",
  "close": "Close"
}
```

**tr.json**

```json
{
  "hello": "Merhaba",
  "cancel": "",
  "close": "Kapat",
  "old": "Eski ekran"
}
```

### 3.2 Dosyaları okutun

1. **Projeler → Proje klasörü → Klasör seç** yolunu izleyin.
2. `VisuaL10n-Deneme` klasörünü seçin ve klasör seçim penceresini onaylayın.
3. Görünen klasör yolunu okuyun. Kaynak referansları kutusunu bu denemede boş bırakın.
4. **Klasörü tara** düğmesine basın.
5. **Genel bakış** açıldığında **Temel dil** alanını `en`, **Hedef** alanını `tr` yapın.

**Kontrol noktası** — Tüm diller tablosunda aşağıdaki sayıları görmelisiniz.

| Dil | Anahtarlar | Eksik | Boş | Fazla |
| --- | ---: | ---: | ---: | ---: |
| en | 4 | 0 | 0 | 0 |
| tr | 4 | 1 | 1 | 1 |

**Neden?** Türkçe dosyada `save` yoktur. `cancel` vardır ama değeri boştur. `old` yalnızca Türkçe dosyada bulunur. `hello` dolu olmasına rağmen kaynak metindeki `{name}` kaybolmuştur. Bu son problem **Sorunlar** ekranında görülür.

### 3.3 Eksik satırı düzeltin

1. **Genel bakış → Eksik anahtarlar** başlığını açın.
2. `save` anahtarının ve **Save changes** metninin altında **tr** düğmesine tıklayın.
3. **Karşılaştır** ekranında kaynak `en` ve hedef `tr` olmalıdır. `save` satırında **Düzenle**’yi seçin.
4. Hedef kutusuna **Değişiklikleri kaydet** yazın.
5. **Taslağı kaydet**’e basın. Pencere kapanınca **Genel bakış**’a dönün.

**Kontrol noktası** — Türkçe satırında 5 anahtar, 0 eksik, 1 boş ve 1 fazla görünür. Özet taslakları içerdiği için değişiklik hemen sayılır. Finder’daki `tr.json` dosyasına henüz yazılmadı.

### 3.4 Değişikliği dosyaya uygulayın

1. **Taslakları incele (1)** düğmesine basın.
2. **Geçmiş → Değişiklikleri önizle** altında **Önizle tr.json** seçeneğini kullanın.
3. **Disk geçmişi** altında dosya adını ve eklenecek `save` değerini kontrol edin. Listede yalnızca `tr.json` olmalıdır.
4. **İncelenen 1 dosyayı uygula** düğmesine basın. Hedefin deneme klasörü olduğunu kontrol edip **Onayla**’yı seçin.
5. İşlem kaydında `applied` durumunu arayın.
6. **Projeler → Klasörü tara** yoluyla aynı klasörü tekrar okutun. Oturumu temizleme uyarısı çıkarsa yalnızca deneme değişikliğinin uygulandığından ve saklanacak başka çalışma kalmadığından emin olduktan sonra onaylayın.

**Başarı ölçütü** — Yeniden tarama sonrasında taslak sayısı 0, Türkçe anahtar sayısı 5, eksik sayısı 0 olmalıdır. **Çeviriler** ekranında `save` arandığında **Değişiklikleri kaydet** metni görünmelidir. Denemeyi geri çevirmek için [8. bölüme](#yedek) geçin.

<a id="dosyalar"></a>

## 4. Kendi projenizi açma

### 4.1 Klasör mü, dosya mı?

| İhtiyaç | Seçilecek yol | Sonuç |
| --- | --- | --- |
| Alt klasörleriyle bir projeyi karşılaştırmak | **Projeler → Klasör seç → Klasörü tara** | Göreli yollar korunur. Uygun dosyalarda yazma ve disk geçmişi kullanılabilir. |
| Birkaç dosyaya hızlıca bakmak | **Projeler → Çevirileri aç** | Aynı seçimde birden fazla dosya açın. Çıktıyı ayrı kopya olarak alın. |
| Kodda anahtar aramak veya Git bilgisi görmek | **Projeler → Klasör seç** | Proje kökünü seçin. Referanslar için taramadan önce kaynak kutusunu işaretleyin. |

Mac’te birden fazla dosya seçmek için **⌘** tuşunu basılı tutarak dosyalara tıklayın. Farklı dizinlerde aynı adı taşıyan dosyalarla çalışıyorsanız ortak klasörü seçin.

### 4.2 Doğru üst klasörü seçin

```text
magaza/
├── lang/
│   ├── en/
│   │   ├── messages.php
│   │   └── auth.php
│   └── tr/
│       ├── messages.php
│       └── auth.php
└── src/
```

- Dilleri karşılaştırmak için **lang** klasörünü seçin. Yalnızca **tr** klasörünü seçerseniz İngilizce dosyalar taramanın dışında kalır.
- Kaynak koddaki kullanımları da aramak için **magaza** klasörünü seçin. **Bu klasördeki kaynak referanslarını dahil et** kutusunu işaretleyip tarayın.
- `messages.php` ile `auth.php` ayrı gruplardır. İkisinde de `title` anahtarı bulunabilir. Dosya grubu hangi metnin karşılaştırılacağını belirler.

### 4.3 Dosya dili otomatik bulunamazsa

Örneğin `original.json` ile `messages.php` adlarında dil bilgisi bulunmayabilir.

1. **Dosyaya dil ata** düğmesi Genel bakışta görünüyorsa tıklayın. Hiçbir dil bulunmadıysa Projeler ekranında aynı başlığı arayın.
2. **Dosya** listesinden eşleştirilecek yolu seçin.
3. **Dil** alanına doğru kodu girin. Örneğin Japonca için `ja`, Türkçe için `tr` kullanın.
4. **Dosya grubu** alanına birlikte karşılaştırılacak dosyalar için aynı adı yazın. Mevcut gruba ekleme yapıyorsanız önerilen grup adını kontrol edin.
5. **Dosyaya dil ata** düğmesine basın. Gerekiyorsa diğer dosyalar için tekrarlayın.
6. **Klasörü tara** ile tekrar tarayın. Dosya seçici kullanıyorsanız dosyaları birlikte yeniden seçin.

Eşlemeleri elle girmek için **Projeler → Dosyaları açmadan önce dil eşlemesini değiştir → Dosya eşlemeleri** alanını açın. Her satırda seçilen klasöre göre dosya yolu, dil kodu ve grup adı bulunmalıdır.

```text
original.json | ja | common
messages.php | tr | common
```

**Kontrol noktası** — Genel bakışta iki dil görünmeli, aynı anahtarlar Karşılaştır ekranında aynı satıra düşmelidir. Her anahtar eksik görünüyorsa grup adlarını kontrol edin. Aynı grupta bir dile iki farklı hedef dosya atamayın.

### 4.4 Dosya okunuyor ama düzenlenemiyorsa

**Genel bakış → Biçim profilleri** altında dosyanın yolunu, kodlamasını ve düzenleme durumunu bulun.

| Durum | Yapılacak işlem |
| --- | --- |
| Önizleme sonrası yazma | Farkı denetleyip Geçmiş üzerinden klasöre uygulayın. |
| Salt okunur | Karşılaştırmayı kullanın. Asıl değişikliği uygun dosya editöründe yapıp tekrar tarayın. |
| Engellendi | Tarama uyarısını okuyun. Dil eşlemesini veya dosya yapısını düzeltin. |
| Yeniden okuma testi alanında Bekliyor | Bu dosyada kayıpsız yazmanın doğrulandığını varsaymayın. Önce bir kopya üzerinde deneyin. |

Statik `tr.js` ve `fr.ts` sözlükleri karşılaştırma amacıyla açılabilir. JavaScript veya TypeScript kodu çalıştırılmaz. PHP dosyalarında sabit diziler beklenir. Desteklenen JSON ve ARB dosyalarına eksik anahtar eklenebilir. Diğer biçimlerde yeni anahtar ekleme her zaman mümkün değildir. Ayrıntılı tablo için [biçim kılavuzuna](docs/formats.md) bakın.

Tarama sırasında dosya başına 2 MiB, toplam 64 MiB ve 1.000 dosya sınırını dikkate alın. UTF-8 veya BOM işaretli UTF-16 kullanın. Gizli, yok sayılan veya sembolik bağlantıyla ulaşılan girdiler tarama dışında kalabilir.

<a id="karsilastirma"></a>

## 5. Dil karşılaştırması

### 5.1 Bütün dilleri tek tabloda inceleyin

**Genel bakış → Tüm diller** tablosunu açın. Üstteki **Temel dil** listesinden bir dil seçin. Tabloda bir dil koduna tıklayarak da o dili temel yapabilirsiniz. Her dilin altındaki dosya sayısına tıklayarak hesaba giren dosyaları görün.

| Sütun | Nasıl okunur? |
| --- | --- |
| Dil | Dil kodu ve ilişkili dosyalar. Temel alınan dil ilk satırdadır. |
| Anahtarlar | O dilde bulunan toplam metin anahtarı. Sözcük sayısı değildir. |
| Eksik | Temel dilde var, bu dilde yok. |
| Boş | İki dilde de var, bu dildeki metin boş veya yalnızca boşluk içeriyor. |
| Fazla | Bu dilde var, temel dilde yok. Silmeden önce kullanımını inceleyin. |

**Örnek** — İngilizcede 100 anahtar, İspanyolcada bunların 99’u ve Türkçede İspanyolcadaki 99 anahtarın 95’i olsun.

| Temel dil | Türkçede eksik | İspanyolcada eksik | İngilizcede fazla |
| --- | ---: | ---: | ---: |
| İngilizce | 5 | 1 | 0 |
| İspanyolca | 4 | 0 | 1 |

Temel dil değişince sayıların değişmesi normaldir. Aynı klasöre farklı bir dilin anahtarlarını ölçüt alarak bakıyorsunuz. Yalnızca toplam sayıları birbirinden çıkarmak her zaman doğru sonuç vermez.

### 5.2 Bir dildeki bütün eksikleri açın

1. Kontrol etmek istediğiniz dilin satırını bulun.
2. **Eksik** sütunundaki sıfırdan büyük sayıya tıklayın.
3. **Karşılaştır** ekranında kaynak, hedef ve durum seçimini kontrol edin.
4. Eksik satırları inceleyin. **Düzenle** görünüyorsa hedef alanına çeviri girebilirsiniz.
5. Tüm satırlara dönmek için **Filtreleri temizle**’yi kullanın.

Aynı yöntemi **Boş** ve **Fazla** sütunlarındaki etkin sayılar için de uygulayabilirsiniz.

### 5.3 Tek bir cümlenin hangi dillerde eksik olduğunu bulun

1. **Genel bakış → Eksik anahtarlar** bölümünü genişletin.
2. Arama kutusuna anahtarın bir bölümünü, grubunu veya temel dildeki cümleyi yazın.
3. Sonuçta anahtarın altında görünen dil kodlarını okuyun. Bunlar o kaydın eksik olduğu dillerdir.
4. İlgili dil koduna tıklayın. **Karşılaştır** ekranı anahtar ve dosya grubu süzülmüş olarak açılır.

Bir anahtar üç dilde eksikse bu listede tek satırda üç dil düğmesi bulunur. Dil tablosunda ise her hedefin sayacı ayrı artar. Tamamen boş bırakılmış çeviriler için **Boş** sütununu da inceleyin.

<a id="duzenleme"></a>

## 6. Çeviri ve kalite kontrolü

### 6.1 Bir metni bulun ve düzenleyin

**Çeviriler** ekranında **Kaynak** ve **Hedef** kodlarını okuyun. **⌘F** ile arama alanına geçin. Anahtar, kaynak cümle veya hedef metinden bir bölüm yazın. Birden çok sonuç varsa **Dosya grubu** ve **Durum** listelerini kullanın.

1. İlgili satırın **Düzenle** düğmesine basın.
2. Pencere başlığında hedef dosya ve anahtar adını kontrol edin.
3. Kaynağı okuyun. İmlecin bulunduğu hedef kutusuna çeviriyi girin.
4. Karakter sayısını ve kalite bildirimini kontrol edin.
5. **⌘Enter** ile taslak oluşturun. Henüz bir değişiklik yapmadıysanız kayıt düğmesi etkinleşmez.

**Düzenlemeden vazgeçmek için** Escape’e basın. “Bu düzenleme silinsin mi?” sorusunda **İptal** yazılan metni koruyarak düzenleyiciye döner. **Onayla** o pencerede yaptığınız kaydedilmemiş düzenlemeyi atar.

### 6.2 Yer tutucu uyarısını düzeltin

Örnek projenizde **Sorunlar** ekranını açın. `hello` satırını bulun. İlk uygulamada kullandığınız dosyada aşağıdaki fark vardır.

| Kaynak | Hatalı hedef | Düzeltilmiş hedef |
| --- | --- | --- |
| `Hello {name}` | `Merhaba` | `Merhaba {name}` |

**Düzenle**’yi açıp doğru hedefi yazın. Değişkenin adı ve süslü parantezleri korunmalıdır. Kalite durumunun değiştiğini gördükten sonra taslağı kaydedin. **Sorunlar** listesinde düzeltilmiş kayıt kaybolursa **Çeviriler** ekranından tekrar bulabilirsiniz.

### 6.3 Projeye özel kuralları ayarlayın

**Ayarlar → Kalite kuralları** bölümünü açın.

| Kontrol | Ne işe yarar? |
| --- | --- |
| Başta ve sonda boşlukları koru | Metin parçaları birleştirilirken kaybolabilecek boşlukları denetler. |
| Son noktalama işaretini eşleştir | Kaynakla hedefin sonundaki noktalama farklarını işaretler. |
| Yasaklı terimler | Hedefte kullanılmasını istemediğiniz ifadeleri virgülle ayırarak girmenizi sağlar. |
| Karakter sınırı | Kısa düğme ve etiketler için üst sınır belirler. 0 girerek kapatabilirsiniz. |

Bir uyarı o bağlamda kabul edilebilirse **Sorunlar → Yoksay** seçeneğini kullanıp gerekçe girin. Daha sonra **Ayarlar → Kalite kuralları → Yeniden denetle** ile bulguyu geri alın. Yoksaymak metni düzeltmez.

### 6.4 JSON anahtarını yeniden adlandırma veya silme

> **Dikkat** — Bir anahtarı silmek veya yeniden adlandırmak, uygulamanızın o metni bulmasını engelleyebilir. Önce yedek alın ve kodda nerede kullanıldığını kontrol edin.

Uygun bir JSON hedefinde, açık taslak kalmadığında **Düzenle → Anahtar işlemleri** bölümünü genişletin. Hedef kutusuna henüz metin girmemiş olmanız gerekir. **Hedef anahtarı yeniden adlandır** veya **Hedef anahtarı sil** seçeneğini kullanın. Geçmişte oluşan farkı denetleyin. Bu işlem kaynak koddaki başvuruları kendiliğinden güncellemez.

<a id="kayit"></a>

## 7. Kayıt işlemleri

### 7.1 Doğru kayıt türünü seçin

| Amacınız | İşlem | Sonuç |
| --- | --- | --- |
| Bir satırı daha sonra incelemek | **Düzenle → Taslağı kaydet** | Değişiklik oturumda görünür. |
| Aynı klasörde çalışmaya daha sonra devam etmek | **Geçmiş → Çalışma alanını kaydet** | Taslaklar, terimler, incelenen bellek ve kurallar bu Mac’te tutulur. |
| Bekleyen değişiklik listesini saklamak | **Geçmiş → Değişiklikleri dışa aktar** | `drafts.json` alınır. Bu, hedef dil dosyasının tamamı değildir. |
| Orijinale dokunmadan düzenlenmiş dosya almak | **Geçmiş → Önizle → İncelenen kopyayı indir** | Dosyanın düzenlenmiş kopyası alınır. |
| Projedeki hedef dosyayı güncellemek | **Geçmiş → Önizle → İncelenen dosyaları uygula** | Seçili klasördeki dosyalar onay üzerine değiştirilir. |

### 7.2 Birden fazla dosyayı birlikte uygulayın

1. **Taslakları incele**’yi açın. Hedef dil ve dosya adlarını kontrol edin.
2. **Değişiklikleri önizle** altında yazmak istediğiniz her dosyanın **Önizle** düğmesine ayrı ayrı basın.
3. Önizlediğiniz yazılabilir dosyalar üstteki uygulama listesine eklenir. **Kaldır** düğmesiyle istemediğiniz dosyayı listeden çıkarın.
4. **Disk geçmişi** altında tüm dosya adlarını ve farkları okuyun. Eksi işareti önceki içeriği, artı işareti yeni içeriği gösterir.
5. Uygulama düğmesindeki dosya sayısını kontrol edin. Sayı beklediğinizden farklıysa onay vermeyin.
6. Uygulamayı onaylayın. İşlem kayıtlarının durumunu kontrol edin.
7. Kalan taslakları koruyun. Aynı klasörü tekrar tarayın ve hedef metinleri diskten doğrulayın.

Bir taslağı, dili veya kuralı değiştirdiğinizde önizleme listesi sıfırlanabilir. Uygulamadan önce ilgili dosyaları yeniden önizleyin.

### 7.3 Ertesi gün çalışmaya devam edin

Kapatmadan önce klasör projesinde **Çalışma alanını kaydet**’i seçin ve kayıt bildirimini bekleyin. Uygulamayı yeniden açtığınızda aynı klasörü seçip tarayın. **Geçmiş → Çalışma alanını yükle** yolunu izleyin.

Yükleme işlemi oturumdaki mevcut kayıtları değiştirebilir. Önce korunması gereken çalışmayı dışa aktarın. Kaydedilen taslağın önceki hedef metni diskteki yeni metinle uyuşmuyorsa güncel dosyayı esas alın ve farkı elle inceleyin.

<a id="yedek"></a>

## 8. Hata durumunda yedekten dönüş

### 8.1 Henüz dosyaya uygulamadıysanız

**Geçmiş → Geri al** ile son taslak işlemini geri çevirin. Yanlışlıkla geri aldıysanız **Yinele**’yi kullanın. Bu düğmeler oturumun taslak geçmişini yönetir.

### 8.2 Dosyaya yazdıysanız

1. Açık taslakları koruyun. **Projeler** ekranından yazma işlemini yaptığınız klasörü yeniden tarayın.
2. **Geçmiş → Disk geçmişi** bölümüne gidin.
3. Dosya adı, işlem tarihi ve saatini kontrol edin. Birden çok kayıt varsa doğru kaydı bulmak için **Anahtar geçmişi**’ni açın.
4. İlgili kayıtta **Yedeği geri yükle**’yi seçin. Soruyu okuyup onaylayın.
5. İşlem durumunun `restored` olduğunu kontrol edin.
6. Aynı klasörü yeniden tarayın ve önceki metni kontrol edin.

**Deneme klasöründeki beklenen sonuç** — 3. bölümde yalnızca `save` anahtarını eklediyseniz, geri yükleme sonrasında Türkçe dosya tekrar 4 anahtar ve 1 eksik gösterir.

### 8.3 İşlem yarıda kaldıysa

| Kayıt | Anlamı | Ne yapmalısınız? |
| --- | --- | --- |
| `applied` | Yazma tamamlandı. | Tekrar tarayıp dosya içeriğini kontrol edin. |
| `restored` | Önceki durum geri getirildi. | Beklenen metnin döndüğünü doğrulayın. |
| `pending` | İşlemin sonucu kesinleşmemiş olabilir. | Güncel dosyayı ayrı yere kopyalayın, klasörü yeniden tarayın ve geçmişi inceleyin. |

Birden çok dosyanın yazılması sırasında hata olursa uygulama önceki değişiklikleri geri almaya çalışır. Her dosyanın durumunu ayrı doğrulayın. Dışarıda düzenlenen bir dosya veya değişen kodlama nedeniyle işlem reddedilirse zorla üzerine yazmayın. Gerekirse bağımsız yedek veya Git geçmişiyle karşılaştırın.

<a id="araclar"></a>

## 9. Yardımcı araçlar

### Sözlük · Aynı terimi tutarlı kullanma

Kaynak ve hedef dilleri belirleyin. **Sözlük → Terim** alanına `Workspace`, **Tercih edilen çeviri** alanına `Çalışma alanı` yazın. **Oturuma ekle** düğmesine basın. Kayıt doğru dil çifti altında görünmelidir. Terimler mevcut metinleri topluca değiştirmez. Kural ihlallerini **Sorunlar** ekranında inceleyin.

Gerektiğinde **Terimleri dışa aktar** ile `terms.json` dosyası alın veya çalışma alanını yerel olarak kaydedin.

### Bellek · İncelenmiş çeviriyi saklama

**Bellek** ekranında kaynak ve hedefi okuyun. Doğruladığınız satırda **İncelendi işaretle**’yi seçin. Benzer bir kaynak metni düzenlerken karşılaşacağınız öneriyi bağlamına göre değerlendirin. Başka bir anahtarın aynı çeviriyi kullanması o anahtarın da incelendiği anlamına gelmez.

Kayıtları **İncelenmiş belleği dışa aktar** ile `memory.json` olarak alabilirsiniz.

### Kaynak taraması · Bir anahtar nerede kullanılıyor?

Proje kökünü **Bu klasördeki kaynak referanslarını dahil et** seçili olarak tarayın. **Kaynak taraması → Referansları filtrele** kutusuna anahtarı yazın. Sonuçlardaki dosya ve satır numaralarını inceleyin. **Kullanılmayan adaylar** başlığını açın.

Bir anahtar kod içinde parçalar birleştirilerek üretiliyorsa taramada görünmeyebilir. Yalnızca bu listeye dayanarak anahtar silmeyin.

### Git · Projedeki değişiklikleri görme

Git deposunun kök klasörünü açın. **Git → Depo durumunu oku** ile değişen dosyaları inceleyin. **Farkları ve kayıtları incele** ile ayrıntıları açın. Bu iki okuma işlemi commit veya push yapmaz.

### Yapay zekâ ekranı

Bu kılavuzdaki karşılaştırma, düzenleme, raporlama ve yedekleme işlemleri için sağlayıcı kurulumu gerekmez. Yerel çalışmak istiyorsanız bu bölümü atlayın. Bir öneri isteğini onaylamanız seçili metni yapılandırılan sağlayıcıya gönderebilir. Bu kılavuz canlı sağlayıcı kurulumunu kapsamaz.

<a id="raporlar"></a>

## 10. Raporlar ve tablo alışverişi

### 10.1 İnceleme çıktısı alın

**Raporlar** ekranında önce dil çiftini kontrol edin. Sonra ihtiyacınız olan çıktıyı seçin.

| Düğme | Dosya | Kullanım |
| --- | --- | --- |
| JSON raporu | `report.json` | Bulguları başka bir yazılımla işleme |
| Markdown | `report.md` | Proje belgesine veya inceleme kaydına ekleme |
| HTML | `report.html` | Raporu tarayıcıda açıp okuma |
| CSV matrisi | `matrix.csv` | Satırları hesap tablosunda inceleme |
| Ayarları dışa aktar | `workspace.json` | Dil eşlemelerini, kuralları ve terim ayarlarını inceleme |

**Doluluk** bir hedef metnin girilmiş olmasını, **tamamlanma** metnin denetimlerden geçmesini, **inceleme oranı** ilgili kaydın insan tarafından işaretlenmesini gösterir. Bir dosyanın tamamen dolu olması her çevirinin incelendiği anlamına gelmez.

### 10.2 CSV veya TSV ile çevirileri geri alın

1. **Raporlar → CSV matrisi** ile çalışacağınız dil çiftinin tablosunu alın.
2. Hesap tablosunda `Group`, `Key` ve kaynak sütunlarını koruyun. Yalnızca hedef dil sütunundaki değerleri düzenleyin. Dil kodlarını değiştirmeyin.
3. UTF-8 olarak CSV veya TSV biçiminde kaydedin. Sütunların doğru ayrıldığını kontrol edin.
4. Aynı projeyi ve dil çiftini açın. Bekleyen taslakları güvenceye alın. Açık değişiklikler varken içe aktarma paneli görünmez.
5. **Çeviriler → CSV / TSV içe aktar** başlığını genişletip dosyayı seçin.
6. Farkları okuyun. Sayı doğruysa taslak ekleme düğmesine basın. Bu düğme İngilizce `Add … drafts` olarak görünebilir.
7. **Geçmiş** ekranından önizleyip [7. bölümdeki](#kayit) kayıt işlemini uygulayın.

Boş bir hedef hücreyi silme komutu olarak kullanmayın. Bilinmeyen veya yinelenen satır, değişmiş kaynak metin ve salt okunur hedef işlemi engelleyebilir. Gerekirse güncel projeden yeni matris alın.

**İlk kez bir dil tablosu açıyorsanız** Projeler ekranındaki **Dosyaları açmadan önce dil eşlemesini değiştir** bölümünü kullanın. Örneğin `Key | ja | tr | -` sırasıyla anahtar, Japonca, Türkçe ve atlanacak bir sütunu belirtir. Bu eşleme, mevcut projeye değişiklik listesi aktarmaktan farklıdır.

<a id="ayarlar"></a>

## 11. Ayarlar ve tuşlar

| Menü yolu | İşlev |
| --- | --- |
| Ayarlar → Genel → Arayüz dili | Menülerin dilini değiştirir. 14 seçenek vardır. Sekiz dilde bazı alanlar İngilizce kalabilir. |
| Ayarlar → Genel → Varsayılan kaynak dili | Bir sonraki proje açılışında tercih edilen kaynak dili belirler. Açık projede Genel bakıştan değiştirin. |
| Ayarlar → Görünüm | Açık veya koyu temayı seçer. |
| Ayarlar → Kalite kuralları | Açık proje için metin kurallarını ve yoksayılan kayıtları yönetir. |
| Ayarlar → Hakkında | Sürümü gösterir. **Güncellemeleri denetle** ile elle kontrol başlatılır. |

Temel dil seçimini uygulamanın arayüz diliyle karıştırmayın. Örneğin Türkçe menülerle Japoncadan İspanyolcaya çalışabilirsiniz. Dosya biçimi belirli bir kaynak dili zorunlu tutuyorsa ilk açılışta bu dil öncelik alabilir.

| macOS tuşu | Kullanıldığı yer | Etkisi |
| --- | --- | --- |
| ⌘F | Arama kutusu bulunan çeviri tabloları | Arama metnini seçer. |
| ⌘Enter | Çeviri düzenleyicisi | Değişen metni taslak olarak kaydeder. |
| ↑ / ↓ | Tabloda bir satır düğmesi odaktayken | Önceki veya sonraki satıra geçer. |
| Home / End | Tablo satırında | Filtrelenmiş listenin ilk veya son satırına gider. |
| Page Up / Page Down | Tablo satırında | Görünür alan kadar geri veya ileri gider. |
| ⌘S | Açık çalışma alanı | Taslak incelemesi için Geçmiş ekranını açar. |
| Escape | Düzenleme penceresi | Çıkış ister. Kaydedilmemiş metin varsa onay sorulur. |
| ⌘Q | Uygulama | Uygulamadan çıkar. Önce çalışmanızı koruyun. |

<a id="sorunlar"></a>

## 12. Sorun giderme ve kapatma

| Belirti | Önce kontrol edin | Çözüm |
| --- | --- | --- |
| Yalnızca bir dil görünüyor. | Seçilen klasör tek bir dile mi ait? | Dillerin ortak üst klasörünü tarayın. Algılanmayan dosyalara dil atayın. |
| Dosya klasörde var ama listede yok. | Uzantı, boyut, kodlama, gizli veya yok sayılan yol | Tarama uyarılarını okuyun. Daha küçük bir klasör ve desteklenen düz metin dosyasıyla deneyin. |
| Bütün anahtarlar eksik görünüyor. | Dosya grupları ve temel dil | İlgili dosyaları aynı gruba eşleyin. Aynı adlı ilgisiz dosyaları ayrı tutun. |
| Aranan metin bulunamıyor. | Etkin dil çifti, grup ve durum filtresi | **Filtreleri temizle**’ye basıp **Çeviriler** ekranında tekrar arayın. |
| Düzenle düğmesi yok. | Hedef dili ve biçim profilini inceleyin. | Yazılabilir hedef seçin. Salt okunur dosyayı kendi editöründe düzeltin. |
| Taslak var ama dosya değişmedi. | Önizleme ve uygulama tamamlandı mı? | **Geçmiş** ekranını açın. Klasör projesinde uygulayın veya ayrı kopya indirin. |
| Önizleme hata veriyor. | Boş metin, yanlış kaynak, yer tutucu, kural veya kilitli alan | **Sorunlar** ekranındaki bulguyu düzeltip yeniden önizleyin. |
| Dış değişiklik uyarısı var. | Dosya başka bir editörde değişmiş olabilir. | Taslakları dışa aktarın. **Görüntüyü yenile** veya yeniden tarama ile güncel dosyayı okuyun. |
| Yedeği geri yükle etkin değil. | Son işlemden sonra klasör yeniden tarandı mı? | Önce kalan taslakları koruyun. Aynı klasörü tekrar tarayıp Disk geçmişine dönün. |
| Güncelleme bulunamıyor. | Hakkında ekranındaki bildirimi okuyun. | Geliştirme paketinde yayın kanalı tanımlı olmayabilir. Bu durumda çevrimiçi güncelleme kurulamaz. |
| Geliştirme sırasında `EMFILE` veya `FSEventStreamStart` görülüyor. | Hata geliştirme sunucusunun dosya izleyicisinden mi geliyor? | Terminal’de `npm run desktop:poll` deneyin veya `npm run desktop:qa` ile yerel paket hazırlayın. |

### Dosya izleme ve saklama

Klasöre yeni bir CSV veya TSV dosyası eklediğinizde izleyici dosyayı bir sonraki taramada bulabilir. Birden fazla grupta aynı anahtar bulunuyorsa **Geçmiş → Anahtar geçmişi** ekranında grup adını ve hedef dili kontrol edin. Örneğin `A · title · tr` satırı A grubunun Türkçe değerini gösterir. Özel sütun adları kullanıyorsanız klasörü yeniden açarken aynı eşlemeyi kullanın.

macOS’ta aynı dosyaya birden fazla sabit bağlantı varsa uygulama dosyayı değiştirmeyi reddeder. Ayrı bir kopyayı inceleyerek ilerleyin.

**Yüklü dosyaları izle** açıkken uygulama klasördeki değişiklikleri düzenli aralıklarla kontrol eder. Temiz bir çalışma alanı kendiliğinden yenilenebilir. Bekleyen düzenlemeler varsa dışarıdaki değişiklikleri incelemeden yazmayın.

Yerel çalışma alanları, son klasör yolları ve disk yedekleri uygulama veri dizinindeki `studio.sqlite` içinde şifrelenmeden tutulur. Yedeklerin otomatik silineceğini varsaymayın. Uygulama veri dizinini kaldırmadan önce saklamak istediğiniz kayıtları ve çalışma dosyalarını koruyun.

### Kapatmadan önce

- [ ] **Taslakları incele** sayacını kontrol ettim.
- [ ] Bekleyen çalışmayı kaydettim veya dışa aktardım.
- [ ] Dosyaya yazdıysam klasörü yeniden tarayıp sonucu kontrol ettim.
- [ ] Paylaşacağım raporlardaki özel metinleri ve dosya yollarını gözden geçirdim.

Uygulamadan **⌘Q** ile çıkabilirsiniz.

### Destek isterken

**Ayarlar → Hakkında** ekranındaki sürümü, macOS sürümünüzü, dosya uzantısını, izlediğiniz menü yolunu ve hata iletisini kaydedin. Gerçek proje içeriği yerine sorunu gösteren küçük bir örnek hazırlayın. Parola, API anahtarı, müşteri verisi veya tüm çalışma alanı veritabanını göndermeyin.

Ek başvuru belgeleri · [Dosya biçimleri](docs/formats.md) · [Veri ve izinler](docs/security.md) · [Terminal komutları](docs/cli.md) · [Test kapsamı](test.md)
