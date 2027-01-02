<!-- PUBLIC:GUIDE:START -->
# VisuaL10n nasıl kullanılır? Mac’te çeviri dosyalarıyla çalışma kılavuzu

**VisuaL10n ile ilk işiniz, hangi metnin hangi dilde eksik olduğunu bulmak.** Örneğin bir alışveriş uygulamasındaki “Kaydet” düğmesi İspanyolca dil dosyasında eksikse, önce ilgili anahtarı bulacak, ardından çevirisini ekleyip sonucu dosyada kontrol edeceksiniz.

Rhecanyx’in macOS için hazırladığı bu kılavuzda örnek dosyaları kendiniz oluşturabilirsiniz. Çevirileri karşılaştırmak için üyelik veya yapay zekâ bağlantısı gerekmez.

[Ürünü tanıyın](rhecanyx.md#nedir) · [Desteklenen dosya biçimleri](rhecanyx.md#bicimler) · [Sık sorulan sorular](rhecanyx.md#sss)

## Nereden başlamalıyım?

- **Uygulamayı ilk kez açıyorum.** [Dili ve görünümü ayarlayın](#ilk-acilis), ardından [örnek dosyaları hazırlayın](#ilk-uygulama).
- **Elimde dil dosyaları var.** [Doğru klasörü seçin](#dosyalar). Dosyalarınızın adı dil kodu içermiyorsa [elle eşleyin](#esleme).
- **Bana bir çeviri tablosu gönderildi.** Önce tablonun bir dil dosyası mı, daha önce dışa aktarılmış bir matris mi olduğunu öğrenin. [Tabloyu açma ve geri alma](#tablo) bölümüne geçin.
- **Sürüm hazırlıyorum.** [Teslim öncesi kontrolleri](#teslim) uygulayın ve [rapordaki oranları](#oranlar) yorumlayın.
- **Yanlış metni kaydettim.** Yeni bir işlem yapmadan önce [taslak ile disk yedeği arasındaki farkı](#yedek) kontrol edin.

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
| Projemdeki dil dosyalarını bulmak | [4.5 Projeye göre klasör seçimi](#proje-dilleri) |
| React Native veya Expo’da eksik çeviriyi bulmak | [4.6 i18next ve TSX örneği](#react-native) |
| Çeviri kontrolünü otomatikleştirmek | [4.7 Terminal ile denetim](#otomatik-kontrol) |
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

### 1.1 Mac’te uygulamayı açın

[Apple Silicon Mac için VisuaL10n 0.1.0’ı indirin (ZIP)](https://github.com/rhecanyx/visuaL10n/releases/download/v0.1.0/VisuaL10n-0.1.0-mac-arm64.zip) · [Sürüm notları ve SHA-256 dosyası](https://github.com/rhecanyx/visuaL10n/releases/tag/v0.1.0)

Apple menüsünden **Bu Mac Hakkında** bölümüne bakın. Bu paket Apple Silicon işlemcili Mac’ler içindir. Intel işlemcili Mac’ler için paket sunulmuyor.

1. **İndirilenler** klasöründe `VisuaL10n-0.1.0-mac-arm64.zip` dosyasını açın. GitHub’daki **Source code** arşivleri uygulamayı derlemek isteyenler içindir.
2. **VisuaL10n.app** dosyasını **Uygulamalar** klasörüne sürükleyin. Uygulamayı oradan çift tıklayarak açın.
3. **Projeler** ya da **Projects** ekranını bulun. Dar pencerede sol üstteki menü düğmesine basın.
4. İlk karşılaştırma için **Proje klasörü** alanını bulun. Henüz kendi projenizi seçmeden [örnek klasörle](#ilk-uygulama) çalışabilirsiniz.

Yalnızca kaynak kodunuz varsa [Mac uygulamasını hazırlama](#kaynaktan) adımlarına geçin. Uygulama paketleri ayrı ayarlar ve geçmiş kullanabilir. Eski çalışmanıza dönerken aynı paketi açın.

### 1.2 Uygulama ilk açıldığında İngilizce görünüyorsa

1. Sol menünün sonundaki **Settings** düğmesine tıklayın. Pencere darsa önce sol üstteki **☰** düğmesini kullanın.
2. **General** bölümünü seçin.
3. **Navigation language** listesinden **Türkçe** seçin.
4. Başlığın **Ayarlar** olarak değiştiğini kontrol edin.
5. **Görünüm** bölümünde **Açık** veya **Koyu** temayı seçin.

Bu işlem arayüzü değiştirir. Açtığınız dosyaların dili veya içeriği değişmez.

### 1.3 İlk oturum için yapmanız gereken seçimler

| Ekrandaki seçenek | Ne seçmeliyim? | Ne değişir? |
| --- | --- | --- |
| Arayüz dili | Menüleri okuyacağınız dil | Uygulamanın düğme ve başlıkları |
| Temel dil | İçeriğini en güncel kabul ettiğiniz dil | Diğer dillerin hangi anahtarlarla karşılaştırılacağı |
| Hedef | Şu anda inceleyeceğiniz dil | Açılan satırın hedef metni |
| Dosya grubu | Örneğin yalnızca ödeme ekranı metinlerini içeren grup | Tabloda gördüğünüz kayıtlar |

Örneğin menüler Türkçe, temel dil İspanyolca ve hedef Fransızca olabilir. Dosyalar açılmadan önce yalnızca arayüz dilini ayarlamanız yeterlidir.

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

### Bir görev için hangi ekranları kullanmalıyım?

| Görev | İzlenecek yol | İşin tamamlandığını nasıl anlarım? |
| --- | --- | --- |
| Tüm projenin dil durumunu öğrenmek | Projeler → Genel bakış → Tüm diller | Beklediğiniz dil kodları ve dosya sayıları görünür. |
| Belirli bir cümleyi bulmak | Genel bakış → Eksik anahtarlar → hedef dil düğmesi | Karşılaştır ekranında doğru grup ve anahtar görünür. |
| Metin eklemek | Çeviriler → Düzenle → Taslağı kaydet | Taslak sayısı değişir. Disk henüz güncellenmez. |
| Çeviriyi onaylamak | Bellek → ilgili satır → İncelendi işaretle | Kaynak ve hedef çifti incelenen kayıtlar arasına girer. |
| Kullanılmayan metni araştırmak | Projeler → referanslarla tarama → Kaynak taraması | Dosya ve satır bilgisi veya incelemeniz gereken adaylar görünür. |
| Dosyayı teslim etmek | Geçmiş → Önizle → İncelenen kopyayı indir | Hedef dosyanın düzenlenmiş bir kopyasını alırsınız. |
| Projeyi yerinde güncellemek | Geçmiş → Önizle → Disk geçmişi → Uygula | İşlem durumu `applied` olur. Yeniden tarama güncel metni gösterir. |

**Genel bakış, Karşılaştır ve Çeviriler arasında seçim yapma.** Kaç dilde iş kaldığını öğrenmek için Genel bakış’ı açın. Bir anahtarın iki dildeki karşılığını okumak için Karşılaştır’a geçin. Bir kelimeyi hedef metinler içinde arıyorsanız Çeviriler’de ⌘F kullanın. Aradığınız satır görünmüyorsa **Filtreleri temizle** düğmesine basıp kaynak ve hedefi yeniden kontrol edin.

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

<a id="esleme"></a>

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

#### Gerçek dosya adlarıyla üç örnek

| Klasörde gördüğünüz dosyalar | Ne yapmalısınız? |
| --- | --- |
| `lang/en.json`, `lang/tr.js`, `lang/es.json` | `lang` klasörünü açın. Aynı işleve ait üç sözlüğün aynı grupta olduğunu doğrulayın. Statik JS içeriğini karşılaştırın, gerekiyorsa kendi kod editörünüzde değiştirin. |
| `locales/fr/common.json`, `locales/de/common.json`, `locales/de/cart.json` | `locales` klasörünü seçin. Fransızca temelken yalnız Almancada bulunan sepet alanlarını inceleyin. Almancayı temel yaptığınızda aynı kayıtlar Fransızcada eksik görünebilir. |
| `orijinal.json`, `ceviri.json` | İki dosyaya gerçek dil kodlarını atayıp aynı grubu verin. Tekrar taradıktan sonra bir anahtarı iki dilde yan yana okuyarak eşlemeyi doğrulayın. |

### 4.4 Dosya okunuyor ama düzenlenemiyorsa

**Genel bakış → Biçim profilleri** altında dosyanın yolunu, kodlamasını ve düzenleme durumunu bulun.

| Durum | Yapılacak işlem |
| --- | --- |
| Önizleme sonrası yazma | Farkı denetleyip Geçmiş üzerinden klasöre uygulayın. |
| Salt okunur | Karşılaştırmayı kullanın. Asıl değişikliği uygun dosya editöründe yapıp tekrar tarayın. |
| Engellendi | Tarama uyarısını okuyun. Dil eşlemesini veya dosya yapısını düzeltin. |
| Yeniden okuma testi alanında Bekliyor | Bu dosyada kayıpsız yazmanın doğrulandığını varsaymayın. Önce bir kopya üzerinde deneyin. |

Statik `tr.js` ve `fr.ts` sözlükleri karşılaştırma amacıyla açılabilir. JavaScript veya TypeScript kodu çalıştırılmaz. PHP dosyalarında sabit diziler beklenir. Desteklenen JSON ve ARB dosyalarına eksik anahtar eklenebilir. Diğer biçimlerde yeni anahtar ekleme her zaman mümkün değildir. Ayrıntılı tablo için [biçim kılavuzuna](rhecanyx.md#bicimler) bakın.

Tarama sırasında dosya başına 2 MiB, toplam 64 MiB ve 1.000 dosya sınırını dikkate alın. UTF-8 veya BOM işaretli UTF-16 kullanın. Gizli, yok sayılan veya sembolik bağlantıyla ulaşılan girdiler tarama dışında kalabilir.

<a id="proje-dilleri"></a>

### 4.5 Projemde hangi dil dosyalarını kontrol etmeliyim?

Uygulamanızda gördüğünüz bir cümleyi projenin içinde arayın. Örneğin “Ödemeyi tamamla” metnini `locales/tr/checkout.json` içinde bulduysanız diğer dillerin aynı dosyalarını da kapsayan `locales` klasörünü seçin. Metin yalnızca bir ekran bileşenine yazılmışsa henüz karşılaştırılabilir bir çeviri anahtarı olmayabilir.

| Projenizdeki örnek | Açılacak klasör | İlk kontrol |
| --- | --- | --- |
| React Native, Expo veya React · `locales/en/common.json` ve `locales/tr/common.json` | `locales` | İki dilde de aynı grubun bulunduğunu doğrulayın. Kodda kullanım için [TSX örneğine](#react-native) geçin. |
| Next.js ve next-intl · `messages/de.json` ve `messages/fr.json` | `messages` | Almancayı temel yapıp Fransızcada eksik olan iç içe mesajları açın. |
| Vue I18n veya Nuxt · `i18n/locales/es.json` ve `i18n/locales/tr.json` | `i18n/locales` | Eksik anahtarları bulun. Vue bileşenlerindeki kullanımlar için proje kökünü de tarayın. |
| Laravel · `lang/en/auth.php` ve `lang/tr/auth.php` | `lang` | Sabit dizilerdeki `auth` grubunu seçin. Aynı adlı başka modülleri ayrı inceleyin. |
| Flutter · `lib/l10n/app_en.arb` ve `lib/l10n/app_tr.arb` | `lib/l10n` | Dil kodlarını kontrol edin. Mesaj değerleri ile açıklama alanlarını ayırın. |
| Android · `res/values/strings.xml` ve `res/values-tr/strings.xml` | `res` | Varsayılan kaynağın dilini doğrulayın. Çoğul ve dizi öğelerini ayrı inceleyin. |
| iOS veya macOS · `Localizable.xcstrings` | Kataloğun bulunduğu klasör veya tek dosya | Katalog içindeki dilleri kontrol edin. Aynı metnin cihaz ve çoğul varyasyonlarına bakın. |

Bu yollar birer örnektir. VisuaL10n desteklenen dosya içeriğini okur. Bir çerçevenin yapılandırmasını çalıştırarak uzak sunucudaki çevirileri getirmez. Dil kodu görünmüyorsa [Dosyaya dil ata](#esleme) adımını izleyin.

<a id="react-native"></a>

### 4.6 React Native ve Expo projelerinde eksik i18next çevirileri nasıl bulunur?

**Örnek sorun** — Türkçe ekranda “İptal” yerine `cancel` veya “Cancel” görüyorsunuz. Önce Türkçe sözlükte anahtarın bulunup bulunmadığını kontrol edin. Bir uygulama eksik metnin yerine başka dildeki karşılığı gösterebildiği için ekrana bakarak eksikleri saymak yanıltıcı olabilir.

Aşağıdaki örneği boş bir deneme klasöründe oluşturabilirsiniz. İlk iki dosya dil sözlükleridir. Üçüncü dosya yalnızca referans taramasını göstermek için hazırlanmış bir kod parçasıdır. Bu kontrol için mobil uygulamayı çalıştırmanız gerekmez.

**locales/en/common.json**

```json
{"save":"Save","cancel":"Cancel","hello":"Hello {{name}}"}
```

**locales/tr/common.json**

```json
{"save":"Kaydet","hello":"Merhaba {{name}}"}
```

**App.tsx**

```tsx
const {t} = useTranslation('common');
const button = t('cancel');
const notice = t(`notice.${state}`);
```

1. **Projeler → Klasör seç** ile `App.tsx` ve `locales` klasörünü birlikte içeren üst dizini açın. **Bu klasördeki kaynak referanslarını dahil et** seçeneğini işaretleyip tarayın.
2. **Genel bakış** ekranında temel dili `en` yapın. İngilizcede 3, Türkçede 2 anahtar ve Türkçede 1 eksik beklenir.
3. **Kaynak taraması** ekranında `cancel` arayın. İkinci satırdaki çağrı `common:cancel` olarak görünür. Burada `common` sözlüğün adı, `cancel` dosyada arayacağınız anahtardır.
4. Üçüncü satırdaki `common:notice.*` çalışma anında değişen bir anahtarın başlangıcını gösterir. Sözlüğe yıldızlı bir anahtar eklemeyin. Uygulamada `state` değişkeninin hangi değerleri aldığını inceleyin.
5. **Genel bakış → Eksik anahtarlar → cancel → tr** yoluyla hedefi açın. **Düzenle** ile **İptal** yazıp taslağı kaydedin. `hello` satırındaki çift süslü parantezleri koruyun.
6. **Geçmiş** ekranında yalnızca Türkçe `common.json` dosyasının değiştiğini kontrol edin. [Kayıt adımlarını](#kayit) izleyip yeniden tarayın. Bu örnekte Türkçede 3 anahtar ve 0 eksik kalır.

**Dosya tam, ekranda hâlâ yanlış dil görünüyor.** Uygulamanızın etkin dilini, yüklediği sözlüğü, `common` ad alanını ve yedek dil ayarını kontrol edin. VisuaL10n telefonun dilini değiştirmez. Uygulama içi sonucu cihazınızda ayrıca deneyin.

<a id="otomatik-kontrol"></a>

### 4.7 Otomatik çeviri mi, otomatik kontrol mü gerekiyor?

| İstediğiniz sonuç | Yapılacak işlem |
| --- | --- |
| Eksik cümleleri kendiliğinden listelemek | Klasörü tarayın ve temel dili seçin. Karşılaştırma için yapay zekâ hesabı gerekmez. |
| Hedef metni hazırlamak | Mevcut bellek eşleşmelerine bakın, kendiniz yazın veya [isteğe bağlı öneri panelini](#araclar) inceleyin. Metnin nereye gönderileceğini kontrol edin. Her öneriyi okuyup önizleyin. |
| Telefonun diline göre arayüzü değiştirmek | Mobil uygulamanın dil seçimi ve kaynak yükleme ayarlarını geliştirme ortamında yapın. Buradaki temel dil seçimi karşılaştırma içindir. |
| Her kod değişikliğinde eksikleri denetlemek | Aşağıdaki komutu desteklenen bir Mac’te çalıştırın. Kontrol sonucunu derleme sürecinizde kullanabilirsiniz. |

**Terminal ile aynı iki JSON dosyasını karşılaştırma.** VisuaL10n’ı Uygulamalar klasörüne taşıdıysanız Terminal’de örneğin üst dizinine geçin. Hedefe `cancel` eklemeden önce çalıştırın.

```sh
"/Applications/VisuaL10n.app/Contents/MacOS/visual10n" validate locales/en/common.json locales/tr/common.json
echo $?
```

İlk çalıştırmada `/cancel` için `Missing` ve çıkış kodu `1` beklenir. Düzeltmeyi diske uyguladıktan sonra komutu yineleyin. Bu örnekte sonuç `0` olur. `2` geçersiz girdi veya komut hatasıdır. Dosya yolunu ve JSON söz dizimini kontrol edin. `validate` dosyayı değiştirmez. Bir otomasyon adımında doğrudan doğrulama komutunun çıkış kodunu kullanın. Yukarıdaki `echo` satırı Terminal’de sonucu görmeniz içindir.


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

### 5.4 Temel dili değiştirerek ters yönde kontrol edin

1. İngilizceyi temel alın. Türkçe satırındaki **Fazla** sayısını not edin.
2. Türkçe dil koduna tıklayın. Temel dil etiketinin artık Türkçe satırında olduğunu kontrol edin.
3. İngilizce satırındaki **Eksik** sayısına bakın. Önceki adımda Türkçeye özgü görünen anahtarlar şimdi İngilizcede eksik olarak karşınıza çıkar.
4. Sayı sıfırdan büyükse üzerine tıklayın. Anahtarın grubunu ve Türkçe kaynak cümlesini okuyun.
5. Çalışacağınız yöne dönerken Genel bakış’tan temel dili, ardından hedef dili seçin.

3. bölümdeki ilk örneği değiştirmeden uyguluyorsanız Türkçedeki `old` anahtarı İngilizce temelken fazladır. Türkçeyi temel seçtiğinizde İngilizcede eksik görünür. Bu iki kaydın aynı farkı anlattığını görebilirsiniz.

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

<a id="oranlar"></a>

### 10.2 Rapor yüzdelerini okuyun

Dört kaynak metni bulunan bir dosya grubunuz olduğunu düşünün. İlk iki satırın anahtarları farklı, metinleri aynı olsun. Bellekte yalnızca ilk satırı incelendi olarak işaretlediniz.

| Anahtar | Kaynak | Hedef | Değerlendirme |
| --- | --- | --- | --- |
| `menu.save` | Save | Kaydet | Geçerli ve incelenmiş |
| `form.save` | Save | Kaydet | Geçerli, bellekte aynı metin çifti var |
| `hello` | Hello {name} | Merhaba | Dolu, değişken eksik |
| `close` | Close | Boş bırakıldı | Çeviri bekliyor |

| Rapordaki alan | Hesap | Sonuç |
| --- | --- | --- |
| `coverage` · Doluluk | 3 dolu hedef / 4 kaynak | %75 |
| `completion` · Tamamlanma | 2 geçerli hedef / 4 kaynak | %50 |
| `reviewRate` · İnceleme | 1 güncel ve onaylı satır / 4 kaynak | %25 |
| `reviewedMemoryMatch` · Bellek eşleşmesi | 2 geçerli eşleşme / 4 kaynak | %50 |

JSON raporunda yüzde 75, `0.75` olarak görünür. Hedef seçilmemişse veya hiç kaynak anahtarı yoksa oran `null` olabilir. Bu durumda önce dil çiftini ve dosya eşlemelerini kontrol edin. Fazla hedef anahtarları paydaya girmez. **Kaynakla aynı** durumu tamamlanma hesabına girebilir. Marka adı gibi bilinçli kullanımları ayrıca gözden geçirin.

<a id="tablo"></a>

### 10.3 CSV veya TSV ile çevirileri geri alın

1. **Raporlar → CSV matrisi** ile çalışacağınız dil çiftinin tablosunu alın.
2. Hesap tablosunda `Group`, `Key` ve kaynak sütunlarını koruyun. Yalnızca hedef dil sütunundaki değerleri düzenleyin. Dil kodlarını değiştirmeyin.
3. UTF-8 olarak CSV veya TSV biçiminde kaydedin. Sütunların doğru ayrıldığını kontrol edin.
4. Aynı projeyi ve dil çiftini açın. Bekleyen taslakları güvenceye alın. Açık değişiklikler varken içe aktarma paneli görünmez.
5. **Çeviriler → CSV / TSV içe aktar** başlığını genişletip dosyayı seçin.
6. Farkları okuyun. Sayı doğruysa taslak ekleme düğmesine basın. Bu düğme İngilizce `Add … drafts` olarak görünebilir.
7. **Geçmiş** ekranından önizleyip [7. bölümdeki](#kayit) kayıt işlemini uygulayın.

Boş bir hedef hücreyi silme komutu olarak kullanmayın. Bilinmeyen veya yinelenen satır, değişmiş kaynak metin ve salt okunur hedef işlemi engelleyebilir. Gerekirse güncel projeden yeni matris alın.

**İlk kez bir dil tablosu açıyorsanız** Projeler ekranındaki **Dosyaları açmadan önce dil eşlemesini değiştir** bölümünü kullanın. Örneğin `Key | ja | tr | -` sırasıyla anahtar, Japonca, Türkçe ve atlanacak bir sütunu belirtir. Bu eşleme, mevcut projeye değişiklik listesi aktarmaktan farklıdır.

<a id="teslim"></a>

### 10.4 Bir dili teslim etmeden önce

1. **Genel bakış** ekranında temel dili doğrulayın. Hedef satırındaki dosya sayısını açıp beklediğiniz grupların bulunduğunu kontrol edin.
2. **Eksik** ve **Boş** listelerini ayrı ayrı gözden geçirin. **Fazla** anahtarların neden bulunduğunu araştırın.
3. **Sorunlar** ekranında değişkenleri ve terimleri kontrol edin. **Bellek** bölümünde bağlamını okuduğunuz geçerli çevirileri işaretleyin.
4. **Geçmiş** ekranında dosya adlarını ve her farkı okuyun. Çalışmanın teslim şekline göre kopya indirin veya klasördeki dosyalara uygulayın.
5. Uyguladıysanız bekleyen çalışmalarınızı saklayın ve klasörü yeniden tarayın. Kopya teslim ediyorsanız indirdiğiniz dosyayı ayrı bir deneme klasöründe kaynakla birlikte açın.
6. **Raporlar** ekranında doğru dil çiftini kontrol edin. Raporun taslak sayısına bakın. Henüz uygulanmamış düzenlemeleri teslim edilmiş gibi raporlamayın.
7. Paylaşacağınız dosyaları açıp adlarını, proje bilgilerini ve içeriklerini kontrol edin. Bir sonraki dil için hedefi değiştirerek tekrarlayın.

<a id="ayarlar"></a>

## 11. Ayarlar ve tuşlar

| Menü yolu | İşlev |
| --- | --- |
| Ayarlar → Genel → Arayüz dili | Menülerin dilini değiştirir. 14 seçenek vardır. Sekiz dilde bazı alanlar İngilizce kalabilir. |
| Ayarlar → Genel → Varsayılan kaynak dili | Bir sonraki proje açılışında tercih edilen kaynak dili belirler. Açık projede Genel bakıştan değiştirin. |
| Ayarlar → Görünüm | Açık veya koyu temayı seçer. |
| Ayarlar → Kalite kuralları | Açık proje için metin kurallarını ve yoksayılan kayıtları yönetir. |
| Ayarlar → Hakkında | Kurulu sürümü gösterir. 0.1.0 sürümünde otomatik güncelleme kanalı etkin değildir. |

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
| Güncelleme bulunamıyor. | Hakkında ekranındaki bildirimi okuyun. | [GitHub sürümlerini](https://github.com/rhecanyx/visuaL10n/releases) kontrol edin. Daha yeni uyumlu bir sürüm varsa çalışmanızı kaydedin, uygulamadan çıkın ve yeni paketi elle kurun. |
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

[Ürün sayfasına dönün](rhecanyx.md#nedir) · [Dosya ve çeviri sorularını inceleyin](rhecanyx.md#sss)

<a id="kaynaktan"></a>

## Ek · Kaynak koddan Mac uygulamasını hazırlama

Bu adımlar elinde proje kaynak kodu bulunan kullanıcılar içindir. Uygulamayı açabiliyorsanız [ilk çalıştırma bölümüne](#ilk-acilis) geçin.

1. Node.js 24, npm, Rust ve [macOS için Tauri ön koşullarını](https://v2.tauri.app/start/prerequisites/) hazırlayın.
2. Aynı test uygulaması açıksa kapatın. Terminal’de projenin `package.json` dosyasını içeren klasörüne geçin.
3. Aşağıdaki iki komutu sırayla çalıştırın. İkinci komuta geçmeden önce ilkinin başarıyla tamamlandığını kontrol edin.

```sh
npm ci
npm run desktop:mac-test
```

4. Finder’da proje klasörü içinden **src-tauri → target → qa** yolunu açın. **VisuaL10n Test.app** dosyasına çift tıklayın.
5. **Projeler** ekranını gördüğünüzde [örnek uygulamaya](#ilk-uygulama) geçin. Bu yerel paket için geliştirme sunucusunu açık bırakmanız gerekmez. Paket dağıtım imzası içermez.

### Geliştirme seçenekleri

- `npm run desktop:qa` aynı klasörde **VisuaL10n QA4.app** adlı hata ayıklama paketini hazırlar.
- `npm run desktop:live` ile canlı önizleme için kendi Vite sunucunuzun 1420 portunda hazır olduğunu doğrulayın. **VisuaL10n Dev.app** paketini açın. Rust kodu değişirse uygulamayı kapatıp komutu yeniden çalıştırın. İşiniz bitince uygulamadan çıkıp Terminal’de Ctrl+C ile sunucuyu durdurun.

<!-- PUBLIC:GUIDE:END -->
