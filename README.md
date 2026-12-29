# awwab-data

الملفات التي ينزّلها تطبيق «أوّاب» عند الحاجة: خطوط صفحات المصحف والتفاسير. التطبيق مجاني بالكامل وبلا إعلانات.

The files that the app Awwab downloads when they are needed: the page fonts of the mushaf, and the tafsirs.
They are in the [releases](../../releases). The app is free and has no ads.

## المصادر · Sources

| الملف · Pack | المحتوى · Content | المصدر · Source |
|---|---|---|
| `mushaf_01` … `mushaf_30` | خطوط صفحات مصحف المدينة، جزء في كل ملف · the page fonts of the Madinah mushaf, a juz in each | [مجمع الملك فهد](https://qurancomplex.gov.sa/)، عن طريق [QUL](https://qul.tarteel.ai/) |
| `tafsir_muyassar` | التفسير الميسر | [منصة المطورين بمجمع الملك فهد](https://qurancomplex.gov.sa/quran-dev/)، الإصدار 3.0 |
| `tafsir_saadi` | تفسير السعدي | [Islamic_database](https://github.com/alheekmahlib/Islamic_database) |
| `tafsir_ibn_kathir` | تفسير ابن كثير | نفسه · same |
| `tafsir_baghawi` | تفسير البغوي | نفسه · same |
| `tafsir_qurtubi` | تفسير القرطبي | نفسه · same |
| `tafsir_tabari` | تفسير الطبري | نفسه · same |
| `tafsir_jalalayn` | تفسير الجلالين | نفسه · same |
| `tafsir_wasit` | التفسير الوسيط لطنطاوي | نفسه · same |

## الحقوق · Rights

- خطوط المصحف ونصه وتخطيط صفحاته و«التفسير الميسر» من إنتاج مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة، وجميع حقوقها محفوظة له.
- The fonts, the text and the page layout of the mushaf, and al-Tafsir al-Muyassar, are the work of the King Fahd
  Glorious Quran Printing Complex, which keeps all rights in them. The font files are not modified.
- The other tafsirs belong to their authors and publishers.
- This repository grants no right in any of these files. To use them, go to their sources and follow their terms:
  among them, no ads that distract from reading the Quran.
- صاحب حق في أي ملف؟ افتح [issue](../../issues) وسيُزال. · Do you hold a right in a file? Open an issue and it will
  be removed.

## الصيغة · Format

- Each pack is a `tar.xz`. `manifest.json` has its size, its size when unpacked, and its SHA-256.
- `mushaf_NN`: `PPP.ttf`, one font for each page. The glyphs of a page begin at U+FC41, in the order of its words.
  They are the version 4 fonts, with the colours of tajweed.
- `tafsir_*`: `SSS.json`, one list for each surah, with an entry for each ayah: its text; or the number of the earlier
  ayah whose text explains both; or `null` when the book says nothing about it. In al-Muyassar and al-Jalalayn, the
  words of the Quran are in ﴿ ﴾.
- The words of the tafsirs are those of the sources. Only the markup, the repeated spaces and the ayah numbers at the
  start of al-Muyassar were removed.
- `tool/build.js` makes the packs.

## التحقق · Checks

- All 604 fonts were compared with those that Quran.com serves: 598 are the same byte for byte, and 6 (pages 324, 390,
  391, 466, 473 and 474) differ only in the date of their version.
- The file of al-Muyassar has the SHA-256 that the Complex publishes.
