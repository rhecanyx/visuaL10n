# VisuaL10n — Codex Proje Başlangıç ve Kapsam Dokümanı

**Rhecanyx Open Source | Localization Studio**  
**Tarih:** 22 Aralık 2026 · **Belge sürümü:** 1.0  
Bu belge geliştirme hedefidir; mevcut uygulama veya yayınlanmış özellik listesi değildir.

## 1. Codex'e görev

VisuaL10n isimli açık kaynaklı, local-first, geliştirici odaklı, görsel masaüstü yerelleştirme stüdyosunu geliştir. Bu belgeyi ürün şartnamesi olarak kullan. Yüzeysel bir demo değil, aşamalı olarak çalışan gerçek ürün oluştur.

Önce depoyu, AGENTS.md, mevcut dosyaları, lisansı, bağımlılıkları ve marka varlıklarını incele. Depo boşsa temel mimariyi kur; mevcut kullanıcı değişikliklerine dokunma. Kullanılacak kütüphanelerin güncel, uyumlu sürümlerini resmi dokümanlarından doğrula. Desteklenmeyen paket veya sürüm uydurma, kilit dosyalarını commit et.

Her fazda planla → uygula → test et → hataları düzelt → belgeyi güncelle → sonuçları raporla. Test edilen ve edilemeyen özellikleri ayır. README.md, CHANGELOG.md, docs/roadmap.md ve gerekiyorsa docs/architecture.md dosyalarını her anlamlı değişiklikte güncelle. Test verisini gerçek ürün verisi gibi sunma. Çalışmayan butonlar, sahte metrikler ve yanlış yayın durumu üretme. Kullanıcı onayı olmadan push, release, üretim dağıtımı, ücretli servis çağrısı veya kapsam dışı dosya işlemi yapma. Küçük mantıksal commit'ler öner.

## 2. Ürün vizyonu

VisuaL10n, çok dilli yazılım projelerindeki çeviri dosyalarını aynı çalışma alanında düzenleyen, karşılaştıran, eksik ya da hatalı çevirileri belirleyen, kaynak kodundaki key kullanımlarını denetleyen ve gerektiğinde AI ile öneri üreten bir masaüstü aracıdır.

- Bir projedeki bütün diller, dosyalar ve namespace'ler tek görsel matriste.
- Kaynak dosyaları esas alır; çeviriler kullanıcının kendi dosya sisteminde ve Git deposunda kalır.
- Hesap veya zorunlu bulut servisi yok; temel işlevler internet olmadan çalışır.
- AI isteğe bağlıdır. Kullanıcı kendi API anahtarını veya yerel modeli seçebilir.
- Basit, hızlı, etkili, kapsamlı. Kullanıcıyı terminal/IDE akışından koparmamalı.
- Hedef kullanıcı: React, React Native, Expo, Next.js, Vue, Angular, Laravel ve legacy PHP, WordPress, Flutter, Android/iOS, Python/Django, Java, .NET geliştiricileri; çevirmenler ve küçük ekipler.

## 3. Marka kimliği

| Alan | Değer |
|---|---|
| Ürün | **VisuaL10n** (V + isua + L + 10 + n) |
| Açılım | Visual Localization |
| Alt başlık | Open-source Localization Studio |
| GitHub repo | visual10n (Rhecanyx hesabı altında; adresi doğrula) |
| Önerilen subdomain | https://visual10n.rhecanyx.com |
| Bundle kimliği önerisi | com.rhecanyx.visual10n |
| Slogan | Every language. One workspace. |
| Website ifade | VisuaL10n. In motion. |
| Birincil renk | #A3E635 (limon yeşili) |
| Ara ton | #65A30D |
| Derin renk | #15803D (zümrüt) |
| Koyu zemin | #0B101C |
| Açık metin | #F8FAFC |

Rhecanyx ailesi: Ankh, Devriva, Cavlix, MCPViS, Reqapit ve VisuaL10n. Ortak profesyonel, modern, geometrik tasarım dilini koru; her ürün kendi rengini ve logosunu taşır. Başvuru siteleri: https://ankh.rhecanyx.com, https://devriva.rhecanyx.com, https://cavlix.rhecanyx.com. Arayüzü birebir kopyalama.

Kullanıcı tarafından hazırlanan V/L geometrik amblem ve isimli logo dosyalarını assets/branding altında kullan. Koyu temada Visua beyaz, L10n lime; açık temada Visua koyu ve L10n yeşil. PNG şeffaflığını ve kenarları kontrol et; temiz vektörel kaynak öner, var olmayan logoyu teslim edilmiş gibi gösterme. Uygulama ikonu ve favicon için ayrı boyutlar, platforma uygun paketleme. Uluslararası marka uygunluğu kesinleşmiş sayılmamalı.

## 4. Önerilen teknoloji ve mimari

- Tauri 2 + Rust backend; React + TypeScript + Vite frontend.
- Tailwind CSS veya eşdeğer tasarım sistemi; CSS theme token'ları, erişilebilir headless bileşenler.
- TanStack Table + sanallaştırma veya eşdeğeri; büyük çeviri matrisi için şart.
- Zustand veya eşdeğeri hafif durum yönetimi. Monaco / CodeMirror 6 için performans ve erişilebilirlik karşılaştırması; ham editörü lazy-load et.
- SQLite: projeler, metadata, cache, taslaklar, yerel TM/glossary, işlem geçmişi ve ayarlar. Şema migration'ları.
- Tipli Tauri IPC, Rust serde, yapılandırılmış error codes, event/progress ve cancellation.
- Dosya sistemi, parsing, Git, source scanner ve AI sağlayıcı işlemleri Rust'ta izole; React sunum ve UI state.
- Domain core UI veya provider bağımlılığı olmadan test edilebilir. Katmanlar: UI → IPC/application services → domain → infrastructure (format adapters, filesystem, storage, git, ai).
- Rust unit/integration test, TypeScript unit/UI test, gerçek masaüstü smoke ve mümkünse E2E.
- macOS öncelikli (Apple Silicon ve Intel); Windows ve Linux hedeflenir. Gerçekte test edilmeyen platform “destekleniyor” diye ilan edilmez.
- Kullanıcı uygulamasının UI dilleri ilk hedef EN, TR, DE, FR, ES, IT. Kullanıcı projelerinde herhangi bir BCP 47 locale ve özel locale mapping.
- İlk sürümde zorunlu account, ödeme, cloud sync, telemetry veya merkezi veritabanı yok.
- Node, Rust, paket yöneticisi ve framework sürümlerini Codex uyumluluk araştırması sonrası pinlesin; ADR ile kararları kaydetsin.

## 5. Ana kullanıcı akışı

1. Open project / Open files / Create localization project; örnek proje seçeneği.
2. Kullanıcı klasörü veya dosyaları seçer, tarama kapsamını onaylar.
3. Otomatik format/locale/namespace keşfi sonucu eşleştirmeyi doğrular; kaynak dil, hedef diller, ignore ve file mapping ayarları.
4. İptal edilebilir tarama; dashboard ve translation matrix.
5. Sorunları filtrele, kaynak/hedef karşılaştır, manuel düzenle veya AI önerisi al.
6. Taslağı doğrula, dosya bazlı gerçek diff önizlemesi, dosya seçimi ve açık onay.
7. Hash/conflict kontrolü ve güvenli yazma; sonucu yeniden analiz et.
8. Git diff/rapor/işlem geçmişi; kendi commit akışı.

AI önerisi üretmek ile dosyaya uygulamak ayrı işlemlerdir.

## 6. Workspaces ve dosya keşfi

- Birden fazla proje, son açılanlar, favoriler, proje adı, workspace ayarları.
- Monorepo: package/modül bazında ayrı namespace ve kaynak/target grupları. Key kimliği grup + context + gerçek path ile belirlenir.
- Kaynak dil (ör. en), hedefler, locale etiketi (pt-BR, zh-Hant, zh-Hans), fallback ve özel mapping; dil kodu olarak sadece iki harf dayatma.
- Otomatik dosya eşleştirme ve kullanıcı override: locales/en.json, i18n/tr/common.json, lang/en/messages.php, res/values-tr/strings.xml, lib/l10n/app_en.arb, locale/tr/LC_MESSAGES/django.po vb.
- Yeni locale ekleme, mevcut locale mapping düzenleme, namespace oluşturma, seçilen format ve hedef dosya yolu şablonu. Overwrite riskini preview et.
- Ignore kuralları: .gitignore, proje özel desenleri, varsayılan .git, node_modules, vendor, dist, build, .next, Pods, cache; explicit seçim olmadan dış kapsamı tarama.
- Dosya sayısı, boyut, derinlik, parse süresi, bellek ve concurrency sınırı. İptal ve ilerleme; tamamlanmamış tarama önceki başarılı snapshot'ı ezmesin.
- Watcher: debounce, disk değişikliği, silme/rename, incremental scan; kaydedilmemiş edit ile dış değişiklik conflict akışı.
- Symlink varsayılan kapalı; izinli root dışına kaçış engelli; canonical path ve izin kontrolü Rust tarafında.
- Workspace config isteğe bağlı, Git dostu ve secrets içermeyen export olarak paylaşılabilir; varsayılan metadata SQLite.

## 7. Format adapter'ları ve destek kapsamı

Her adapter detect, parse, normalize, diagnostics, previewPatch, write ve capability bilgisi sağlar. Format profili ve destek düzeyi UI'da görünür. Bilinmeyen format sessizce dönüştürülmez.

| Format | Özellikler | Faz |
|---|---|---|
| JSON | flat/nested, arrays, namespace, i18next ve next-intl | 1 |
| YAML/YML | nested, yorum, indent, güvenli anchor/alias | 1 |
| PHP | Laravel ve legacy, statik return array, literal key/value | 2 |
| GNU gettext PO/POT | msgid, msgstr, msgctxt, plural, fuzzy/obsolete, header | 3 |
| XML | Genel şema profili ve Android strings.xml, attributes, inline tags | 3 |
| Flutter ARB | @key / @@locale, metadata, ICU, placeholder | 6 |
| XLIFF 1.2/2.x | unit, segment, target, inline code | 6 |
| Apple .strings/.stringsdict | yorum, plural ve encoding | 6 |
| Apple .xcstrings | string catalog, locale/variation/status | 6 |
| Java .properties | escapes, multiline, comments | 6 |
| .NET RESX | data/value/comment, type metadata | 6 |
| CSV/TSV | sütun mapping, quoting, newline, BOM | 6 |
| JSON5/JSONC | yorum ve trailing comma (ayrı profil) | 6 |
| Qt TS ve diğerleri | adapter API üzerinden genişletme | Sonraki |

**Kritik kurallar**
- Değişmemiş dosya byte-for-byte aynı kalmalı; düzenlenen dosyada ilgisiz alanlara reformat uygulama. BOM, encoding, CRLF/LF, sıra, yorum, indent, escapes, metadata mümkün olduğunca korunur.
- Dotted literal key ile nested path ayrılır; array index ve namespace kimliği kaybolmaz.
- Duplicate key ve parse error satır/kolonla raporlanır; kayıplı parse üzerinden yazma yapılmaz.
- PHP include/require/eval çalıştırılmaz. Yalnız statik AST/literal parse. Dinamik expression, fonksiyon, include, birleştirme çözülemiyorsa read-only. PHP 5.3/5.6 uyumlu mevcut array syntax korunur.
- XML DTD ve external entity/network resolution kapalı; resource schema/inline code korunur. YAML custom tag yürütülmez; parse limits ve anchor expansion sınırı.
- PO context, plural, comments, flags ve headers korunur; POT kaynak şablon olarak ele alınır; fuzzy ile reviewed karıştırılmaz.
- ARB/xcstrings/XLIFF metadata ve variation'lar düz stringe indirgenmez. Bilinmeyen alanlar korunur.
- String olmayan değerler ve metadata çevrilmez; kullanıcı onayı olmayan format dönüşümü yok.
- Kayıpsız yazma doğrulanamıyorsa read-only veya güvenli export; uyarı ve diff ile açıkça göster. “Read-only”, “Write supported”, “Round-trip tested” durumları ayrı.
- Format başına fixture, round-trip ve minimal diff testleri zorunlu.

## 8. Arayüz ve ekranlar

Modern macOS-first profesyonel desktop UI, açık/koyu tema, compact density, tutarlı spacing, panel resize, keyboard shortcuts, accessible contrast, focus, screen reader ve reduced motion. Renk tek başına durum anlatmasın.

**App shell:** sol navigation (Projects, Overview, Translations, Issues, Source Scan, AI Translate, Memory, Glossary, Compare, History, Git, Reports, Settings). Üst bar: workspace, branch, global search, scan state, Review changes. Orta workspace: namespace tree + sanallaştırılmış matris + sağ edit/detay paneli. Dar pencerede detay drawer. Alt status bar: kaynak dil, sonuç sayısı, pending changes, son tarama. Empty/loading/error/partial/cancelled durumları. Cmd/Ctrl+K palette, Cmd/Ctrl+F search, Cmd/Ctrl+S review/save, undo/redo; klavye ile grid gezinme.

### 8.1 Dashboard
Kaynak key sayısı, kaynak dil, diller ve dosyalar, tamamlanma oranı; missing, empty, invalid, outdated, unused candidate, review pending. Dil bazında coverage ve pay/payda; kural türüne göre sorunlar, son tarama, son değişiklikler. Kartlar gerçek filtreye götürür. Taranmamış proje sıfır hata olarak gösterilmez.

### 8.2 Translation Matrix
- Satır: key; sütun: source + seçili locale'ler + status. Namespace/file tree, sütun seçme/sabitleme, yeniden boyutlandırma, arama/sort/multi-filter.
- Inline edit + sağ detay: multiline metin, kaynak/hedef yan yana, file:line, yorumlar, context, character count, placeholder tokens, plural/variant, raw/escaped preview, status.
- Add, rename, duplicate, delete keys, kaynak-hedef eşleştirme ve yeni dili doldurma: önce doğrulama ve diff; kodda otomatik refactor varsayılan kapalı.
- Multi-select; copy source, fill empty, change status, mark reviewed, AI suggestion; destructive bulk ayrı onay.
- Filters: missing, empty, untranslated candidate, source same, duplicate, type mismatch, invalid syntax/placeholders/plural, orphan, unused candidate, outdated, pending review, ignored, edited.
- Draft changes, undo/redo, unsaved exit uyarısı, external edit conflict.
- CSV/TSV matrix import/export; header/locale mapping ve preview; Excel formül injection'a karşı güvenli export seçeneği.
- Plural ve nested key'lerde context ile identity korunur; yanlış ad değiştirme ve conflict engellenir.

### 8.3 Issues & Quality Center
Her issue: code, severity (error/warning/info), locale, key, namespace, dosya/satır, kanıt, güven skoru, öneri; edit, recheck, ignore (gerekçeli, proje/key/kural bazlı). Otomatik düzeltme yalnız deterministik güvenli patch olabilir.

Kurallar:
- Missing, empty string, whitespace, null, ekstra key, type mismatch, duplicate ve parse error.
- Kaynakla hedefin aynı olması “olası çevrilmemiş” uyarısı; marka, URL, kod gibi false positive istisnaları. Farklı key aynı çeviri: öneri, silme yok.
- Placeholder uyumu: {name}, {{name}}, :name, %{name}, %s, %d, %1$s, %@, named/positional, ICU. Type/index/count kontrolü; dilde geçerli sıralama değişimini engelleme.
- ICU MessageFormat 1, plural/select/selectordinal ve locale'e uygun variantlar, other fallback. MF2 ayrı bir ileri/deneysel profil, desteklenmeyen syntax hata yaratmadan doğrulanmış sayılmaz.
- HTML/XML inline tags, markdown links, code blocks, URL, escapes, \\n, boşluk, satır sonları; HTML asla çalıştırılmaz.
- Glossary, do-not-translate, capitalization, punctuation, max length, unicode/RTL; locale kuralları dikkate alınır.
- Source fingerprint değişirse outdated/needs review; ilk taramada kanıtsız stale durumu verme.
- Opsiyonel heuristik dil tespiti ve tutarlılık, confidence ile; kesin hata gibi gösterme.
- Proje özel rule config, severity, allow/ignore pattern, placeholder dialect; regex ve parser kaynak sınırları.

### 8.4 Source Code Scan
- İzinli proje root'unda JS/TS/JSX/TSX, PHP, Vue öncelik; ileride Dart, Kotlin/Java, Swift, Python, Ruby, C#.
- Statik t('key'), i18n.t, $t, __(), trans(), @lang(), useTranslation namespace ve framework adapter'ları. AST analiz öncelikli; regex fallback güven seviyesi düşük.
- Kod referansı var ama çeviri key yok → file:line kanıtı.
- Çeviri key var ama statik kullanım bulunamadı → unused candidate/unknown. Dinamik key, runtime mapping, backend ve dış tüketici olasılığı; asla otomatik silme.
- İleri faz: hardcoded UI literal tespiti (log/ID/CSS/config ayır), key önerisi, kullanıcı onaylı code patch/diff; refactor varsayılan kapalı.
- Kullanıcı özel usage pattern / ignore, namespace mapping, referans listesi, incremental scanner, dış editörde seçili dosyayı açma.

### 8.5 Compare, History ve Undo
- Locale vs locale, dosya vs dosya, source vs target; structural ve line diff. Added/removed/changed, rename candidate; order-only ve semantic değişim ayrı.
- Snapshot history: before/after, tarih, origin (manual/AI/import/bulk), diff, dosya ve rollback state.
- Undo/redo: hash kontrolü, external changes ezilmez; conflict halinde manuel çözüm. Backup retention kullanıcı ayarlı; eski değerler hassas olabilir.
- İsteğe bağlı şeffaf import/export: merge policy, conflict resolution ve dry-run.

## 9. AI Translation, Translation Memory ve Glossary

### 9.1 AI provider
Tamamen opt-in. İlk hedef OpenAI veya OpenAI-compatible + yerel Ollama; sonraki adapter Gemini, Anthropic vb. Resmi API ve SDK güncelliğini doğrula; sağlayıcı entegrasyonu hazır olmadan UI'da çalışıyormuş gibi gösterme.

- BYOK; API key OS keychain/credential vault'ta. DB, log, config, Git, export plaintext key içermez.
- Provider/model/base URL, bağlantı testi sadece explicit kullanıcı aksiyonu, offline ve rate-limit UI.
- Dış provider'a yalnız seçili source/target/context ve kullanıcının seçtiği glossary gönder; bütün repo, .env, secret, gereksiz path/raw metadata gönderme.
- İşlem öncesi provider, veri kapsamı, dil, key sayısı, tahmini token/maliyet (fiyat biliniyorsa), batch sınırı. Fiyat tahmini garanti değildir.
- TLS, timeout, cancel, concurrency, budget, retry/backoff ve duplicate billing risk kontrolü; varsayılan harici ağ erişimi kapalı. Yerel endpoint ayrı profil.
- Ham prompt/response log varsayılan kapalı; log redaction.
- Source strings/AI çıktısı veri olarak ele alınır; iç talimatlar, kod/shell/HTML hiçbir şekilde çalıştırılmaz.

### 9.2 Çeviri akışı
- Tek entry, çoklu seçim, locale, namespace; missing only, retry, variants, retranslate, source tone, target audience, max length, terminology.
- Placeholder, inline code, tag, marka kelimesi ve URL korunumu; prompt sonrası gerçek validator çalışır.
- ID tabanlı yapılandırılmış sonuç; beklenmeyen, eksik veya duplicate ID, parse error, bozulan placeholder, yanlış type reddedilir.
- Mevcut değer varsayılan korunur. Overwrite ayrı onay.
- Öneri listesi → accept/reject/edit → draft → validate → gerçek diff → kullanıcı onayı → yazma. AI sonucu doğrudan disk dosyasına gitmez.
- Machine-translated ve human-reviewed farklı statüler. Source değişince review durumu refresh.

### 9.3 Translation Memory
Yerel TM: source/target locale, kaynak metin, çeviri, namespace/context, provenance, reviewed state, timestamp. Exact ve fuzzy match skoruyla öneri, otomatik overwrite yok. Context uyuşmazlığı korunur. Varsayılan proje scoped; kullanıcı isterse projeler arası seçili paylaşım. JSON/CSV export, ileri TMX; import preview ve duplicate control. Delete/purge ve retention; dış AI'ya bütün belleği gönderme.

### 9.4 Glossary
Terim, dil, tercih edilen çeviri, açıklama, case sensitivity, forbidden term ve “do not translate” (marka/ürün, API, code). Import/export CSV/TSV, ileri TBX. Kural doğrulama, AI için yalnız seçili terim bağlamı, birden fazla proje desteği.

## 10. Git, raporlar ve CLI

**Git:** repo algılama, branch, changed/untracked/conflict files ve çeviri bazlı diff/history (önce read-only). İleri explicit stage/commit yalnız seçili dosyalar, safe process args; shell string injection yok. Otomatik push, force push, checkout, reset, clean, rebase yok. Ağ işlemi ayrı onaylı. Git root izin kapsamını büyütmez.

**Reports:** dil coverage, issue dağılımı, missing/unused candidate, dosya/namespace, source scan ve AI job summary; JSON/CSV/Markdown, güvenli escaped HTML; sonraki PDF. Snapshot, scope, ignore, tarih ve filtreler raporda. Completion = geçerli dolu target source entries / eligible source entries, plural için gerekli variantlar; 0 payda N/A. Coverage, validation ve review oranlarını ayrı göster.

**CLI/CI (ileri):** aynı Rust core ile scan, validate, diff, report, export, import --dry-run, apply. Read-only default, explicit write. JSON/konsol çıkışı, severity threshold nonzero exit code. GitHub Actions örneği; test edilen platformları açıkla. Harici AI ve write komutları özel opt-in; non-interactive CI davranışları belgeli.

## 11. Güvenli yazma protokolü (zorunlu)

1. File snapshot: canonical izinli path, hash, format, encoding, AST/raw.
2. UI değişikliği draft'a işler; disk değişmez.
3. Domain patch üret; dosya bazlı gerçek diff, yeni/silinen dosya ve uyarılar görünür.
4. Adapter output'u yeniden parse et; type, duplicate, placeholder ve locale kurallarını doğrula.
5. Kullanıcı seçili değişiklikleri onaylar. İzin/path, symlink ve base hash yeniden kontrol edilir; conflict varsa dur.
6. Aynı filesystem temporary file, flush ve OS uyumlu atomik replace. Ownership/permission, encoding ve newline korunabildiği ölçüde korunur.
7. Multi-file batch için recovery journal, backup ve rollback; tam atomiklik sağlanamıyorsa kısmi yazma ve geri alma durumu açık raporlanır. Crash recovery test et.
8. Reparse, hash güncelle, analysis refresh, operation history.
9. Undo önce mevcut hash ile karşılaştırılır; dış değişiklikler sessizce ezilmez. Import/locale oluşturma da aynı protokolü kullanır.

Path traversal, symlink escape, race, zip-slip (arşiv import varsa), decompression ve disk space limitleri; gerçek kullanıcı dosyalarını test için değiştirme. Fixture üzerinde test et.

## 12. Veritabanı ve domain modeli

SQLite metadata/cache/taslak ve geçmiş için; asıl çeviri kaynağı proje dosyalarıdır.

| Tablo | Temel amaç / alanlar |
|---|---|
| workspaces | id, name, canonical_root, source_locale, settings, created_at |
| workspace_roots | workspace_id, path, access_scope |
| catalog_groups | id, workspace_id, namespace, format, mapping |
| locale_files | group_id, locale, relative_path, variant, encoding, hash, last_seen |
| entries | group_id, stable_key_identity, context, source_hash, variant_schema |
| entry_values | entry_id, file_id, type, value, raw_node_ref, status, review_source_hash |
| scan_runs | workspace_id, scope, state, time, summary |
| diagnostics | scan_id, entry/file, rule_code, severity, evidence, confidence |
| references | entry_id/candidate_key, file, line, usage_type, confidence |
| draft_changes | workspace_id, file_id, base_hash, patch, origin, state |
| operations & operation_files | before/after hash, backup_ref, batch state, timestamp |
| translation_memory | locales, source, target, context, provenance, review |
| glossary_terms | project, term, locale, translation, rules, comments |
| ignored_issues | workspace, rule, scope, pattern, reason |
| ai_jobs | provider, model, counts, state, error category; secret/raw yok |
| preferences | theme, UI language, shortcuts, retention |
| schema_migrations | version, checksum |

FK, unique constraint (group+context+key identity), index ve WAL stratejisi benchmark ile belirlenir. Transaction sınırları, migration/recovery, cache purge, yedek ve retention. Sırlar DB'de plaintext yer almaz; cache hatası kaynak dosyalarını değiştirmez.

## 13. Tipli IPC ve repo düzeni

Komut grupları:
- workspace: list, open/create, authorizeRoot, updateSettings, removeFromRecent.
- scan: start/cancel/progress/snapshot/rescanFiles.
- catalog: listGroups/locales/entries, getEntryDetail (pagination ve filters).
- edit: createDraft, updateDraft, previewPatch, validatePatch, applyPatch, discardDraft, undoOperation.
- issues: query, recheck, ignore/unignore.
- sourceScan: start, cancel, listReferences.
- ai: listProviders, testConnection, startJob, cancelJob, suggestions.
- memory/glossary: list, search, CRUD, import/export.
- git: status, diff, history; ileri controlled stage/commit.
- report/export, settings/preferences, updater/manualCheck.
- Events: scoped progress, errors ve completion; IPC çağrısında project/permission/path validation.

Önerilen dizin yapısı:
- src/app (shell, routing, theme), src/features (workspace, dashboard, translations, issues, scanner, ai, memory, glossary, compare, history, git, reports, settings).
- src/components (shared UI), src/lib (typed IPC client, i18n, contracts).
- src-tauri/src (commands, services, startup).
- crates/visual10n-core (domain), visual10n-formats (adapters), visual10n-scanner, visual10n-storage, visual10n-ai, ileri visual10n-cli. İhtiyaç oluşana kadar modüler biçimde ayır, gereksiz crate çoğaltma.
- assets/branding, tests/fixtures, docs/architecture, docs/adr, docs/formats, docs/security, .github/workflows.
- README.md, CHANGELOG.md, AGENTS.md, CONTRIBUTING.md, SECURITY.md, LICENSE, THIRD_PARTY_NOTICES.md.

## 14. Güvenlik, gizlilik ve performans

- Tauri v2 capabilities en az yetki; unrestricted FS/shell/process frontend'e açılmaz. Rust komutları kapsam ve yol kontrolü yapar. CSP, remote navigation ve arbitrary JS kapalı; external link default browser.
- Güvenli parser; untrusted file/XML/HTML/Markdown/AI text escape/sanitize, PHP çalıştırma yok; safety limits, fuzz/property tests.
- Secrets OS keychain, logları maskeli, dosya içeriği veya path telemetriye gönderilmez. İlk sürümde telemetri yok; daha sonra explicit opt-in ve şeffaf policy.
- Secrets içermeyen workspace export; local cache, TM/glossary/history purge; proje kaynakları silinmez.
- Signed updater ve doğrulanmış GitHub Releases/endpoint, manuel check, download/install/restart onayı, başarısız update recovery. İmza anahtarı yalnız güvenli CI.
- Performans: virtualized table, pagination, indeksler, incremental scan, bounded jobs, debounce, lazy editor; main thread bloklanmaz. Hedef: 10.000 key × 10 dilde akıcı scroll ve arama; 50.000 key stress. Gerçek Mac M2 sınıfı ortamda RAM/süre ölçülmeden vaat verme.
- Platform ayrımı: CI compile ile gerçek macOS/Windows/Linux testi ayrı. Native permissions, notarization, signing, updater two-version testleri; “yayınlandı” yalnız doğrulanınca.

## 15. Test ve kabul kriterleri

- Her format: normal/bozuk, duplicate, BOM/encoding, CRLF, escapes, nested/literal keys, Unicode/RTL, plural, unknown fields, yorum ve order, büyük dosya. Round-trip ve minimal diff.
- Validation: named/positional placeholders, ICU nesting, locale plural, source equal, approved ignore, missing/empty/orphan farkları.
- Filesystem: permission denied, symlink/path escape, readonly, concurrent edit, write failure/disk full simulation, partial batch/recovery, atomic strategy, undo conflict.
- Scanner: namespace, static/dynamic key, false positives, ignore, cancellation, hardcoded text heuristics.
- AI: mock provider ile timeout, retry, malformed response, duplicate/missing ID, prompt injection data, invalid placeholders, key redaction, budget, user review olmadan write yok; gerçek harici çağrı default suite'te yok.
- UI: gerçek workspace seçimi, dashboard, table edit, preview/apply, undo, source navigation, filters, language selector, keyboard-only, theme, empty/error/loading, responsive panels ve büyük grid.
- Git/CLI: read-only, no shell injection, dry-run hash unchanged, nonzero exit codes, conflict.
- SQLite migration ve recovery, eski version fixture, bozuk DB hatası; kullanıcı dosyası korunur.
- E2E örneği: en.json ve tr.json aç → eksik key bul → draft çeviri → placeholder kontrolü → diff → apply → disk parse ve hash → dış edit conflict → undo.
- CI: Rust fmt/clippy/test, TypeScript lint/typecheck/test, dependency/license/security audit, build matrix. Gerçek test komutlarını README'ye ekle; başarısız kontrolleri gizleme.
- Release: native launch, signed/notarized artifact doğrulaması, clean install, update test, manual permission checks; yayın ayrı kullanıcı onayı.

## 16. Aşamalı roadmap

| Faz | Teslimat | Kabul |
|---|---|---|
| 0 | Repo, Tauri shell, UI theme, logo, typed IPC, SQLite, docs, CI | Açılabilen uygulama ve temel test; minimum permission |
| 1 | Workspace/file discovery, JSON/YAML read, matrix, scan cancel | Gerçek örnek proje eşlemesi; no writes |
| 2 | JSON/YAML/PHP edit, patch/preview/apply, conflict, undo | Güvenli yazma ve round-trip testleri |
| 3 | PO/POT/XML, kalite kuralları, dashboard, matrix import/export, diff | İstenen beş format, gerçek sorun/coverage ve diff |
| 4 | Source scan, unused candidates, Git read-only, history, reports | Kanıt ve güven seviyesi, no auto-delete |
| 5 | BYOK/yerel AI, Translation Memory, Glossary | Mock test, user opt-in, validated suggestion, secret güvenliği |
| 6 | ARB/XLIFF/Apple/RESX/properties/CSV/JSONC ve diğer formatlar | Adapter capability ve round-trip tests |
| 7 | CLI, CI integration, project config export, advanced rules | Dry-run, exit codes, güvenli otomasyon |
| 8 | Benchmark, QA, packaging/signing/updater, website, release | Gerçek test kanıtı ve ayrı yayın onayı |

Faz 0–3 çekirdek ilk ürün hedefi, sonrası tam ürün yol haritasıdır. Başlangıçta vaat edilen JSON, PO, PHP, YAML, XML için gerçek güvenli edit desteği doğrulanmadan tam ürün ilan edilmez. Özellik modül sayısına değil çalışan kabul kriterlerine göre tamamlanır. MVP'yi aşırı karmaşıklaştırma.

## 17. README, dokümantasyon ve açık kaynak

Her özellik değişikliğinde ilgili docs ve README'yi güncelle:
- Overview, amaç, local-first model, gerçek ekran görüntüleri (demo ise etiketle), gereksinimler, kurulum/build/test komutları.
- Feature status: Implemented & tested / Implemented but not verified / Planned. Supported format tablosu, variant, read/write/round-trip ve known limitations.
- Platform ve release durumu; doğrulanmamış imza/installer iddiası yok.
- Gizlilik, AI opt-in, dışarı giden veri kapsamı, secret storage.
- README EN öncelikli, Türkçe çeviri; diğer UI dillerini ayrı yönet.
- CHANGELOG: Added, Changed, Fixed, Security, Known limitations.
- docs/roadmap: faz checklist ve test sonuçları; docs/architecture: domain katmanları, IPC/data flow, SQLite migrations; docs/formats: format kısıtları ve fixture; docs/security: izinler, parser, rollback, AI network.
- AGENTS.md: proje prensipleri, test komutları, README/CHANGELOG güncelleme, kullanıcı dosyalarını koruma, dürüst status.
- CONTRIBUTING, SECURITY, LICENSE, THIRD_PARTY_NOTICES, issue/PR templates. Lisans önerisi MIT veya Apache-2.0; mevcut Rhecanyx tercihine göre kullanıcıyla kesinleştir, dependency ve asset lisanslarını kontrol et.
- Release notes, screenshot yönergeleri, gerçekten test edilen platformlar.
- Otomatik yayın, tag/push veya dış ağ işlemi kullanıcı onayı olmadan yapılmasın.

## 18. Website ve dağıtım planı

Sonraki faz: visual10n.rhecanyx.com ve Rhecanyx Open Source sayfasına bağlantı. Ortak hero yapısı: koyu zemin, geometrik V/L amblem, VisuaL10n. In motion., kısa değer önerisi. Lime/emerald vurgular. Menü: Modules, Development, About, Rhecanyx.

Modül sayfaları: workspace, editor/formats, validation, source scan, AI, TM/glossary, compare, Git, reports, privacy. Module kartları gerçek geliştirme durumuna göre. İndirme ve GitHub linkleri yalnız gerçek, doğrulanmış URL mevcutsa aktif; aksi halde Coming soon/In development. Public source ve installer yoksa bunu açıkça belirt. Privacy, erişilebilirlik, SEO, responsive ve gerçek screenshot. DNS, site yayınlama ve bağış bağlantısı ayrı kullanıcı kararı; hiçbir özellik bağış şartına bağlı değil.

## 19. Definition of Done

- Gerçek proje dosyaları izinli kapsamda okunur ve doğru eşleştirilir.
- Çeviri matrisi ve temel edit akışı gerçek verilerle çalışır; dirty/conflict ve önizleme görünür.
- JSON, YAML, PHP, PO ve XML adapter'larının söz dizimi kapsamları belgelenmiş ve round-trip testleri mevcut.
- Eksik, fazla, boş, placeholder/plural hatası raporlanır; unused yalnız aday; otomatik silme yok.
- AI olmadan temel ürün çalışır; AI varsa optional BYOK ve preview, kullanıcı review olmadan disk değişmez.
- Disk hash, path ve atomic/recovery testleri geçer; dış değişiklik ezilmez.
- Diff, import/export, history/undo ve report modülleri gerçek veriye dayanır.
- README/CHANGELOG/roadmap ve status gerçek; test/packaging sonuçları raporlanmış; yayın ayrı onay.

## 20. Codex'e ilk çalışma emri

Bu belgeyi docs/PRODUCT_SPEC.md olarak repo içinde koru; README ve AGENTS.md'de referans ver. İlk turda tüm fazları tek seferde bitirmeye çalışma. Depo ve mevcut dosyaları analiz et, faz 0 planını yaz ve uygula:

1. Repo durumunu, mevcut değişiklik ve araçları raporla.
2. Framework/adapter adaylarının güncel dokümanı ve lisanslarını doğrula.
3. Tauri shell, modern UI layout, tema renkleri, marka varlıkları, UI i18n temeli ve en az yetkili capabilities.
4. Workspace selection + SQLite migration + örnek fixture + typed IPC temeli. Henüz implement edilmemiş modüller Planned veya gizli.
5. Lint, typecheck, unit tests, clippy, build ve mümkünse desktop smoke. Çalıştırılamayanları gerekçesiyle raporla.
6. README/CHANGELOG/AGENTS/roadmap/architecture/security ve format durum tablosu güncel olsun.
7. Phase 0 sonucu, kalan engeller ve Phase 1 için somut görev listesi ver.

## 21. Resmî başvuru kaynakları

Kütüphane sürümlerini ve davranışlarını geliştirirken yeniden doğrula. Bu bağlantılar mevcut uygulamanın tamamlandığı anlamına gelmez.

- Tauri v2: https://v2.tauri.app/
- Tauri capabilities: https://v2.tauri.app/security/capabilities/
- GNU gettext manual: https://www.gnu.org/software/gettext/manual/
- ICU formatting: https://unicode-org.github.io/icu/userguide/format_parse/
- Apple String Catalog: https://developer.apple.com/documentation/xcode/localizing-and-varying-text-with-a-string-catalog
- Flutter internationalization: https://docs.flutter.dev/ui/accessibility-and-internationalization/internationalization
- Android string resources: https://developer.android.com/guide/topics/resources/string-resource
- IETF BCP 47 dil etiketleri: https://www.rfc-editor.org/rfc/rfc5646
- SQLite: https://www.sqlite.org/docs.html

---

**Rhecanyx — VisuaL10n. Every language. One workspace.**

