<!-- PUBLIC:PRODUCT:START -->
# Mac’te çeviri dosyalarını karşılaştırın, eksik anahtarları bulun

**VisuaL10n**, Rhecanyx’in macOS için geliştirdiği bir yazılım yerelleştirme editörüdür. Projenizin dil klasörünü açın, karşılaştırmak istediğiniz temel dili seçin. Hangi cümlenin hangi dillerde eksik olduğunu görün, desteklenen dosyalarda çeviriyi düzenleyin ve kaydetmeden önce değişiklikleri inceleyin.

[Apple Silicon Mac için VisuaL10n 0.1.0’ı indirin (ZIP)](https://github.com/rhecanyx/visuaL10n/releases/download/v0.1.0/VisuaL10n-0.1.0-mac-arm64.zip) · [Sürüm notları ve SHA-256 dosyası](https://github.com/rhecanyx/visuaL10n/releases/tag/v0.1.0)

[Örnek karşılaştırmayı görün](#ornek) · [İlk projenizi açın](using.md#ilk-uygulama) · [Desteklenen dosyaları inceleyin](#bicimler)

**macOS · Apple Silicon · MIT lisansı · Yerel dosyalarla çalışma · Hesapsız karşılaştırma**

Uygulama Developer ID ile imzalanmış ve Apple noter onayı almıştır. Bu sürüm Apple Silicon işlemcili Mac’lerde çalışır. Güncellemeler elle kurulur.

<a id="nedir"></a>

## VisuaL10n ne işe yarar?

Bir uygulamaya “Değişiklikleri kaydet” düğmesi eklediniz. Türkçe metin hazır. Diğer dört dilde bu düğmenin karşılığı var mı? Çevirilerden birinde kullanıcı adını gösteren `{name}` silinmiş mi? VisuaL10n bu soruları tek bir proje üzerinden yanıtlamanıza yardımcı olur.

Yazılımın bir cümleyi bulmak için kullandığı ada **anahtar** denir. Örneğin `save` anahtarının Türkçe değeri “Kaydet”, İngilizce değeri “Save” olabilir. VisuaL10n aynı anahtarı farklı dillerde yan yana getirir. Satır sırası değişse de hangi metinlerin birbiriyle eşleştiğini görebilirsiniz.

### Projemdeki tüm dilleri nasıl kontrol ederim?

[Proje türünüze göre dil klasörünü bulun](using.md#proje-dilleri). İster Laravel’de PHP dosyaları, ister React Native ve Expo’da JSON sözlükleri kullanın, önce aynı ekrana ait metinleri eşleştirin. Örneğin ödeme ekranındaki “İptal” düğmesi Türkçede eksikse, temel dildeki cümleyi ve eksik olduğu dilleri bir arada görebilirsiniz.

**Çeviri kontrolü** sırasında dolu görünen satırlara da bakın. “Merhaba” doğru yazılmış olabilir ama “Merhaba {name}” içindeki değişken silindiyse kullanıcı adı ekranda görünmez. VisuaL10n bu tür yapısal farkları bulmanıza yardım eder. Anlamı ve üslubu değerlendirirken cümleyi kullanıldığı ekranda okuyun.

**React Native’de otomatik çeviri arıyorsanız** önce [örnek i18next projesinde eksik anahtarı bulun](using.md#react-native). Dil dosyalarını otomatik denetlemek, metin önerisi almak ve telefonun diline göre ekranı değiştirmek farklı işlemlerdir. [Hangi adımı otomatikleştirebileceğinizi inceleyin](using.md#otomatik-kontrol).

### Bir klasörden incelenmiş çeviriye

1. **Klasörü açın.** Projeler ekranından `lang`, `locales` veya dillerin ortak üst klasörünü seçip tarayın. Dosya adı dili göstermiyorsa dili ve grubu kendiniz atayın.
2. **Temel dili seçin.** Genel bakış ekranında ürününüzün en güncel dilini seçin. Diğer dillerin eksik, boş ve fazla anahtarlarını aynı tabloda görün.
3. **Eksik metne gidin.** Bir dilin eksik sayısını seçerek o dildeki işleri listeleyin. Belirli bir cümleyi arıyorsanız Eksik anahtarlar listesinden hedef dile geçin.
4. **Çeviriyi hazırlayın.** Hedef yazılabiliyorsa metni düzenleyip taslağa ekleyin. Sorunlar ekranında değişkenleri, terimleri ve karakter sınırını kontrol edin.
5. **Sonucu inceleyin.** Geçmiş ekranında önceki ve yeni metni okuyun. İncelenmiş bir kopya alın veya klasörde seçtiğiniz dosyalara uygulamayı onaylayın.

[Adım adım kullanım kılavuzu](using.md) · [Sık sorulan sorular](#sss)

<a id="ornek"></a>

## Bir dil klasörünü beş dilde karşılaştırma örneği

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

**Örnek veri.** Tüm dosyalar aynı gruptadır. Diğer dillerdeki anahtarlar İngilizcede de vardır. Türkçedeki 95 anahtarın hepsi İspanyolcada bulunur. Mevcut değerler dolu.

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

Satırdaki **es** düğmesine tıkladığınızda yalnızca bu satırın karşılaştırması açılır. Temel dili İspanyolcaya değiştirirseniz, bu örnekte Türkçedeki 95 anahtarın tamamı İspanyolcada da bulunduğu için Türkçede 4 eksik kalır. İngilizcede ise İspanyolca dosyada bulunmayan 1 fazla anahtar görünür. Temel dili değiştirmek dosyalara yazmaz.

### İki dosyada da 100 anahtar varsa çeviri tamam mı?

İki dosyanın toplamı aynı olsa da içerikleri farklı olabilir. Türkçe dosyada `cart.pay` eksik, eski `cart.continue` anahtarı hâlâ duruyor olabilir. VisuaL10n aynı dosya grubundaki anahtarları eşleştirir. Bu durumda bir eksik ve bir fazla gösterir.

| Durum | Anlamı | İzlenecek adım |
| --- | --- | --- |
| Eksik | Temel dildeki anahtar hedefte bulunmuyor. | Kaynak cümleyi açın. Hedef biçim izin veriyorsa taslak oluşturun. |
| Boş | Anahtar iki dilde de var. Hedef metin boş veya yalnızca boşluk içeriyor. | Mevcut hedef değerini doldurun. |
| Fazla | Anahtar hedefte var, temel dilde bulunmuyor. | Temel dilin güncel olduğunu ve anahtarın kullanılıp kullanılmadığını inceleyin. |
| Yer tutucu uyuşmazlığı | Örneğin `{name}` kaynakta var ama çeviride kaybolmuş. | Değişkeni yazıldığı biçimde geri ekleyin. |

Anahtar sayısı, çeviri birimlerinin sayısıdır. Bir cümledeki sözcük sayısını veya çevirinin dilsel doğruluğunu göstermez. Aynı anahtar iki farklı dosya grubunda kullanılıyorsa iki ayrı kayıt olarak değerlendirilir.

<a id="kimler"></a>

## VisuaL10n’ı kimler kullanabilir?

### Uygulama geliştiricileri

Bir ekrana yeni metin ekledikten sonra ilgili dil klasörünü tarayın. Eksik dilleri listeleyin. Sorunlu satırı anahtar adıyla bulup kaynak ve hedefi karşılaştırın. Kaynak koddaki kullanım yerlerini incelemek isterseniz proje kökünü açıp referans taramasını etkinleştirin.

### Çevirmenler ve yerelleştirme ekipleri

Kaynak cümleyi hedef metnin yanında okuyun. Tekrarlanan ifadeler için çeviri belleğindeki eşleşmelere bakın. Ürüne özgü terimleri sözlüğe ekleyin. Teslim öncesi boş metinleri, uzunluk sınırını ve değişkenleri kontrol edin.

### Sürüm hazırlayan ekipler

Bir dilin neden eksik göründüğünü dosya grubu ve anahtar düzeyinde inceleyin. Değişiklikleri kaynaktaki dosyaya uygulamadan önce farkları okuyun. İnceleme için bir CSV matrisi veya rapor paylaşın. Raporu göndermeden önce proje adlarını ve metinleri gözden geçirin.

### Ürün yöneticileri ve kalite ekipleri

Yeni bir özelliğin hangi dillerde yayıma hazır olduğunu değerlendirirken önce boş ve eksik satırları ayırın. Ardından inceleme oranına bakın. Böylece çevirisi beklenen metinleri çevirmene, değişken hatalarını geliştiriciye, onay bekleyenleri dil sorumlusuna yönlendirebilirsiniz.

### Müşterilerine çok dilli projeler teslim eden ajanslar

Her proje için terimleri ve dil eşlemelerini çalışma alanında saklayın. Çevirmene kaynak ve hedef metinleri içeren bir CSV gönderin. Geri gelen tabloda değişen hücreleri taslak olarak inceleyin. Teslimde müşterinin tarayıcıda okuyabileceği bir HTML raporu hazırlayın.

<a id="ozellikler"></a>

## Çeviri dosyalarıyla çalışırken neler yapabilirsiniz?

**Uzun çeviri listelerinde klavyeyle gezinme.** Bir satırdaki düzenleme düğmesine odaklanın. Ok tuşlarıyla satır değiştirin, Home veya End ile listenin başına ya da sonuna gidin. Page Up ve Page Down ile daha hızlı ilerleyin. Düzenleyiciyi Escape ile kapattığınızda aynı satırdan devam edebilirsiniz.

**Dosya çakışmaları.** Kayıtlı bir taslağın önceki değeri diskteki hedefle uyuşmuyorsa VisuaL10n yüklemeyi durdurur. Güncel dosyayı yeniden tarayıp iki metni karşılaştırın. Mac’te eşzamanlı yazımlarda uygulama dosya kilidi kullanır. Harici düzenleyiciler bu kilide uymayabilir.

### Dil klasörünü tanıma

`en.json` ve `tr.json` gibi dosya adlarını, `en/messages.php` ve `tr/messages.php` gibi klasörleri veya `pt_BR.json` ve `zh_Hant_TW.json` gibi bölge ve yazı sistemi kodlarını kullanabilirsiniz. İngilizce dosyası gerekmez. Japonca kaynak ile Türkçe hedef de seçilebilir.

Dosya yalnızca `messages.php` adını taşıyorsa ve bulunduğu yol dili belirtmiyorsa **Dosyaya dil ata** bölümünden dil kodunu ve dosya grubunu girin. Eşlemenin uygulanması için tekrar tarayın. Aynı gruba ait iki dosyayı ilişkilendirirken içeriklerinin aynı işlevi temsil ettiğini kontrol edin.

<a id="bicimler"></a>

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

**Taslağı kaydet** ile yaptığınız değişiklik oturuma eklenir. **Geçmiş** ekranında hedef dosyayı önizleyin. Klasörden açılan yazılabilir dosyalar için uygulama listesini kontrol edip onaylayın. Ayrı bir kopya gerekiyorsa incelenen dosyayı indirin. Yerel disk geçmişinden önceki sürüme dönebilirsiniz. Bir CSV tablosunda farklı gruplar aynı anahtarı kullanıyorsa geçmiş ekranında hangi grubun hangi dilde değiştiğini görebilirsiniz.

### Aynı terimi proje boyunca tutarlı kullanın

Örneğin “Account” için “Hesap” karşılığını sözlüğe ekleyin. Daha önce gözden geçirdiğiniz “Create account” çevirisini bellekte saklayın. Benzer bir cümleyle karşılaştığınızda öneriyi bağlamıyla birlikte değerlendirin. [Sözlük ve belleği kullanın](using.md#araclar).

### Sürüm öncesinde ne kadar iş kaldığını görün

Raporlar ekranında doluluk, tamamlanma ve insan incelemesini ayrı izleyin. Dört kaynaktan üçünün çevirisi dolu olabilir. Bunlardan biri değişken hatası taşıyorsa yalnızca ikisi geçerli sayılır. Böylece yüzde 75 doluluğa karşılık yüzde 50 tamamlanma görürsünüz. [Raporu adım adım okuyun](using.md#oranlar).

<a id="gizlilik"></a>

### Gizlilik ve yerel çalışma

Klasör tarama, karşılaştırma ve düzenleme için hesap veya çevrimiçi çeviri hizmeti gerekmez. Kaydedilen çalışma alanları, son klasör yolları ve dosya yedekleri Mac’te şifrelenmemiş bir SQLite veritabanında tutulur. Dışa aktardığınız raporlar proje bilgisi içerebilir. Ağ kullanan isteğe bağlı işlemleri başlatmadan önce kapsamlarını kontrol edin.

### VisuaL10n hangi dillerde kullanılabilir?

Arayüz için 14 dil seçeneği bulunur. Türkçe, İngilizce, Almanca, Fransızca, İspanyolca ve İtalyanca ana dil paketleridir. Portekizce, Hollandaca, Lehçe, Rusça, Ukraynaca, Japonca, Çince ve Korece kısmi çeviri içerir. Bazı teknik iletiler İngilizce görünebilir. Projenizdeki diller bu seçeneklerle sınırlı değildir.

<a id="sss"></a>

## Çeviri dosyaları hakkında sık sorulan sorular

- [Proje dilleri, mobil uygulamalar ve otomatik çeviri](#sss-projeler)
- [Uygulamamın çevirilerini nasıl kontrol ederim?](#sss-baslangic)
- [Dosyaları bulma ve dilleri eşleme](#sss-klasor)
- [Eksik, boş ve fazla çevirileri yorumlama](#sss-farklar)
- [JSON, PHP, JavaScript ve mobil uygulama dosyaları](#sss-dosya-turleri)
- [Çeviri düzenleme ve kalite kontrolü](#sss-kalite)
- [Kayıt, gizlilik ve geri yükleme](#sss-kaydetme)
- [Ekip çalışması, raporlama ve erişim](#sss-ekip)

<a id="sss-projeler"></a>

### Proje dilleri, mobil uygulamalar ve otomatik çeviri

<a id="soru-proje-dilleri"></a>

#### Proje dillerini tek tek dosya açmadan nasıl kontrol ederim?

Dillerin ortak klasörünü tarayın. Genel bakış’ta en güncel dili temel seçip her dilin eksik, boş ve fazla sayılarını karşılaştırın. Sıfırdan büyük bir sayıyı açarak o dilin iş listesini görebilirsiniz. [Projenize uygun klasörü bulun](using.md#proje-dilleri).

<a id="soru-ceviri-kontrolu"></a>

#### Bir çevirinin doğru olup olmadığını nasıl kontrol ederim?

Yazılım çevirisinde önce eksik metinleri, değişkenleri, terimleri ve uzunluk sınırını denetleyin. Sonra cümleyi ekrandaki bağlamıyla okuyun. “Save” sözcüğünün bir düğmede “Kaydet”, bir kampanyada “Tasarruf et” olması gerekebilir. Dosya denetimi bu anlam kararını tek başına vermez.

<a id="soru-otomatik-react-native"></a>

#### React Native projemde otomatik dil çevirisi nasıl yapabilirim?

Eksik metinleri bulmak için dil dosyalarını tarayın. Metin üretmek istiyorsanız isteğe bağlı sağlayıcı önerilerini inceleyip uygun olanları taslağa alın. VisuaL10n tüm uygulamayı kendiliğinden başka bir dile dönüştürmez. [React Native örneğiyle başlayın](using.md#react-native).

<a id="soru-expo-dil"></a>

#### Expo uygulamam telefonu Türkçe olduğu hâlde neden İngilizce açılıyor?

Önce Türkçe sözlükte aynı anahtarın dolu olup olmadığını kontrol edin. Eksik yoksa uygulamanın seçtiği dili, yüklenen dosyayı ve yedek dili inceleyin. Mac’te temel dili değiştirmek cihazın dil seçimini etkilemez.

<a id="soru-i18next-key"></a>

#### React i18next ekranda neden çeviri yerine anahtar adını gösteriyor?

Sözlükteki anahtarın yazımını ve ad alanını karşılaştırın. Örneğin kodda common:cancel kullanılıyorsa common.json içindeki cancel alanına bakın. Kayıt mevcutsa ilgili sözlüğün ekranda yüklendiğini ayrıca doğrulayın.

<a id="soru-i18next-fallback"></a>

#### Uygulama İngilizceye geri dönüyorsa eksik Türkçe metinleri nasıl bulurum?

Kaynak olarak İngilizceyi seçin. Türkçe satırındaki Eksik ve Boş listelerini ayrı ayrı açın. Yedek dilin ekranda doldurduğu bir alanın Türkçe sözlükte gerçekten bulunup bulunmadığını böylece görebilirsiniz.

<a id="soru-next-intl"></a>

#### Next.js projesinde next-intl için eksik mesajları nasıl bulurum?

Dil başına JSON dosyası kullanıyorsanız messages klasörünü açın. Temel dili seçip hedefin eksik listesini inceleyin. İç içe bir kayıtta üst alanı da kontrol edin. Çalışma anında sunucudan gelen mesajları önce bir dosyaya aktarmanız gerekir.

<a id="soru-vue-nuxt"></a>

#### Vue I18n veya Nuxt projesinde kullanılmayan çevirileri nasıl kontrol ederim?

Proje kökünü kaynak referanslarıyla tarayın. Kaynak taraması ekranında anahtarı arayıp çağrının dosyasını ve satırını inceleyin. Değişkenle oluşturulan anahtarlar için yalnızca sabit bir önek görülebilir. Silmeden önce çalışma anındaki değerleri kontrol edin.

<a id="soru-sabit-metin"></a>

#### Kod içine yazılmış bütün cümleleri otomatik olarak dil dosyasına çıkarabilir miyim?

Kaynak taraması desteklenen çeviri çağrılarındaki anahtarları bulur. Bileşene doğrudan yazılmış her metni çıkarıp çağrılara dönüştürmez. Ekibiniz önce bu metinlere anahtar verip sözlüğe ekleyebilir, ardından dillerin eksiklerini karşılaştırabilirsiniz.

<a id="soru-mobil-ceviri"></a>

#### Android ve iOS uygulamamın çevirilerini aynı şekilde denetleyebilir miyim?

Android kaynak klasörlerini ve Apple kataloğunu kendi biçimlerinde açıp her projede temel dili seçebilirsiniz. Platformlarda farklı anahtarlar kullanıyorsanız önce hangi kayıtların aynı ekranı temsil ettiğini belirleyin. Dosyalar birbirine otomatik dönüştürülmez.

<a id="soru-dil-ekleme"></a>

#### Bir mobil uygulamaya yeni dil ekledim. Yayından önce neyi kontrol etmeliyim?

Yeni dilin tüm dosya gruplarında göründüğünü kontrol edin. Eksik, boş, değişken hatası ve uzun metin listelerini inceleyin. Ardından gerçek cihazda metnin düğmelere sığdığını ve sayıların doğru çoğul biçimini kullandığını deneyin. [Teslim listesini açın](using.md#teslim).

<a id="soru-json-fark"></a>

#### JSON karşılaştırma aracı iki dosyanın tamamını farklı gösteriyor. Sadece eksik alanları nasıl görürüm?

Dillerdeki metinlerin farklı olması beklenir. Alan adlarına göre karşılaştırmak için iki dosyaya aynı grubu verin ve hedef dilde Eksik sayısını açın. Yalnızca hedefte bulunan eski alanlar Fazla altında görünür.

<a id="soru-ci-dil"></a>

#### Çeviri dosyalarındaki hataları GitHub Actions veya CI sırasında yakalayabilir miyim?

Apple Silicon macOS çalıştırıcısında kurulu uygulamanın validate komutunu kullanabilirsiniz. Eksik anahtar denetimini iki örnek dosyayla doğrulayın. Kendi iş akışınıza eklerken uygulama yolunu ve hata eşiğini belirleyin. [Terminal örneğini inceleyin](using.md#otomatik-kontrol).

<a id="soru-ceviri-degisti"></a>

#### Kaynak cümle değişti ama anahtar aynı kaldı. Eksik çeviri listesi bunu gösterir mi?

Hedef alan hâlâ varsa anahtar eksik sayılmaz. Git farkından değişen kaynak cümleleri bulun. Karşılaştır ekranında hedefleri yeniden okuyun. Eski çeviri anlamını kaybetmiş olsa bile tüm değişkenleri koruyor olabilir.

<a id="sss-baslangic"></a>

### Uygulamamın çevirilerini nasıl kontrol ederim?

<a id="soru-macte-tum-dil-dosyalarimi-tek-seferde-karsilastiran-bir-arac-var-mi"></a>

#### Mac’te tüm dil dosyalarımı tek seferde karşılaştıran bir araç var mı?

VisuaL10n’da **Projeler → Klasör seç** ile dillerin ortak üst klasörünü açıp tarayın. **Genel bakış → Tüm diller** her dilin anahtar, eksik, boş ve fazla sayılarını bir arada gösterir.

<a id="soru-bir-yazilimin-cevirisini-kontrol-etmek-icin-kod-bilmem-gerekiyor-mu"></a>

#### Bir yazılımın çevirisini kontrol etmek için kod bilmem gerekiyor mu?

Hazır dosyaları karşılaştırmak ve metin düzenlemek için kod yazmanız gerekmez. Çevirirken anahtar adını ve `{count}` gibi değişkenleri koruyun. İlk denemeyi [iki küçük JSON dosyasıyla](using.md#ilk-uygulama) yapabilirsiniz.

<a id="soru-i18n-ve-l10n-ne-demek-bu-arac-hangi-asamada-kullanilir"></a>

#### i18n ve L10n ne demek, bu araç hangi aşamada kullanılır?

i18n, yazılımı farklı dillere ve bölgelere uyarlanabilir biçimde hazırlama işidir. L10n, yazılımı belirli bir dil ve bölge için uyarlamayı ifade eder. VisuaL10n, metinler dil dosyalarına ayrıldığında bunları karşılaştırmanıza ve incelemenize yardımcı olur.

<a id="soru-bir-internet-sitesindeki-cevrilmemis-cumleleri-url-girerek-bulabilir-miyim"></a>

#### Bir internet sitesindeki çevrilmemiş cümleleri URL girerek bulabilir miyim?

VisuaL10n proje dosyalarıyla çalışır. Web sitenizin dil dosyalarını Mac’inizde açın. Yalnızca sayfa adresini kullanarak sitenin tamamını taramaz.

<a id="soru-word-pdf-veya-bir-fotograftaki-metni-cevirebilir-miyim"></a>

#### Word, PDF veya bir fotoğraftaki metni çevirebilir miyim?

VisuaL10n yazılım metinlerini anahtarlarıyla eşleştirir. Belge çevirisi ve görselden metin tanıma için tasarlanmamıştır. [Dosya tablosundan](#bicimler) proje biçiminizi kontrol edin.

<a id="soru-tek-bir-dil-dosyam-varsa-ne-yapabilirim"></a>

#### Tek bir dil dosyam varsa ne yapabilirim?

Dosyanın tanınan dilini, biçimini ve anahtarlarını inceleyebilirsiniz. Eksik çevirileri hesaplamak için ikinci bir dil gerekir. İki dil aynı desteklenen tabloda da yer alabilir.

<a id="soru-yeni-bir-dili-projeye-eklerken-nereden-baslamaliyim"></a>

#### Yeni bir dili projeye eklerken nereden başlamalıyım?

Projenizin adlandırma düzenine uygun hedef dosyayı hazırlayın. Örneğin standart JSON için `fr.json` dosyasına geçerli bir boş nesne olan `{}` yazabilirsiniz. Klasörü tarayıp Fransızcanın tanındığını kontrol edin. Hedef listede görünmüyorsa dosya grubunu ve dil atamasını inceleyin.

<a id="soru-arayuzu-turkce-kullanirken-almancadan-fransizcaya-ceviri-yapabilir-miyim"></a>

#### Arayüzü Türkçe kullanırken Almancadan Fransızcaya çeviri yapabilir miyim?

Evet. **Ayarlar → Genel → Arayüz dili** menüleri belirler. Projeyi açınca kaynak olarak `de`, hedef olarak `fr` seçin. Bu seçimler birbirinden bağımsızdır.

<a id="sss-klasor"></a>

### Dosyaları bulma ve dilleri eşleme

<a id="soru-dil-dosyalarim-en-json-veya-tr-json-adini-tasimiyor-yine-de-bulunur-mu"></a>

#### Dil dosyalarım en.json veya tr.json adını taşımıyor. Yine de bulunur mu?

Dil bilgisi dosyanın klasöründe de olabilir. Örneğin `tr/messages.php` yolunda dil Türkçedir. Yol yeterli bilgi vermiyorsa **Dosyaya dil ata** ile dosyayı, dil kodunu ve grubu seçip yeniden tarayın.

<a id="soru-lang-klasorunu-mu-projenin-tamamini-mi-secmeliyim"></a>

#### lang klasörünü mü, projenin tamamını mı seçmeliyim?

Çeviriler için tüm dilleri içeren en dar ortak klasörü seçin. Kaynak kodundaki kullanımları da incelemek istiyorsanız kodu ve çevirileri içeren proje kökünü seçip kaynak referanslarını etkinleştirin.

<a id="soru-laravelde-auth-php-ile-messages-php-icindeki-ayni-anahtar-karisir-mi"></a>

#### Laravel’de auth.php ile messages.php içindeki aynı anahtar karışır mı?

Ayrı dosya gruplarındaki `title` anahtarları bağımsız değerlendirilir. `en/auth.php` ile `tr/auth.php` bir grupta, `messages.php` dosyaları kendi gruplarında olmalıdır. Elle eşleme yaptıysanız grup adlarını kontrol edin.

<a id="soru-ayni-isimli-dosyalari-farkli-klasorlerden-nasil-acarim"></a>

#### Aynı isimli dosyaları farklı klasörlerden nasıl açarım?

Ortak üst klasörü tarayın. Böylece `en/common.json` ile `tr/common.json` dosyalarının göreli yolları korunur. Tek tek seçimde dosya adı dil bilgisini taşımıyorsa hangi dilin hangisi olduğu belirsizleşebilir.

<a id="soru-bir-dosyanin-dili-yanlis-algilandi-dosyanin-adini-degistirmem-gerekir-mi"></a>

#### Bir dosyanın dili yanlış algılandı. Dosyanın adını değiştirmem gerekir mi?

Projeler’de dosya eşlemelerini açın. Göreli yol, doğru dil kodu ve grup adını girip yeniden tarayın. [Elle eşleme örneğinde](using.md#esleme) aynı gruba bağlanan iki farklı dosya adı bulunur.

<a id="soru-brezilya-portekizcesi-ile-portekiz-portekizcesini-ayri-izleyebilir-miyim"></a>

#### Brezilya Portekizcesi ile Portekiz Portekizcesini ayrı izleyebilir miyim?

Bölge bilgisi taşıyan `pt-BR` ve `pt-PT` kodlarını kullanın. Taramadan sonra Genel bakış ekranında iki ayrı satır gördüğünüzü doğrulayın. Yalnızca `pt` olarak atanan bir dosya bu ayrımı taşımaz.

<a id="soru-klasordeki-bazi-dosyalar-neden-listede-yok"></a>

#### Klasördeki bazı dosyalar neden listede yok?

Tarama uyarılarını, desteklenen uzantıları, dosya boyutunu ve dil atamalarını kontrol edin. Gizli dizinler, yok sayılan yollar ve sembolik bağlantılar tarama dışında kalabilir. Bir dil atanmamışsa önce Projeler’e bakın.

<a id="soru-buyuk-bir-depoda-tarama-sinirina-ulasirsam-ne-yapmaliyim"></a>

#### Büyük bir depoda tarama sınırına ulaşırsam ne yapmalıyım?

Klasör taramasında dosya başına 2 MiB, toplam 64 MiB ve 1.000 dosya sınırını dikkate alın. Önce yalnızca dil klasörünü açın. Gerekirse uygulamayı modüllere ayırıp her seferinde aynı modülün bütün dillerini birlikte seçin.

<a id="soru-bir-moduldeki-eksik-cevirileri-nasil-listelerim"></a>

#### Yalnızca ödeme veya ayarlar modülündeki eksik çevirileri nasıl listelerim?

Genel bakış ekranında hedef dilin **Eksik** sayısını açın. Karşılaştır ekranında **Dosya grubu** listesinden ilgili modülü seçin. Sonuçta başka ekranlara ait anahtarlar görünüyorsa dosyaların grup eşlemelerini kontrol edin.

<a id="sss-farklar"></a>

### Eksik, boş ve fazla çevirileri yorumlama

<a id="soru-ingilizcede-100-turkcede-95-anahtar-var-hangi-bes-ceviri-eksik"></a>

#### İngilizcede 100, Türkçede 95 anahtar var. Hangi beş çeviri eksik?

İngilizceyi temel yapıp Türkçe satırındaki **Eksik** sayısını seçin. Türkçedeki 95 anahtarın tamamı İngilizcede varsa beş eksik görürsünüz. İki anahtar yalnızca Türkçedeyse eksik sayısı yediye çıkar.

<a id="soru-iki-json-dosyasinin-satir-sirasi-farkliysa-karsilastirma-bozulur-mu"></a>

#### İki JSON dosyasının satır sırası farklıysa karşılaştırma bozulur mu?

Nesne alanları grup ve anahtar yoluyla eşleştirilir. Alanların sırası değişebilir. Dizilerde ise eleman konumu yolun parçası olabildiğinden yeniden sıralanan listeleri ayrıca inceleyin.

<a id="soru-butun-dillerde-anahtar-sayisi-ayniysa-ceviri-tamam-mi"></a>

#### Bütün dillerde anahtar sayısı aynıysa çeviri tamam mı?

Hayır. Bir dilde eski bir anahtar kalmış, yeni bir anahtar eksik olabilir. Ayrıca boş bir değer de anahtar toplamına girer. Eksik, boş ve fazla sütunlarını birlikte okuyun.

<a id="soru-turkcede-olup-ingilizcede-olmayan-metinleri-nasil-listelerim"></a>

#### Türkçede olup İngilizcede olmayan metinleri nasıl listelerim?

Türkçeyi temel yapın ve İngilizce satırındaki **Eksik** sayısını seçin. Ters yönden bakmak isterseniz İngilizceyi temel yapıp Türkçedeki fazlaları inceleyin.

<a id="soru-ispanyolcayi-temel-dil-yaparsam-dosyalarin-icerigi-degisir-mi"></a>

#### İspanyolcayı temel dil yaparsam dosyaların içeriği değişir mi?

Temel dil seçimi karşılaştırma yönünü değiştirir. İspanyolcada bulunmayan bir İngilizce anahtar bu yönde İngilizce için fazla görünebilir. Bu işlem diske yazmaz.

<a id="soru-bir-cumlenin-hangi-dillerde-eksik-oldugunu-tek-tek-dil-secmeden-nasil-gorurum"></a>

#### Bir cümlenin hangi dillerde eksik olduğunu tek tek dil seçmeden nasıl görürüm?

**Genel bakış → Eksik anahtarlar** altında kaynak cümleyi bulun. Altındaki dil düğmeleri anahtarın bulunmadığı dilleri gösterir. Birine tıklayarak ilgili hedefi açın.

<a id="soru-eksik-anahtarlar-listesinde-neden-dil-sayaclarinin-toplamindan-daha-az-satir-var"></a>

#### Eksik anahtarlar listesinde neden dil sayaçlarının toplamından daha az satır var?

Aynı gruptaki bir anahtar üç hedef dilde eksikse birleşik listede bir satır ve üç dil düğmesi görünür. Dil tablosunda ise bu üç dilin her birinde bir eksik sayılır.

<a id="soru-bos-ceviri-ile-eksik-ceviri-arasinda-ne-fark-var"></a>

#### Boş çeviri ile eksik çeviri arasında ne fark var?

Hedefte `save` alanı hiç yoksa eksiktir. Alan varsa ve değeri `""` veya yalnızca boşluksa boştur. Boş değeri düzeltmek mevcut bir metin alanını doldurmayı, eksik anahtar ise yeni bir alan eklemeyi gerektirebilir.

<a id="soru-fazla-anahtarlari-topluca-silmek-guvenli-mi"></a>

#### Fazla anahtarları topluca silmek güvenli mi?

Önce temel dilin güncel olduğundan emin olun. Bölgesel bir özellik yalnızca tek dilde kullanılıyor olabilir. Kaynak taramasını, dinamik çağrıları ve Git geçmişini incelemeden silme kararı vermeyin.

<a id="soru-karsilastirma-sonucu-kac-kelime-cevrilecegini-gosterir-mi"></a>

#### Karşılaştırma sonucu kaç kelime çevrileceğini gösterir mi?

Tablo anahtarları sayar. Bir düğme etiketi ve çok cümleli bir yardım metni birer anahtar olabilir. Kelime bazlı iş tahmini için dışa aktardığınız metinleri ayrıca sayın.

<a id="sss-dosya-turleri"></a>

### JSON, PHP, JavaScript ve mobil uygulama dosyaları

<a id="soru-bir-json-dosyasiyla-bir-javascript-dil-dosyasini-karsilastirabilir-miyim"></a>

#### Bir JSON dosyasıyla bir JavaScript dil dosyasını karşılaştırabilir miyim?

Evet. `en.json` ile statik nesne dışa aktaran `tr.js` aynı grupta karşılaştırılabilir. JavaScript sözlüğü salt okunur açılır. Gerekli değişikliği kod editöründe yapıp klasörü yeniden tarayın.

<a id="soru-react-veya-vue-projemdeki-typescript-cevirileri-nasil-incelerim"></a>

#### React veya Vue projemdeki TypeScript çevirileri nasıl incelerim?

Statik dil sözlüklerinin bulunduğu klasörü açın. TypeScript sözlükleri salt okunur incelenir. Fonksiyonla üretilen metinler veya çalışma anında yüklenen değerler için projedeki gerçek veri kaynağını kontrol edin.

<a id="soru-php-dil-dosyalarini-acmak-icin-yerel-sunucu-calistirmali-miyim"></a>

#### PHP dil dosyalarını açmak için yerel sunucu çalıştırmalı mıyım?

Sabit bir dizi döndüren PHP dil dosyalarını incelemek için sunucu başlatmanız gerekmez. VisuaL10n proje kodunu çalıştırmadan desteklenen değerleri okur. Fonksiyon çağrılarıyla üretilen sözlükleri çözümlemez.

<a id="soru-json-icinde-hem-noktali-anahtar-hem-ic-ice-nesne-varsa-ne-olur"></a>

#### JSON içinde hem noktalı anahtar hem iç içe nesne varsa ne olur?

Tek alan adı olan `"menu.save"` ile `menu` nesnesinin altındaki `save` farklı yapılardır. İlgili satırı seçerken kaynağı ve grubu karşılaştırın. Yazmadan önce önizlemede değişen alanı kontrol edin.

<a id="soru-json5-duzenlerken-yorumlarim-ve-tek-tirnaklarim-korunur-mu"></a>

#### JSON5 düzenlerken yorumlarım ve tek tırnaklarım korunur mu?

Desteklenen metin değişikliklerinde editör seçilen değeri günceller ve mevcut tırnak biçimini korur. Özel kaçış veya karmaşık yapı kullanan dosyalarda Geçmiş ekranında farkı okuyup gerekirse önce ayrı kopya alın.

<a id="soru-yaml-dosyasindaki-bir-ceviri-neden-kilitli-gorunuyor"></a>

#### YAML dosyasındaki bir çeviri neden kilitli görünüyor?

Bir YAML değeri başka alanlarla paylaşılabilir veya karmaşık bir yapının parçası olabilir. **Genel bakış → Biçim profilleri** altında düzenleme durumunu inceleyin. Kilitli değeri kaynak dosyasında düzenleyip yeniden tarayın.

<a id="soru-android-strings-xml-dosyalarinda-cevrilmemis-metinleri-nasil-bulurum"></a>

#### Android strings.xml dosyalarında çevrilmemiş metinleri nasıl bulurum?

Kaynak ve bölgesel `values` klasörlerini içeren ortak dizini tarayın. Dil ve grup eşlemelerini doğrulayıp hedef dilin eksiklerini açın. Dizi öğeleri ve çoğul biçimlerde ilgili öğeyi önizlemede ayrıca kontrol edin.

<a id="soru-ios-uygulamamin-string-catalog-dosyasini-inceleyebilir-miyim"></a>

#### iOS uygulamamın String Catalog dosyasını inceleyebilir miyim?

VisuaL10n, Apple `.xcstrings`, `.strings` ve `.stringsdict` biçimlerinde desteklenen metinleri okur. Aynı metnin cihaz ve çoğul varyasyonları farklı kayıtlar olabilir. Düzenleme öncesinde dili ve varyasyonu kontrol edin.

<a id="soru-flutter-arb-dosyalarindaki-aciklamalar-ceviriye-karisir-mi"></a>

#### Flutter ARB dosyalarındaki açıklamalar çeviriye karışır mı?

ARB mesajları ve üst verileri ayrı ele alınır. Örneğin `welcome` mesajının hedef metnini düzenlerken `@welcome` açıklamasının değişmediğini önizlemede kontrol edebilirsiniz.

<a id="soru-gettext-po-ile-pot-dosyasini-nasil-karsilastiririm"></a>

#### Gettext PO ile POT dosyasını nasıl karşılaştırırım?

POT dosyasını kaynak şablon, PO dosyasını hedef olarak açın. Bağlamı ve çoğul biçimleri kontrol edin. POT salt okunur kalır. İnceleme işareti taşıyan PO kayıtlarını ayrıca okuyun.

<a id="soru-java-properties-dosyasinda-bosluklu-anahtarlar-ve-unicode-kacislari-okunur-mu"></a>

#### Java Properties dosyasında boşluklu anahtarlar ve Unicode kaçışları okunur mu?

Desteklenen Properties dosyalarında kaçışlı boşluklar, Unicode kaçışları ve devam satırları okunur. Çok satırlı bir değeri değiştirdiğinizde yazım tek satıra dönüşebilir. Özgün düzen önemliyse farkı inceleyin.

<a id="soru-xliff-resx-veya-qt-cevirilerinde-her-alani-duzenleyebilir-miyim"></a>

#### XLIFF, RESX veya Qt çevirilerinde her alanı düzenleyebilir miyim?

Düzenleme izni hedef alanın yapısına bağlıdır. XLIFF segmentlerini ve satır içi etiketleri kontrol edin. RESX içindeki ikili kaynaklar çeviri metni sayılmaz. Qt TS ile TypeScript sözlüğü aynı uzantıyı kullanabildiği için biçim profiline bakın.

<a id="soru-utf-16-kaydederken-turkce-karakterler-ve-emoji-bozulur-mu"></a>

#### UTF-16 kaydederken Türkçe karakterler ve emoji bozulur mu?

UTF-8 ve bayt sırası işaretli UTF-16 LE veya BE dosyaları desteklenir. İlk kullanımda incelenmiş kopyayı açıp özel karakterleri gözden geçirin. Geçersiz kodlama uyarısında özgün dosyanın bir kopyasını uygun kodlamaya dönüştürün.

<a id="sss-kalite"></a>

### Çeviri düzenleme ve kalite kontrolü

<a id="soru-ceviride-kaybolan-degiskenleri-nasil-bulurum"></a>

#### Çeviride kaybolan değişkenleri nasıl bulurum?

**Sorunlar** ekranında kaynak ve hedefi karşılaştırın. Örneğin `Hello {name}` için `Merhaba` yazılmışsa hedefe `{name}` ekleyin. Düzeltilmiş metni taslak olarak kaydedip durumu tekrar inceleyin.

<a id="soru-bir-dugme-metninin-belirli-karakter-sayisini-asmasini-nasil-engellerim"></a>

#### Bir düğme metninin belirli karakter sayısını aşmasını nasıl engellerim?

**Ayarlar → Kalite kuralları → Karakter sınırı** alanında proje için üst sınır belirleyin. Uzun metinleri Sorunlar ekranında inceleyin. Görsel genişlik yazı tipine de bağlı olduğundan düğmeyi kendi uygulamanızda kontrol edin.

<a id="soru-noktalama-ve-fazladan-bosluk-farklarini-nasil-yakalarim"></a>

#### Noktalama ve fazladan boşluk farklarını nasıl yakalarım?

Kalite kurallarında baştaki ve sondaki boşlukları koruma ile son noktalama eşleştirmesini etkinleştirin. Dilin yazım kurallarının farklı olduğu örnekleri tek tek değerlendirin.

<a id="soru-ayni-urun-teriminin-her-yerde-ayni-cevrilmesini-nasil-saglarim"></a>

#### Aynı ürün teriminin her yerde aynı çevrilmesini nasıl sağlarım?

**Sözlük** ekranına kaynak terimi ve tercih ettiğiniz karşılığı ekleyin. Örneğin “Workspace” için “Çalışma alanı” belirleyin. Yeni bulguları okuyarak bağlama uygun karşılığı seçin.

<a id="soru-ceviri-bellegi-ile-terim-sozlugu-arasindaki-fark-nedir"></a>

#### Çeviri belleği ile terim sözlüğü arasındaki fark nedir?

Sözlük bir kelime veya ifade için tercih edilen karşılığı belirtir. Bellek daha önce gözden geçirilmiş kaynak ve hedef metin çiftlerini saklar. Bir bellek eşleşmesini kullanmadan önce yeni cümlenin bağlamını okuyun.

<a id="soru-marka-adi-iki-dilde-de-ayni-kaliyorsa-ne-yapmaliyim"></a>

#### Marka adı iki dilde de aynı kalıyorsa ne yapmalıyım?

Kaynakla aynı metin uyarısını bağlama göre değerlendirin. Marka adı bilinçli olarak korunuyorsa Sorunlar ekranında gerekçeli bir istisna ekleyebilirsiniz. İstisna çeviriyi insan tarafından incelenmiş olarak işaretlemez.

<a id="soru-cogul-metinlerde-sadece-sayiyi-korumak-yeterli-mi"></a>

#### Çoğul metinlerde sadece sayıyı korumak yeterli mi?

ICU mesajlarında değişkene ek olarak `plural`, `select` veya `selectordinal` dalları da anlam taşır. Hedef dilin gerektirdiği biçimleri ve `other` dalını gözden geçirin. Sonucu farklı sayılarla uygulamanızda deneyin.

<a id="soru-kullanilmayan-ceviri-anahtarlarini-otomatik-bulabilir-miyim"></a>

#### Kullanılmayan çeviri anahtarlarını otomatik bulabilir miyim?

Kaynak referanslarıyla tarama yaptıktan sonra **Kaynak taraması → Kullanılmayan adaylar** listesini açın. Dinamik üretilen anahtarlar gözden kaçabileceğinden listeyi silme öncesi inceleme için kullanın.

<a id="soru-bir-anahtarin-hangi-dosyada-ve-satirda-kullanildigini-nasil-gorurum"></a>

#### Bir anahtarın hangi dosyada ve satırda kullanıldığını nasıl görürüm?

Kod klasörünü de içeren proje kökünü seçin. Kaynak referanslarını dahil edip tarayın. **Kaynak taraması → Referansları filtrele** alanına anahtarı yazın. Sonuçtaki yolu ve satırı kod editörünüzde açın.

<a id="soru-bir-json-anahtarini-yeniden-adlandirirsam-kaynak-kodu-da-guncellenir-mi"></a>

#### Bir JSON anahtarını yeniden adlandırırsam kaynak kodu da güncellenir mi?

Hayır. Desteklenen JSON yapısında ad değişikliğini önizleyebilirsiniz. Anahtara başvuran kodu ayrıca güncelleyin. Aynı adı taşıyan bir kardeş alan varsa farklı bir ad seçin.

<a id="sss-kaydetme"></a>

### Kayıt, gizlilik ve geri yükleme

<a id="soru-ceviri-dosyalarimi-internete-yuklemeden-karsilastirabilir-miyim"></a>

#### Çeviri dosyalarımı internete yüklemeden karşılaştırabilir miyim?

Evet. Klasör taraması, dil karşılaştırması, düzenleme ve yerel rapor oluşturma Mac’inizde yapılabilir. Bu işlemler için hesap açmanız veya bir yapay zekâ sağlayıcısı seçmeniz gerekmez.

<a id="soru-yapay-zeka-kullanmadan-eksik-cevirileri-gorebilir-miyim"></a>

#### Yapay zekâ kullanmadan eksik çevirileri görebilir miyim?

Evet. Eksikler temel dil ve hedeflerdeki anahtarlar eşleştirilerek bulunur. İsteğe bağlı bir dış sağlayıcıya öneri isteği göndermek seçtiğiniz metni paylaşabilir. Hassas içerikte bu adımı atlayın.

<a id="soru-cevirilerimin-yerel-yedekleri-sifreli-mi"></a>

#### Çevirilerimin yerel yedekleri şifreli mi?

Çalışma alanları, son klasör yolları ve dosya yedekleri Mac’te şifrelenmemiş bir SQLite veritabanında tutulur. Paylaşılan bir Mac’te kullanıcı hesabı erişimini ve kurumunuzun veri saklama kurallarını dikkate alın.

<a id="soru-taslagi-kaydettim-ama-dosyam-neden-degismedi"></a>

#### Taslağı kaydettim ama dosyam neden değişmedi?

Taslak oturumdaki düzenlemedir. **Geçmiş** ekranında hedef dosyayı önizleyin. Klasörden açılmış yazılabilir dosya için uygulamayı onaylayın. Tek tek açılan dosyalarda incelenmiş kopyayı indirin.

<a id="soru-macte-command-ve-s-tuslarina-basinca-neden-gecmis-aciliyor"></a>

#### Mac’te Command ve S tuşlarına basınca neden Geçmiş açılıyor?

VisuaL10n’da ⌘S taslakları inceleyeceğiniz Geçmiş ekranına götürür. Düzenleyicide ⌘Enter ile taslak oluşturabilirsiniz. Özgün dosyaya yazma ayrı bir onay gerektirir.

<a id="soru-yalnizca-bir-dil-dosyasini-kaydedip-digerlerini-bekletebilir-miyim"></a>

#### Yalnızca bir dil dosyasını kaydedip diğerlerini bekletebilir miyim?

Geçmiş ekranında önizlediğiniz dosyaların uygulama listesini kontrol edin. Şimdi yazılmasını istemediğiniz dosyaları listeden çıkarın. Kalan dosya adlarını ve bekleyen diğer taslakları kontrol ettikten sonra onaylayın.

<a id="soru-yanlis-ceviriyi-kaydettim-eski-metni-nasil-geri-alirim"></a>

#### Yanlış çeviriyi kaydettim. Eski metni nasıl geri alırım?

Henüz yazmadıysanız **Geçmiş → Geri al** seçeneğini kullanın. Dosyaya uyguladıysanız disk geçmişinde doğru dosyayı ve işlemi bulup yedeği geri yükleyin. [Yedekten dönüş adımlarını](using.md#yedek) izleyin.

<a id="soru-ben-calisirken-baska-biri-dosyayi-degistirdiyse-ne-olur"></a>

#### Ben çalışırken başka biri dosyayı değiştirdiyse ne olur?

Diskteki sürüm beklenen içerikle uyuşmadığında uygulama yazmayı durdurabilir. Taslakları ayrı kaydedin, güncel dosyayı yeniden tarayın ve iki metni karşılaştırın. Diğer kişinin değişikliğini kontrol etmeden eski kopyayı üzerine yazmayın.

<a id="soru-uygulama-yazma-sirasinda-kapanirsa-nasil-devam-ederim"></a>

#### Uygulama yazma sırasında kapanırsa nasıl devam ederim?

Aynı uygulama paketini ve proje klasörünü yeniden açın. Geçmiş ekranında bekleyen işlem kaydını ve etkilenen dosyaları inceleyin. Harici değişiklikleri korumak için önce güncel kopyaları ayırın, ardından uygun yedeği seçin.

<a id="sss-ekip"></a>

### Ekip çalışması, raporlama ve erişim

<a id="soru-cevirmene-yalnizca-duzenleyecegi-metinleri-nasil-gonderebilirim"></a>

#### Çevirmene yalnızca düzenleyeceği metinleri nasıl gönderebilirim?

Dil çiftini seçip **Raporlar → CSV matrisi** ile tablo alın. Dosyada kaynak metinler, anahtarlar ve grup bilgileri de yer alır. Paylaşmadan önce içeriği kontrol edin ve çevirmenden yalnızca hedef sütununu değiştirmesini isteyin.

<a id="soru-excelden-gelen-cevirileri-geri-aktarabilir-miyim"></a>

#### Excel’den gelen çevirileri geri aktarabilir miyim?

Tabloyu UTF-8 CSV veya TSV olarak kaydedin. Aynı proje ve dil çiftinde **Çeviriler → CSV / TSV içe aktar** ile farkları inceleyin. Onaylanan satırları taslağa ekleyip Geçmiş ekranında önizleyin.

<a id="soru-csv-ice-aktarma-secenegi-neden-gorunmuyor"></a>

#### CSV içe aktarma seçeneği neden görünmüyor?

Bekleyen değişiklikler olduğunda içe aktarma paneli gizlenir. Önce taslakları gözden geçirip nasıl saklayacağınıza karar verin. Temiz bir çalışma alanında doğru kaynak ve hedefi seçerek tekrar deneyin.

<a id="soru-bir-dil-yuzde-yuz-dolu-oldugu-halde-neden-tamamlanmis-gorunmuyor"></a>

#### Bir dil yüzde yüz dolu olduğu hâlde neden tamamlanmış görünmüyor?

Doluluk hedefte metin bulunmasını ölçer. Tamamlanma geçerli sayılan satırları ölçer. Dört satırın tamamı dolu ama birinde değişken eksikse doluluk yüzde 100, tamamlanma yüzde 75 olabilir.

<a id="soru-bir-cevirinin-gercekten-gozden-gecirildigini-nasil-anlarim"></a>

#### Bir çevirinin gerçekten gözden geçirildiğini nasıl anlarım?

Raporlar ekranında inceleme oranına bakın. Aynı cümlenin bellekte bulunması her kullanımının onaylandığını göstermez. İlgili anahtarın güncel kaynak ve hedef metinlerini Bellek ekranında inceleyin.

<a id="soru-proje-yoneticisine-hangi-raporu-gondermeliyim"></a>

#### Proje yöneticisine hangi raporu göndermeliyim?

Tarayıcıda açılabilen bir sonuç için HTML, proje belgeleri için Markdown, otomasyon için JSON seçin. Satır bazlı çalışma gerekiyorsa CSV matrisini kullanın. Raporla birlikte temel dili ve taranan klasörü belirtin.

<a id="soru-git-deposunda-hangi-ceviri-dosyalarinin-degistigini-gorebilir-miyim"></a>

#### Git deposunda hangi çeviri dosyalarının değiştiğini görebilir miyim?

Git deposunun kökünü açıp **Git → Depo durumunu oku** seçeneğini kullanın. Değişiklikleri ve kayıtları inceleyebilirsiniz. Bu inceleme depoya commit veya push yapmaz.

<a id="soru-mac-disinda-windows-veya-linux-surumu-var-mi"></a>

#### Mac dışında Windows veya Linux sürümü var mı?

Bu ürün sayfası macOS kullanımını kapsar. Windows ve Linux için doğrulanmış dağıtım bilgisi sunulmuyor.

<a id="soru-visual10ni-nasil-kullanmaya-baslayabilirim"></a>

#### VisuaL10n’ı nasıl kullanmaya başlayabilirim?

Apple Silicon Mac’inizde [kurulum adımlarını](using.md#ilk-acilis) izleyin. Uygulamayı açıp Projeler’e gidin. Kaynak kodla çalışıyorsanız [Mac’te uygulamayı hazırlama adımlarını](using.md#kaynaktan) izleyin. Karşılaştırma için üyelik gerekmez.

<a id="soru-visual10ni-kim-gelistiriyor-ve-hangi-lisansi-kullaniyor"></a>

#### VisuaL10n’ı kim geliştiriyor ve hangi lisansı kullanıyor?

VisuaL10n, Rhecanyx tarafından geliştirilen MIT lisanslı bir yerelleştirme editörüdür. Ürünün kaynak kodunu kullanırken projeyle birlikte sunulan lisans metnine başvurun.

## İlk karşılaştırmanızı yapın

İki küçük örnek dosyayla başlayın. Bir eksik anahtarı bulun, hedef metni ekleyin ve yeniden tarayarak sonucu kontrol edin. Kendi projeniz hazırsa doğrudan dil klasörünüzü açabilirsiniz.

[Örnek projeyi hazırlayın](using.md#ilk-uygulama) · [Kendi klasörünüzü açın](using.md#dosyalar) · [Sorun giderme kılavuzu](using.md#sorunlar)
<!-- PUBLIC:PRODUCT:END -->

<!-- INTERNAL:SITE:START -->
## Siteye aktarım kuralları

Yalnızca `PUBLIC:PRODUCT:START` ve `PUBLIC:PRODUCT:END` arasını Türkçe ürün sayfası olarak işleyin. Kılavuz için `using.md` içindeki `PUBLIC:GUIDE` sınırlarını kullanın. Bir dosyada ilgili sınır bulunmuyorsa aktarımı durdurun. İç notları, teknik şablonları ve bu kuralları ürün gövdesine eklemeyin. H1’i sayfa bileşeni oluşturuyorsa Markdown H1’i başlık alanına taşıyın.

| Bileşen | Kaynak ve davranış |
| --- | --- |
| Ürünler kartı | **VisuaL10n** · macOS için yerelleştirme editörü. Dil klasörünüzde eksik çevirileri bulun, kaynak cümleleri karşılaştırın ve değişiklikleri önizleyin. Bağlantı metni **VisuaL10n’ı inceleyin**. |
| Kategori ve gezinme | Ana sayfa › Ürünler › Geliştirici araçları › VisuaL10n. Yalnızca mevcut üst sayfaları bağlayın. |
| İlk ekran | Ana düğmeyi doğrudan Apple Silicon ZIP dosyasına bağlayın. Sürüm notlarını ve kılavuzu ayrı bağlantılarla sunun. |
| Bölüm bağlantıları | `#nedir`, `#ornek`, `#kimler`, `#ozellikler`, `#bicimler`, `#gizlilik`, `#sss`. Markdown içindeki açık kimlikleri koruyun. |
| SSS | Her H3 konu, her H4 tek bir soru, altındaki paragraf yanıttır. Konuya göre gezinti ve sayfa içinde arama sunun. Türkçe harfleri ve dosya uzantılarını aramada koruyun. Bağlantıyla gelindiğinde soruyu açın. Filtre boşsa **Eşleşme bulunamadı** ve **Aramayı temizle** gösterin. |
| Kılavuz | Kılavuzda gezinmeyi H2 ve H3’lerden oluşturun. Kod örneklerine **Kopyala** düğmesi eklenebilir. `using.md#…` ve `rhecanyx.md#…` yollarını ilgili dildeki kalıcı adreslere dönüştürün. |
| Destek ve alt bölüm | **Sorun giderme** ve doğrulanmış iletişim sayfasına **Yardım isteyin** bağlantısı. Kaynak kod, sürüm notları ve lisans için doğrulanmış herkese açık adres varsa ekleyin. |

### Kısa tanıtım metinleri

**Türkçe paylaşım özeti**

VisuaL10n ile Mac’te dil klasörünüzü açın, temel dili seçin ve eksik çeviri anahtarlarını kaynak cümleleriyle birlikte görün. JSON, statik PHP dizileri ve salt okunur JavaScript sözlüklerini karşılaştırın.

**English product summary**

VisuaL10n is an open-source macOS localization editor by Rhecanyx. Choose a base language to find missing keys, empty translations and extra entries across a folder. Inspect the source sentence, compare JSON with static JavaScript dictionaries or PHP arrays, and preview supported edits before writing files. JavaScript and TypeScript dictionaries are read-only.

**Resumen del producto en español**

VisuaL10n es un editor de localización de código abierto para macOS desarrollado por Rhecanyx. Elige un idioma de referencia para encontrar claves ausentes, traducciones vacías y entradas adicionales. Consulta la frase original y revisa los cambios antes de guardarlos. Los diccionarios estáticos de JavaScript y TypeScript se abren en modo de solo lectura.

---

## Yerleşim ve yayın kuralları

Mac üzerinde doğrulanan bir kullanım örneği olarak en, tr, pt-BR ve zh-Hant klasörlerinde common.json ve other.json bulunan bir projeyi gösterebilirsiniz. Sekiz dosya iki modülde listelendi. Her iki modüldeki title anahtarı ayrı kaldı. Bu örnekteki dört dil proje içeriğine aittir. Arayüz dil sayısını ayrı verin. Yerel Test.app paketini indirme bağlantısı olarak yayımlamayın.



| Alan | Değer veya karar |
| --- | --- |
| Ürün ve stüdyo | VisuaL10n · Rhecanyx. Yazımda büyük V, büyük L, 1 rakamı, 0 rakamı ve küçük n kullanın. |
| Ürün türü | macOS için açık kaynaklı yazılım yerelleştirme editörü. Yazılım geliştirme araçları altında listeleyin. |
| Platform | Yalnız macOS. Yerel test ortamı Apple Silicon. Asgari macOS sürümü veya Intel uyumluluğu iddiası eklemeyin. |
| Lisans | [MIT](LICENSE). Lisans bilgisi mağaza fiyatı veya dağıtım takvimi vermez. |
| Güncel durum | 0.1.0 · Apple Silicon · imzalı ve noter onaylı ZIP. GitHub sürüm bağlantısını yayın öncesinde kontrol edin. |
| Stüdyo | [Rhecanyx](https://rhecanyx.com/). Üst menüdeki Products, Guides ve dil seçicisiyle aynı yapıyı kullanın. |
| Depo | `https://github.com/rhecanyx/visuaL10n` Git uzak adresidir. Anonim erişimi kontrol etmeden kaynak kod düğmesi, `sameAs` veya indirme bağlantısı üretmeyin. |
| Marka varlıkları | [Kare ikon](assets/branding/icon.png) ve [yatay logo](assets/branding/visual10n.png). Yatay logoyu koyu zeminde, oranını koruyarak gösterin. Yeni logo çizmeyin. |
| Renk | Vurgu `#A3E635`, koyu zemin `#0B101C`. Açık zeminde küçük metinler için koyu yeşil kullanın. |
| Destek | Sitenin mevcut iletişim sayfasına bağlayın. Canlı destek, yanıt süresi veya e-posta adresi uydurmayın. |

### Önerilen sayfa yapısı

Ana sayfada kısa kartı, Ürünler dizininde ürün kartını ve ilgili rehberlerde açıklayıcı bağlantıyı kullanın. Ürün sayfasını ilk ekran → örnek tablo → nasıl çalışır → biçimler → yerel kayıt → SSS → kılavuz sırasıyla kurun. Uzun talimatları kılavuza taşıyın. Kılavuzdan ürün sayfasına geri bağlantı verin.

[Canlı ürün sitesi](https://visual10n.rhecanyx.com/) üç dilde ayrı ürün, SSS, kılavuz ve modül sayfaları kullanıyor. Her satırda soldan sağa ürün, kılavuz, SSS ve indirme bilgisi yolları yer alır.

| Dil | Ürün | Kılavuz | SSS | Sürüm |
| --- | --- | --- | --- | --- |
| İngilizce | `/` | `/guide/` | `/faq/` | `/status/` |
| Türkçe | `/tr/` | `/tr/guide/` | `/tr/faq/` | `/tr/status/` |
| İspanyolca | `/es/` | `/es/guide/` | `/es/faq/` | `/es/status/` |

Markdown içindeki SSS başlığından sonraki konu ve soruları ayrı SSS sayfasına aktarın. Ürün sayfasında üç örnek soruya kısa cevap ve tam yanıta bağlantı verin. `#sss`, `#sss-…` ve `#soru-…` bağlantılarını dilin SSS sayfasına, `using.md#…` bağlantılarını kılavuza taşıyın. Örneğin `/tr/faq/#soru-otomatik-react-native` ve `/tr/guide/#react-native`. İngilizce ve İspanyolca karşılıklarını tam çeviriyle birlikte yayınlayın. Mevcut soru kimliklerini değiştirmeyin.

### Canlı sitede öncelikli düzeltmeler

1. Üç ana sayfanın H1’i inceleme sırasında yalnızca ürün adı ve macOS etiketini içeriyordu. Logoyu ve platform rozetini ayrı tutun. Görünen ana fayda cümlesini tek H1 olarak işaretleyin. Türkçe için bu belgenin ilk başlığını kullanın.
2. Türkçe karşılaştırma modülünün HTML başlığı CSV aktarımından söz ediyor. Sayfanın H1’i, giriş paragrafı ve başlığı aynı kullanıcı sorusuna cevap versin. CSV konusunu [kılavuzdaki tablo adımlarına](https://visual10n.rhecanyx.com/tr/guide/#tablo) bağlayın.
3. Modüllerde aynı kısa açıklamayı iki kez göstermek yerine aşağıdaki örneği ve sonucunu ekleyin. Başlıkları gezinme metninden bağımsız belirleyin. Fragmanlar için ayrı site haritası kaydı üretmeyin.
4. SSS’de arama yapan kişi “proje dilleri”, “çeviri kontrol”, “React Native”, “i18next” veya “otomatik çeviri” yazdığında ilgili grubu bulabilsin. Soru ile yanıtı birlikte arayın. Türkçe büyük ve küçük harfleri, noktalı İ’yi ve yaygın aksansız yazımları deneyin. Sonuç bağlantısından gelindiğinde filtreyi temizleyip doğru yanıtı gösterin.

### Modül sayfaları için hazır metinler

Yollar Türkçe sürüme aittir. Her satırdaki ilk metni sayfanın başlığı, ikinci metni giriş paragrafı olarak kullanın. Alttaki örnekten ilgili kılavuz adımına gerçek bir HTML bağlantısı verin.

| Yol ve başlık | Giriş metni | Örnek ve devam bağlantısı |
| --- | --- | --- |
| `/tr/modules/workspaces/` · Projedeki tüm dil dosyalarını nasıl bulurum? | Çeviri dosyalarınız farklı klasörlerdeyse en üstteki ortak dizini tarayın. Dil kodu taşımayan dosyaları elle eşleyebilirsiniz. | `tr/auth.php` ve `en/auth.php` aynı grupta görünmeli. [Dosyaya dil atayın](/tr/guide/#esleme). |
| `/tr/modules/matrix/` · JSON dil dosyalarını karşılaştırın ve eksik anahtarları bulun | Bir dili temel seçerek diğer dillerde eksik, boş ve fazla alanları ayrı ayrı görün. | İki dosyada da 4 anahtar varken biri eksik, biri fazla olabilir. [İki dosyayla deneyin](/tr/guide/#ilk-uygulama). |
| `/tr/modules/quality/` · Çeviri kontrolü nasıl yapılır? Eksik değişkenleri bulun | Hedefte metin olsa bile kullanıcının adını veya sayıyı gösteren değişken kaybolmuş olabilir. | `Hello {name}` karşılığı `Merhaba` ise eksik değişkeni geri ekleyin. [Kalite kurallarını açın](/tr/guide/#duzenleme). |
| `/tr/modules/source-scan/` · React Native ve Vue projelerinde çeviri anahtarlarını bulun | Kaynak referanslarını açarak bir anahtarın geçtiği dosyayı ve satırı inceleyin. Dinamik çağrıları ayrıca kontrol edin. | React Native TSX örneğinde `common:cancel` tek bir kaydı, `common:notice.*` olası bir anahtar ailesini gösterir. [Kod örneğine gidin](/tr/guide/#react-native). |
| `/tr/modules/ai-memory/` · Otomatik çeviri, çeviri belleği ve dil kontrolü | Eksik anahtarları bulmak için sağlayıcı gerekmez. Bellek daha önce incelediğiniz çevirileri gösterir. İsteğe bağlı öneri talepleri seçilen metni sağlayıcıyla paylaşabilir. | Yeni dilde eksik satırları listelemek ile hedef metni üretmek ayrı adımlardır. [İhtiyacınıza uygun yöntemi seçin](/tr/guide/#otomatik-kontrol). |
| `/tr/modules/git-cli/` · Çeviri dosyalarını Terminal’de ve CI sürecinde kontrol edin | İki dil dosyasını kaydetmeden önce karşılaştırın. Eksik alanları komut çıktısından okuyun. | `validate` eksik anahtar için 1 döndürür. [Komut ve örnek çıktıyı inceleyin](/tr/guide/#otomatik-kontrol). |

### Türkçe dışındaki aramalar için sayfa eşlemesi

| Hedef | English | Español |
| --- | --- | --- |
| Karşılaştırma | Compare JSON locale files and find missing translation keys | Comparar archivos JSON y detectar traducciones faltantes |
| Kaynak taraması | Find missing i18next keys in React Native and Expo projects | Encontrar claves de i18next que faltan en React Native y Expo |
| Kalite | Check translation placeholders before release | Comprobar variables en las traducciones antes de publicar |
| Otomasyon | Check locale files in CI on an Apple Silicon Mac | Validar archivos de idioma en CI en un Mac con Apple Silicon |

**English FAQ** — Can I automatically translate a React Native app? VisuaL10n can compare local dictionaries and flag missing entries. Review optional translation suggestions before applying them. Device language selection and runtime fallback remain part of your app.

**Pregunta en español** — ¿Cómo detecto traducciones que faltan en React Native? Abre la carpeta de idiomas, elige el idioma de referencia y revisa las claves ausentes. Si la aplicación muestra el idioma de respaldo, comprueba también el archivo y el espacio de nombres que carga.


### Görsel çekim listesi

Gerçek uygulamadan, örnek verilerle çekin. Dosya yollarındaki kullanıcı adını, özel proje adlarını ve anahtarları göstermeyin. Görüntü yoksa metin ve HTML tablosu yeterlidir. Yapay arayüz veya ürünün sağlamadığı bir ekranı temsilen görsel oluşturmayın.

| Ekran | Gösterilecek işlem | Önerilen alternatif metin |
| --- | --- | --- |
| Genel bakış | İngilizce temel dil, beş satırlık tablo | İngilizceye göre Türkçede beş, İspanyolcada bir eksik anahtar var. |
| Eksik anahtarlar | Kaynak cümle ile eksik diller | Kaydet düğmesinin çevirisinin eksik olduğu üç dil. |
| Düzenle | Kaynak ve hedefte aynı değişken | Kaynak ve hedef metninde korunan ad değişkeni. |
| Geçmiş | Tek dosyanın önceki ve yeni değeri | Türkçe JSON dosyasına uygulanacak değişikliğin önizlemesi. |

Alternatif metni gerçek kareye göre düzeltin. Görsellerin en ve boyunu belirtin. İlk ekranın altındaki görselleri gerektiğinde yükleyin. Sosyal paylaşım için gerçek ekran görüntüsü veya onaylı marka varlığından hazırlanmış, okunabilir bir önizleme kullanın.

## SEO için sayfa metinleri ve arama niyeti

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

## Teknik uygulama şablonları

### HTML başlığı ve sosyal paylaşım

Aşağıdaki Türkçe örnekte `{{...}}` alanlarını sitenin gerçek, mutlak HTTPS adresleriyle değiştirin. İngilizce ve İspanyolca bağlantıları yalnızca eşdeğer sayfalar yayımlandıysa ekleyin. Her dil sayfası kendi adresini canonical olarak göstermeli ve diğer dil sürümleriyle karşılıklı bağlantı kurmalıdır. [Google’ın çok dilli sayfa kılavuzu](https://developers.google.com/search/docs/specialty/international/localized-versions) bu eşlemenin nasıl kurulacağını açıklar.

```html
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mac’te eksik çeviri anahtarlarını bulun · VisuaL10n</title>
  <meta name="description" content="JSON, PHP ve statik JS dil dosyalarını Mac’te karşılaştırın. Temel dili seçin, eksik anahtarları görün ve değişiklikleri yazmadan önce inceleyin.">
  <link rel="canonical" href="https://visual10n.rhecanyx.com/tr/">
  <link rel="alternate" hreflang="tr" href="https://visual10n.rhecanyx.com/tr/">
  <link rel="alternate" hreflang="en" href="https://visual10n.rhecanyx.com/">
  <link rel="alternate" hreflang="es" href="https://visual10n.rhecanyx.com/es/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Rhecanyx">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:url" content="https://visual10n.rhecanyx.com/tr/">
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

Ürün sayfasında aşağıdaki nesneyi `application/ld+json` türünde bir script içinde verin. Sitenin mevcut kuruluş kimliği varsa `{{STUDIO_ID}}` için aynı değeri kullanın. `{{APP_ID}}` bütün dillerde aynı ürünü, `https://visual10n.rhecanyx.com/tr/` Türkçe web sayfasını temsil eder. Kılavuza ürün sayfasının metnini kopyalamak yerine kılavuzun kendi başlığını ve adresini kullanın.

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
      "softwareVersion": "0.1.0",
      "downloadUrl": "https://github.com/rhecanyx/visuaL10n/releases/download/v0.1.0/VisuaL10n-0.1.0-mac-arm64.zip",
      "releaseNotes": "https://github.com/rhecanyx/visuaL10n/releases/tag/v0.1.0",
      "processorRequirements": "Apple Silicon",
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
      "@id": "https://visual10n.rhecanyx.com/tr/#page",
      "url": "https://visual10n.rhecanyx.com/tr/",
      "name": "Mac’te eksik çeviri anahtarlarını bulun · VisuaL10n",
      "inLanguage": "tr",
      "publisher": {"@id": "{{STUDIO_ID}}"},
      "mainEntity": {"@id": "{{APP_ID}}"}
    }
  ]
}
```

Şablon ürün kimliğini açıklar. Google’ın uygulama zengin sonucu için gereken koşulları karşıladığı iddia edilmemelidir. Fiyat, derecelendirme, kullanıcı yorumu, yayımlanmış sürüm ve indirme adresini doğrulanmadan eklemeyin. Yayın kararı olduğunda [Google’ın yazılım uygulaması kurallarını](https://developers.google.com/search/docs/appearance/structured-data/software-app) yeniden kontrol edin. SSS metni ziyaretçinin okuyabileceği HTML olarak kalmalıdır.

## Yapay zekâ aramaları, GEO ve llms.txt

### Yanıtların dayandırılacağı bölümler

| Kullanıcı sorusu | Doğrudan yanıtın kaynağı | Korunacak ayrıntı |
| --- | --- | --- |
| Mac için çevrimdışı i18n editörü arıyorum | Ürün #nedir ve #gizlilik | Temel işlemler yerel. Dış sağlayıcıya gönderim ayrı bir işlem. |
| Beş dilin eksik çevirilerini nasıl bulurum? | Ürün #ornek, kılavuz #karsilastirma | Aynı grup ve temel dil. Anahtar toplamı tek başına yeterli olmaz. |
| Can I compare Laravel PHP with static JS locale files? | Ürün #bicimler ve #sss-dosya-turleri | Statik veri, JS ve TS salt okunur. |
| Çeviri onayı ile doluluk aynı mı? | Kılavuz #oranlar | Oranların paydasını ve örneğin varsayımlarını koruyun. |
| Yanlış dil dosyasına yazdım | Kılavuz #yedek | Taslak geri alması ile disk yedeğini ayırın. |

Sorular için ayrı, yinelenen sayfalar üretmeyin. Bir arama sonucu doğrudan soru bağlantısını açtığında yanıt ve sonraki işlem aynı ekranda ulaşılabilir olsun. İsteğe bağlı makine tarafından okunabilir metinleri de aynı görünür içerikten türetin. Taslak adresleri, yerel yolları ve site ekibine ait notları bu metinlerin dışında tutun.


Hedef, bir yanıt motorunun ürün adını, ne yaptığını, hangi platformda çalıştığını ve hangi dosyalara yazamadığını doğru aktarabilmesidir. [Google’ın üretken arama rehberi](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) doğrultusunda asıl açıklamayı taranabilir sayfada tutun. Özel bir yapay zekâ dosyası görünürlük garantisi vermez.

- Sayfanın ilk paragrafında VisuaL10n, Rhecanyx, macOS ve çözülen problemi birlikte belirtin. Bölümleri doğrudan soruya yanıt veren bir cümleyle başlatın.
- Temel dil, eksik, boş ve fazla terimlerinin anlamını sabit tutun. Sayısal örneklerin yanına varsayımlarını yazın. Örnek verileri müşteri başarısı gibi göstermeyin.
- Biçim sınırlamalarını ilgili özelliğin hemen yanında tutun. Özellikle “JS dosyalarını karşılaştırır” açıklamasıyla “salt okunur” bilgisini ayırmayın.
- Başlıklar, tablo, açıklamalar, SSS ve kılavuz bağlantıları ilk HTML yanıtında bulunsun. Yalnızca ekran görüntüsü, kapalı etkileşimli bileşen veya istemci tarafında sonradan alınan veri içinde kalmasın.
- Ürün tanımı ile kullanım rehberine kalıcı bağlantılar verin. Bir rehberde gerçek yazar veya inceleyen bilgisi ve güncelleme tarihi varsa gösterin. Sayfa her derlendiğinde tarihi değiştirmeyin.

### Arama tarayıcıları

Herkese açık ürün ve rehber yollarında robots.txt, sayfa içi robots etiketi, HTTP başlıkları ve güvenlik duvarını birlikte kontrol edin. Arama taramasına izin verilmesiyle eğitim izni bağımsızdır. [OpenAI tarayıcı belgesinde](https://developers.openai.com/api/docs/bots) açıklanan `OAI-SearchBot` arama içindir. `GPTBot` için sitenin mevcut eğitim tercihini koruyun. [Canlı robots.txt](https://visual10n.rhecanyx.com/robots.txt) genel taramaya izin veriyor ve [site haritasını](https://visual10n.rhecanyx.com/sitemap.xml) bildiriyor. Yeni bir arama botu grubu eklemeden önce mevcut site politikasını kontrol edin.

### Arama görünürlüğünü doğrulama

Yayın sonrası Google Search Console’da alan adının mülkünü seçin. Türkçe ana sayfa, SSS, kılavuz ve karşılaştırma modülü için URL Denetimi’nde dizin durumunu ve Google’ın seçtiği canonical adresi kontrol edin. Canlı URL testinde örnek TSX kodunu ve SSS yanıtını arayın. Bir adres dizinde yoksa rapordaki nedeni kaydedin. [Google’ın tarama ve dizine ekleme açıklamalarına](https://developers.google.com/search/help/crawling-index-faq) göre inceleyin. Site haritasında yer almak veya tek bir aramada çıkmamak tek başına dizin durumunu kanıtlamaz.

İlk 28 gün için ülke, dil yolu, sayfa ve marka dışı sorgu bazında gösterim, tıklama, tıklama oranı ve ortalama konumu kaydedin. Sonraki 28 günde aynı filtreleri kullanın. İndirme bağlantısı tıklamasını kurulum sayısı olarak raporlamayın.

| Sorgu ailesi ve örnekler | Beklenen ilk sayfa | Takip edilecek kullanıcı işlemi |
| --- | --- | --- |
| proje dillerini kontrol etme, dil dosyası karşılaştırma, eksik i18n key | /tr/modules/matrix/ | Karşılaştırma örneğini açma |
| çeviri kontrol etme, çeviride eksik değişken, placeholder hatası | /tr/modules/quality/ | Hatalı ve düzeltilmiş örneğe geçiş |
| React Native otomatik dil çevirisi, Expo Türkçe desteği, i18next fallback | /tr/faq/ | TSX örneğine geçiş |
| Laravel lang, next-intl, Flutter ARB, Android strings.xml, XCStrings | /tr/guide/ | İlgili dosya grubunu bulma |
| unused translation keys, kullanılmayan çeviriler, Vue I18n key | /tr/modules/source-scan/ | Dinamik anahtar örneğini açma |

“Çeviri kontrol etme” bağımsız bir metnin dilbilgisi kontrolünü de ifade edebilir. Bu sorguyu tek başına ürün vaadi olarak kullanmayın. Belge çevirisi, canlı ekran çevirisi ve cihaz dilini otomatik değiştirme aramalarında ürünün sınırını ilk yanıtta açıklayın.

### İsteğe bağlı llms.txt girdisi

Mevcut [llms.txt](https://visual10n.rhecanyx.com/llms.txt), [geniş metin](https://visual10n.rhecanyx.com/llms-full.txt) ve [Türkçe özet](https://visual10n.rhecanyx.com/llms/tr.txt) içeriğini koruyun. Yeni bölüm kimlikleri yayında doğrulanınca şu bağlantıları uygun dildeki dosyaya ekleyin.

```markdown
## VisuaL10n

- [VisuaL10n ürün sayfası](https://visual10n.rhecanyx.com/tr/#nedir) — Mac’te dil klasörlerini, eksik anahtarları ve dosya desteğini inceleyin.
- [React Native ve Expo](https://visual10n.rhecanyx.com/tr/guide/#react-native) — i18next sözlüğü, TSX çağrıları ve dinamik anahtarlar.
- [Otomatik kontrol](https://visual10n.rhecanyx.com/tr/guide/#otomatik-kontrol) — Yerel CLI denetimi, isteğe bağlı öneriler ve cihaz dili arasındaki farklar.
- [Dil dosyası soruları](https://visual10n.rhecanyx.com/tr/faq/) — JSON, Laravel, Apple, Android, çeviri denetimi ve kurtarma.
- [VisuaL10n by Rhecanyx](https://visual10n.rhecanyx.com/): Open-source macOS localization editor for comparing missing, empty and extra translation keys across locales. Static JS and TS dictionaries are read-only.
- [Using VisuaL10n](https://visual10n.rhecanyx.com/guide/): Select a folder, choose a base language, inspect differences, preview edits and restore a local backup.
- [VisuaL10n Türkçe kullanım kılavuzu](https://visual10n.rhecanyx.com/tr/guide/): Dil eşleme, temel dil seçimi, eksik anahtarlar, taslaklar ve disk geçmişi.
- [Guía de VisuaL10n](https://visual10n.rhecanyx.com/es/guide/): Comparar idiomas, revisar claves ausentes y restaurar una copia local.
```

## Yayın öncesi kabul listesi

- [ ] Ürün kartı, ana sayfa, ürün dizini ve kılavuz birbirine gerçek HTML bağlantılarıyla bağlı. Gizli sekmede ürün ve destek bağlantıları açılıyor.
- [ ] Etkin her dilin sayfası HTTP 200 döndürüyor. Sayfa kaynağında ana tanım, H1, örnek tablo, biçim sınırları ve bağlantılar okunuyor.
- [ ] Her sayfanın benzersiz başlığı ve açıklaması var. Canonical adres, sosyal paylaşım adresi, site haritası ve dil alternatifleri aynı URL kurallarını izliyor.
- [ ] Site haritasına yalnızca herkese açık, dizine eklenebilir, kalıcı adresler alındı. Yönlendirmeler, filtre kombinasyonları ve taslak sayfalar çıkarıldı.
- [ ] Şablon değişkeni kalmadı. Yapılandırılmış veri [Schema.org Validator](https://validator.schema.org/) ile kontrol edildi. Uygun sonuç türleri için [Rich Results Test](https://search.google.com/test/rich-results) kullanıldı.
- [ ] Mobil görünümde tablo başlıkları okunuyor. Klavyeyle bağlantılara ulaşılabiliyor. Sosyal önizlemede metin kesilmiyor. Ekran görüntülerinde gerçek kullanıcı verisi yok.
- [ ] İndirme bağlantısı doğru sürümün Apple Silicon ZIP dosyasına gidiyor. Doğrulanmamış mağaza, fiyat, sağlayıcı veya platform iddiası yok. Yayınlanmayan bir özelliğin düğmesi yok.
- [ ] Üretim adresi için dizine ekleme durumu Search Console üzerinden kontrol edildi. Tarama engelleri, erişim günlükleri ve varsa sitenin mevcut bot politikası gözden geçirildi.

## Yayın sonrası ölçüm ve bakım

İlk ölçüm döneminde marka aramalarını `VisuaL10n` ve `Rhecanyx` içeren sorgularla ayırın. Diğer sorgularda “eksik çeviri”, “JSON karşılaştırma”, “missing translation keys”, “Laravel lang” ve eşdeğer ifadeleri konu bazında inceleyin. Her 28 günde bir önceki eşit dönemle karşılaştırın.

| Soru | İzlenecek gösterge | Yapılacak iş |
| --- | --- | --- |
| Ürünü daha önce bilmeyenler buluyor mu? | Marka dışı sorgularda gösterim, tıklama ve açılış sayfası | Gösterim var ama tıklama düşükse başlığı gerçek soruya yaklaştırın. |
| Ziyaretçi kullanıma geçiyor mu? | Örnek tabloya ve kılavuza tıklamalar | Ziyaretçi örneğe ulaşamıyorsa giriş metnini ve ilk düğmeyi sadeleştirin. |
| Yapay zekâ araçları doğru bilgi veriyor mu? | Aynı sorularda anılan ürün, kaynak URL, platform ve biçim doğruluğu | Yanlış alıntının kaynağını kontrol edin. Eksik koşulu ilgili özelliğin yanına taşıyın. |
| Yardım metni yeterli mi? | Tekrarlanan destek konuları ve rehber girişleri | Sık sorulan soruya gerçek dosya örneği ve beklenen sonuç ekleyin. |

Ölçümlerde kullanıcıların dosya metinlerini, anahtarlarını veya yerel yollarını toplamayın. Yönlendiren site bilgisi her ziyarette bulunmayabilir. Birkaç yapay zekâ yanıtından pazar payı veya sıralama sonucu çıkarmayın.

Her işlev değişikliğinde önce [doğrulama kaydı](test.md), [sürüm notları](CHANGELOG.md) ve [kullanım kılavuzunu](using.md) karşılaştırın. Etkilenen ürün metnini, diğer dilleri, SSS yanıtını, görseli, JSON-LD verisini ve varsa llms.txt girdisini aynı değişiklikte güncelleyin. Yeni bir sürüm yayımlanınca indirme adresi, sürüm, imza ve sistem gereksinimleri ayrı ayrı doğrulanmalıdır.
<!-- INTERNAL:SITE:END -->
