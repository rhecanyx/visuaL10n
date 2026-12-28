# VisuaL10n kullanım kılavuzu

VisuaL10n aynı projeye ait çeviri dosyalarını anahtarlarına göre yan yana gösterir. İlk denemeyi dosyalarınızın bir kopyasıyla yapın. **Taslağı kaydet** yalnızca çalışma oturumunu değiştirir. Dosyaya yazmak için Geçmiş ekranında önizlemeyi inceleyip uygulamayı onaylayın.

## Başlatma

- macOS test uygulaması hazırsa Finder üzerinden **VisuaL10n QA4.app** dosyasını açın. Bu yerel geliştirme paketinin ayrı uygulama kimliği ve yerel kayıt alanı vardır.
- Kaynak kodla çalışıyorsanız Node 24, npm, Rust ve [Tauri ön koşullarını](https://v2.tauri.app/start/prerequisites/) hazırlayın. Proje klasöründe önce `npm ci`, ardından `npm run desktop:dev` çalıştırın.
- Dosya izleme sırasında EMFILE veya FSEventStreamStart hatası alırsanız `npm run desktop:poll` kullanın. macOS'ta izleyicisiz paket için açık QA4 uygulamasını kapatın ve `npm run desktop:qa` çalıştırın. Sonuç `src-tauri/target/qa/VisuaL10n QA4.app` yoluna yazılır.
- Tarayıcıda denemek için `npm run dev:poll` çalıştırıp terminaldeki adresi açın. Dosya seçimi, düzenleme ve kopya indirme kullanılabilir. Klasör tarama, yerel geçmiş, Git, sağlayıcılar ve güncelleme denetimi masaüstüne özgüdür.

## İlk açılış ve ayarlar

İngilizce arayüzde **Settings → General → Navigation language** alanından **Türkçe** seçin. Bu seçim proje dosyalarındaki metinleri değiştirmez.

| Bölüm | Nasıl kullanılır? |
| --- | --- |
| Genel | Arayüz dilini ve bir sonraki proje açılışında tercih edilecek kaynak dili seçin. Açık projede dil çiftini Çeviriler ekranından değiştirin. |
| Görünüm | Açık veya koyu temayı seçin. Uygulama tercihi aynı cihazda hatırlar. |
| Kalite kuralları | Önce bir proje açın. Boşluk ve noktalama kontrolünü etkinleştirin, yasak terimleri virgülle ayırın. Karakter sınırı için 0 girerseniz sınır kapanır. Masaüstünde klasör açtıysanız çalışma alanını burada kaydedip yükleyebilirsiniz. |
| Hakkında | Sürümü görün. Masaüstünde güncellemeleri elle denetleyin. Kanal tanımlanmamışsa uygulama bunu bildirir. Denetim tek başına kurulum başlatmaz. |

14 arayüz dili seçilebilir. İngilizce, Türkçe, Almanca, Fransızca, İspanyolca ve İtalyanca ortak sözlüğün tamamını kapsar. Japonca, Korece, Çince, Lehçe, Hollandaca, Portekizce, Rusça ve Ukraynaca temel ekranları kapsar. Eksik iletiler ve bazı teknik açıklamalar İngilizce görünür.

## İlk çevirinizi yapın

1. Boş bir deneme klasörüne aşağıdaki iki UTF-8 dosyasını koyun. Kaynak olarak İngilizce kullanmanız gerekmez.
2. **Projeler → Klasör seç → Klasörü tara** yolunu izleyin. Tek tek dosya açıyorsanız iki dosyayı aynı seçimde işaretleyin.
3. **Genel bakış** ekranında iki dilin algılandığını ve tarama uyarısı bulunmadığını kontrol edin.
4. **Çeviriler** ekranında kaynak olarak `ja`, hedef olarak `tr` seçin. Ortadaki oklar iki dili yer değiştirir.
5. `hello` anahtarını arayın. **Düzenle** ile hedefi açıp `Selam {name}` yazın. Kaynaktaki `{name}` değişkenini koruyun. Karakter sayısını ve kalite durumunu kontrol edin.
6. **Taslağı kaydet → Taslakları incele** yolunu izleyin. **Geçmiş** ekranında `tr.json` önizlemesini açın. Yalnızca hedef metnin değiştiğini doğrulayın.
7. Dosyaları seçerek açtıysanız incelenen kopyayı indirin. Masaüstünde klasörü taradıysanız üstteki listede yalnızca değiştirmek istediğiniz dosyaları bırakın ve uygulama onayını verin. Her önizleme o dosyayı listeye ekler.
8. Kalan taslakları dışa aktarın ve klasörü yeniden tarayın. Yeniden tarama sırasında oturumu sıfırlama sorusu çıkarsa kaydetmediğiniz çalışma kalmadığından emin olun.

**ja.json**

```json
{"hello":"こんにちは {name}"}
```

**tr.json**

```json
{"hello":"Merhaba {name}"}
```

## Bir klasördeki tüm dilleri karşılaştırma

1. **Projeler → Klasör seç** ile dillerin ortak üst klasörünü seçin. Örneğin `lang/en/messages.php` ve `lang/tr/messages.php` için `lang` klasörünü seçin. **Klasörü tara** düğmesine basın. Kaynak kodu referanslarını taramanız gerekmez.
2. **Genel bakış → Tüm diller** tablosunda her dilin dosya sayısını ve anahtar toplamını görün. Dosya sayısını genişleterek yolları inceleyin. Bir dilin adına tıklayarak veya üstteki **Temel dil** listesini kullanarak karşılaştırma yönünü değiştirin.
3. **Eksik** sütunu temel dilde bulunan, o dilde bulunmayan anahtarları sayar. **Boş** ortak anahtarlardaki boş veya yalnızca boşluk içeren değerleri gösterir. **Fazla** yalnızca karşılaştırılan dilde bulunan anahtarları sayar. Kaydedilmiş oturum taslakları hesaba katılır.
4. Bir sayıya tıklayarak o bulguları **Karşılaştır** ekranında açın. Birden fazla dildeki boşlukları birlikte görmek için **Eksik anahtarlar** bölümünü genişletin. Her eksik anahtar bir kez listelenir. Anahtar, dosya grubu veya kaynak cümleyle arayın. Altındaki dil düğmesi yalnız o anahtarı ve dili açar.
5. Yeni temel dil seçmek için **Genel bakış** ekranına dönün. Temel dil değişimi dosyalara yazmaz.

Örneğin İngilizcede 100 anahtar ve Türkçede 95 anahtar varsa, Türkçenin 95 anahtarı da İngilizcede bulunuyorsa 5 eksik görünür. Türkçeye özgü 2 anahtar varsa ortak sayı 93 olur ve tablo 7 eksik, 2 fazla gösterir. Aynı ada sahip anahtarlar farklı dosya gruplarında ayrı sayılır. Sayılar metin anahtarlarını ifade eder, cümle içindeki sözcükleri saymaz.

**Dili bulunamayan dosyalar** için **Dosyaya dil ata** bölümünden dosyayı seçin. Örneğin tek başına duran `messages.php` dosyası için `tr` yazıp karşılaştıracağınız dosyalarla aynı grubu seçin. Atamayı ekledikten sonra klasörü tekrar tarayın. Dosya seçici kullanıyorsanız dosyaları birlikte yeniden seçin. Söz dizimi bozuk dosyalarda dil atamak tek başına yeterli olmayabilir. Tarama uyarılarına bakın.

**JavaScript ve TypeScript** için `tr.js`, `es.mjs`, `de.cjs` ve `fr.ts` gibi statik sözlükler salt okunur karşılaştırılabilir. Örnek içerik aşağıdadır.

```js
export default { menu: { open: 'Aç', close: 'Kapat' } }
```

Uygulama proje kodu çalıştırmaz. Dinamik fonksiyonlar, hesaplanmış değerler ve birden çok modülün birleştirilmesi desteklenmez. Aynı dizinde farklı uzantılarla tekil dil dosyaları varsa eşdeğer gruplar birlikte incelenir. Belirsiz eşleşmelerde açıkça grup atayın.

## Dosya ve dil eşlemesi

- Tek klasörde `tr.json`, `pt_BR.json`, `zh_Hant_TW.json` gibi adlar kullanabilirsiniz. Klasör yapısına göre ayrılan projelerde `locales/tr/common.json` ve `locales/ja/common.json` gibi yolları korumak için klasör taramasını kullanın.
- Otomatik algılama hatalıysa Projeler ekranında dosya açmadan önce dil eşleme bölümünü genişletin. Her satıra `göreli yol | dil | grup` yazın. Karşılaştırılacak dosyalar aynı grup adına sahip olmalıdır.

```text
translations/original.json | ja | common
translations/turkish.json | tr | common
```

- Otomatik seçimde zorunlu salt okunur kaynak önceliklidir. Ardından projede varsa tercih ettiğiniz dil, İngilizce veya ilk algılanan dil kullanılır. Seçenek listesinde olmayan diller için dosyaları açtıktan sonra kaynak seçicisini kullanın.
- CSV veya TSV sütun eşlemesi için örnek sıra `Key | ja | tr | -` biçimindedir. Eksi işareti atlanacak sütunu belirtir.
- Arayüz dilleri ile projenin çeviri dilleri bağımsızdır. Yeni arayüz dili ekleyen geliştiriciler [dil dosyalarını](src/locales/) kullanabilir. `en.json` anahtarlarını ve `{0}` gibi yer tutucuları koruyun. Yeni dil dosyası sonraki derlemede menüye eklenir.

## İnceleme, yedek ve paylaşım

- **Sorunlar** ekranında eksik değerleri, yer tutucu uyuşmazlıklarını ve diğer bulguları inceleyin. Gerekçeyle yok sayılan bir bulguyu Kalite kuralları bölümünden yeniden denetleyebilirsiniz. Beklediğiniz satırı bulamazsanız filtreleri temizleyin.
- **Karşılaştır** bölümünde iki dilin değerlerini yan yana okuyun. **Bellek** bölümünde doğruladığınız çevirileri işaretleyin. **Sözlük** bölümünde seçili dil çifti için terim ve tercih edilen karşılığı ekleyin.
- **Çalışma alanını kaydet** taslakları, terimleri, incelenen belleği ve kuralları aynı klasör için cihazda saklar. Proje dosyalarına yazmak ayrı bir adımdır. Geçmiş ve yedekler şifrelenmemiş yerel SQLite veritabanında tutulur.
- **Geri al** ve **Yinele** taslak geçmişi içindir. Diske uygulanan işlemi geri çevirmek için klasörü yeniden tarayın, **Geçmiş** altında ilgili dosyayı ve zamanı kontrol edin, **Yedeği geri yükle** seçeneğini onaylayın ve tekrar tarayın.
- Dosya dışarıdan değişmişse yazmayı zorlamayın. Taslakları dışa aktarın, güncel klasörü tekrar tarayın ve farkları karşılaştırın. Bekleyen kayıtlar için [kurtarma yönergelerine](docs/security.md) bakın.
- **Raporlar** ekranından JSON, HTML, Markdown veya CSV alın. Matris CSV dosyasında yalnızca hedef sütununu değiştirin. Açık taslak yokken aynı dil çiftiyle **Çeviriler → CSV / TSV içe aktar** bölümünde farkları inceleyip taslaklara ekleyin.
- **Kaynak taraması** için klasörü açarken kaynak referanslarını dahil edin. Dinamik kullanımlar gözden kaçabilir. Kullanılmıyor görünen anahtarları silmeden önce kodu inceleyin. **Git** için depo kökünü seçin. Durum ve fark okuma işlemleri commit oluşturmaz.

## Yapay zekâ önerileri

Masaüstünde **Yapay zekâ** bölümünde sağlayıcı, model ve kaynak anahtar seçin. Yerel Ollama için hizmetin çalışması ve modelin kurulu olması gerekir. OpenAI kullanırsanız anahtarı işletim sistemi kasasına kaydedin. Model fiyatlarını ve harcama sınırını girin. Tahminler oturuma bağlıdır. İstek ve tekrar denemeler ücret oluşturabilir.

Onay vermeden önce gönderilecek metni, model adını ve dil çiftini inceleyin. Toplu işlemde istek ve karakter sınırlarını ayarlayın. Gelen önerileri kontrol edin, gerekirse değiştirin ve tek tek kabul veya reddedin. Kabul edilen öneriler taslağa dönüşür. Dosyaya uygulamak için Geçmiş akışını izleyin.

## Kısayollar

| macOS | Windows ve Linux | İşlem |
| --- | --- | --- |
| Cmd+F | Ctrl+F | Çeviri tablosunda ara |
| Cmd+Enter | Ctrl+Enter | Düzenleyicide taslağı kaydet |
| Cmd+S | Ctrl+S | Geçmişi aç ve taslakları incele |
| Escape | Escape | Düzenleyiciden çık. Metin değiştiyse onay istenir. |

Biçime göre düzenleme sınırları için [biçim kılavuzuna](docs/formats.md), terminal örnekleri için [CLI belgesine](docs/cli.md) bakın.
