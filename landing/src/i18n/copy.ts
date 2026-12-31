/**
 * Landing page copy.
 *
 * Flat key → string maps. English is rendered into the HTML at build time so the
 * page is complete without JavaScript; Indonesian is applied client-side by
 * `src/scripts/i18n.ts`.
 *
 * Keys ending in `.html` are inserted as HTML and must only ever hold trusted
 * static markup written here — never user input.
 */

export type Lang = 'en' | 'id';

export const en: Record<string, string> = {
  'meta.title': 'TypeArabic — write Arabic on a Latin keyboard',
  'meta.description':
    'A modern successor to ArabicPad. Type Arabic phonetically on any Latin keyboard, with harakat-aware search and real typography. Free and open source.',
  'meta.image.alt':
    'TypeArabic — write Arabic on the keyboard you already have. Type a b t and get ابت.',

  'nav.why': 'Why',
  'nav.features': 'Features',
  'nav.type': 'Typography',
  'nav.download': 'Download',
  'nav.lang': 'Language',
  'nav.footer': 'Footer',

  'hero.title': 'Write Arabic on the keyboard you already have.',
  'hero.lede.html':
    'Type <strong>a b t</strong> and get <span class="arabic">ابت</span>. TypeArabic maps your Latin keys to Arabic letters by sound, so you never install an Arabic keyboard layout or memorise a new one.',
  'hero.cta.download': 'Download',
  'hero.cta.source': 'View source',
  'hero.note': 'Free and open source · Windows, Linux, macOS · 2.5 MB installer',

  'why.title': 'ArabicPad taught a generation to type Arabic. Then it stopped.',
  'why.body':
    'The last release was 2011. It is Windows-only, it defaults to 72-point Arial on a blank window, and two of its key mappings are genuinely ambiguous. TypeArabic keeps the idea and fixes the parts that got in the way.',
  'why.old.title': 'ArabicPad 1.4',
  'why.old.year': '2011 · Windows only',
  'why.old.0': 'h produces both ح and ه',
  'why.old.1': 'ee, ii and uu for tanwin',
  'why.old.2': 'One document, no autosave',
  'why.old.3': 'Literal search only',
  'why.old.4': 'No encoding control',
  'why.old.5': 'No way to learn the layout',
  'why.new.title': 'TypeArabic',
  'why.new.year': '2026 · Windows, Linux, macOS',
  'why.new.0': 'h is ه, H is ح',
  'why.new.1': 'Tanwin on Shift',
  'why.new.2': 'Tabs, autosave, crash recovery',
  'why.new.3': 'Search that ignores harakat',
  'why.new.4': 'UTF-8, UTF-16 and Windows-1256',
  'why.new.5': 'A keyboard map that teaches itself',

  'features.title': 'Built for people who write Arabic without an Arabic keyboard.',
  'features.0.title': 'No key does double duty',
  'features.0.body':
    'ArabicPad mapped h to both ح and ه. Here h is ه and H is ح, so you never guess which letter you will get.',
  'features.1.title': 'Tanwin on Shift',
  'features.1.body':
    'The old ee / ii / uu sequences collided with real doubled letters. Shift+E, I and U give the three tanwin directly.',
  'features.2.title': 'Hamza carriers on Alt',
  'features.2.body':
    'Alt+a, Alt+i, Alt+w and Alt+y produce the four hamza forms, leaving a, i, w and y free for their own letters.',
  'features.3.title': 'Jawi letters built in',
  'features.3.body':
    'The six Malay letters sit on Shift, with a dedicated Jawi layout and a palette for the ones you rarely need.',
  'features.4.title': 'Search that ignores harakat',
  'features.4.body':
    'Type كتاب and find كِتَابٌ. Alef, ya and ta marbuta can be unified too, so spelling variants stop hiding results.',
  'features.5.title': 'Marks stay with their letter',
  'features.5.body':
    'Combining marks are kept in canonical order, and Ctrl+Backspace deletes a whole letter with its marks instead of half a cluster.',

  'type.title': 'Typography that respects the script.',
  'type.body':
    'Arabic needs more leading than Latin at the same size, because marks sit above and below the baseline. The editor defaults to 21px with 1.9 line-height and a 72-character column, and every one of those is adjustable.',
  'type.naskh': 'Noto Naskh Arabic — the default',
  'type.amiri': 'Amiri — the alternate',
  'type.footnote':
    'Both faces ship with the app, so a document looks the same on a machine that has neither. Export to HTML embeds the font in the file itself.',

  'download.title': 'Download',
  'download.body':
    'Installers are built from the same source you can read. No account, no telemetry, no network access after install.',
  'download.cta.latest': 'Latest release',
  'download.cta.source': 'Build from source',
  'download.platform.windows': 'Windows',
  'download.platform.windows.meta': 'NSIS installer · 2.5 MB',
  'download.platform.linux': 'Linux',
  'download.platform.linux.meta': 'deb, rpm, or AppImage · 2.9 MB',
  'download.platform.macos': 'macOS',
  'download.platform.macos.meta': 'dmg · Apple silicon and Intel · 2.9 MB',
  'download.platform.link': 'Download',
  'download.other': 'Need it for {others}?',
  'download.other.link': 'See all releases',
  'download.other.or': 'or',
  'download.notes.linux.html':
    '<strong>Linux:</strong> prefer the <code>.deb</code> or <code>.rpm</code>. The AppImage is about 78 MB because it bundles WebKitGTK so it runs on any distribution; the packages use the copy your system already has.',
  'download.notes.unsigned.html':
    '<strong>Unsigned builds.</strong> Windows SmartScreen and macOS Gatekeeper will warn on first launch — click “More info” → “Run anyway” on Windows, or right-click → Open on macOS. Signing certificates are not set up yet. Building from source gives you the same code without the warning.',

  'footer.license': 'TypeArabic · MIT licensed',
  'footer.keymaps': 'Keymaps',
  'footer.design': 'Design',

  'demo.label': 'Try it — type on your keyboard',
  'demo.clear': 'Clear',
  'demo.placeholder': 'Click here, then press a, b, t…',
  'demo.hint': 'Space and Enter work too. Nothing leaves your browser.',
  'demo.aria': 'Arabic typing demo',
};

export const id: Record<string, string> = {
  'meta.title': 'TypeArabic — tulis Arab di keyboard Latin',
  'meta.description':
    'Penerus modern ArabicPad. Menulis Arab secara fonetis di keyboard Latin apa pun, dengan pencarian sadar-harakat dan tipografi sungguhan. Gratis dan open source.',
  'meta.image.alt':
    'TypeArabic — ketik tulisan Arab dengan keyboard yang sudah kamu punya. Ketik a b t, keluar ابت.',

  'nav.why': 'Mengapa',
  'nav.features': 'Fitur',
  'nav.type': 'Tipografi',
  'nav.download': 'Unduh',
  'nav.lang': 'Bahasa',
  'nav.footer': 'Tautan kaki halaman',

  'hero.title': 'Ketik tulisan Arab dengan keyboard yang sudah kamu punya.',
  'hero.lede.html':
    'Ketik <strong>a b t</strong>, keluar <span class="arabic">ابت</span>. TypeArabic memetakan tombol Latin kamu ke huruf Arab berdasarkan bunyi — tanpa memasang tata letak keyboard Arab, tanpa menghafal susunan baru.',
  'hero.cta.download': 'Unduh',
  'hero.cta.source': 'Lihat sumber',
  'hero.note': 'Gratis dan sumber terbuka · Windows, Linux, macOS · installer 2,5 MB',

  'why.title': 'ArabicPad mengajari satu generasi menulis Arab. Lalu berhenti.',
  'why.body':
    'Rilis terakhirnya tahun 2011. Hanya untuk Windows, defaultnya Arial 72 poin di jendela kosong, dan dua pemetaan tombolnya benar-benar ambigu. TypeArabic mempertahankan idenya dan memperbaiki bagian yang menghalangi.',
  'why.old.title': 'ArabicPad 1.4',
  'why.old.year': '2011 · Hanya Windows',
  'why.old.0': 'h menghasilkan ح dan ه sekaligus',
  'why.old.1': 'ee, ii, dan uu untuk tanwin',
  'why.old.2': 'Satu dokumen, tanpa simpan otomatis',
  'why.old.3': 'Hanya pencarian literal',
  'why.old.4': 'Tanpa kendali encoding',
  'why.old.5': 'Tidak ada cara mempelajari tata letak',
  'why.new.title': 'TypeArabic',
  'why.new.year': '2026 · Windows, Linux, macOS',
  'why.new.0': 'h adalah ه, H adalah ح',
  'why.new.1': 'Tanwin di Shift',
  'why.new.2': 'Tab, simpan otomatis, pemulihan setelah crash',
  'why.new.3': 'Pencarian yang mengabaikan harakat',
  'why.new.4': 'UTF-8, UTF-16, dan Windows-1256',
  'why.new.5': 'Peta keyboard yang mengajari dirinya sendiri',

  'features.title': 'Dibuat untuk orang yang menulis Arab tanpa keyboard Arab.',
  'features.0.title': 'Tidak ada tombol berfungsi ganda',
  'features.0.body':
    'ArabicPad memetakan h ke ح dan ه sekaligus. Di sini h adalah ه dan H adalah ح, jadi kamu tidak pernah menebak huruf apa yang keluar.',
  'features.1.title': 'Tanwin di Shift',
  'features.1.body':
    'Urutan ee / ii / uu yang lama bertabrakan dengan huruf ganda sungguhan. Shift+E, I, dan U langsung menghasilkan ketiga tanwin.',
  'features.2.title': 'Pembawa hamzah di Alt',
  'features.2.body':
    'Alt+a, Alt+i, Alt+w, dan Alt+y menghasilkan keempat bentuk hamzah, sehingga a, i, w, dan y tetap bebas untuk hurufnya sendiri.',
  'features.3.title': 'Huruf Jawi sudah tersedia',
  'features.3.body':
    'Keenam huruf Melayu ada di Shift, dengan tata letak Jawi khusus dan palet untuk huruf yang jarang dipakai.',
  'features.4.title': 'Pencarian yang mengabaikan harakat',
  'features.4.body':
    'Ketik كتاب dan temukan كِتَابٌ. Alif, ya, dan ta marbuta juga bisa disatukan, jadi variasi ejaan tidak lagi menyembunyikan hasil.',
  'features.5.title': 'Tanda tetap menempel pada hurufnya',
  'features.5.body':
    'Tanda gabung disimpan dalam urutan kanonis, dan Ctrl+Backspace menghapus satu huruf beserta tandanya, bukan setengah klaster.',

  'type.title': 'Tipografi yang menghormati aksara.',
  'type.body':
    'Arab membutuhkan jarak baris lebih besar daripada Latin pada ukuran yang sama, karena tanda berada di atas dan di bawah garis dasar. Editor default ke 21px dengan line-height 1,9 dan kolom 72 karakter, dan semuanya bisa diatur.',
  'type.naskh': 'Noto Naskh Arabic — bawaan',
  'type.amiri': 'Amiri — alternatif',
  'type.footnote':
    'Kedua huruf disertakan dalam aplikasi, jadi dokumen tampil sama di mesin yang tidak punya keduanya. Ekspor ke HTML menyematkan huruf di dalam berkasnya.',

  'download.title': 'Unduh',
  'download.body':
    'Installer dibangun dari sumber yang sama yang bisa kamu baca. Tanpa akun, tanpa telemetri, tanpa akses jaringan setelah dipasang.',
  'download.cta.latest': 'Rilis terbaru',
  'download.cta.source': 'Bangun dari sumber',
  'download.platform.windows': 'Windows',
  'download.platform.windows.meta': 'Installer NSIS · 2,5 MB',
  'download.platform.linux': 'Linux',
  'download.platform.linux.meta': 'deb, rpm, atau AppImage · 2,9 MB',
  'download.platform.macos': 'macOS',
  'download.platform.macos.meta': 'dmg · Apple silicon dan Intel · 2,9 MB',
  'download.platform.link': 'Unduh',
  'download.other': 'Butuh untuk {others}?',
  'download.other.link': 'Lihat semua rilis',
  'download.other.or': 'atau',
  'download.notes.linux.html':
    '<strong>Linux:</strong> utamakan <code>.deb</code> atau <code>.rpm</code>. AppImage sekitar 78 MB karena menyertakan WebKitGTK agar berjalan di distribusi apa pun; paketnya memakai salinan yang sudah ada di sistem kamu.',
  'download.notes.unsigned.html':
    '<strong>Build tanpa tanda tangan.</strong> Windows SmartScreen dan macOS Gatekeeper akan memperingatkan saat pertama dibuka — klik “More info” → “Run anyway” di Windows, atau klik kanan → Open di macOS. Sertifikat penandatanganan belum disiapkan. Membangun dari sumber memberi kode yang sama tanpa peringatan.',

  'footer.license': 'TypeArabic · Lisensi MIT',
  'footer.keymaps': 'Peta tombol',
  'footer.design': 'Desain',

  'demo.label': 'Coba — ketik di keyboard kamu',
  'demo.clear': 'Hapus',
  'demo.placeholder': 'Klik di sini, lalu tekan a, b, t…',
  'demo.hint': 'Spasi dan Enter juga berfungsi. Tidak ada yang keluar dari browser kamu.',
  'demo.aria': 'Demo menulis Arab',
};

export const copy: Record<Lang, Record<string, string>> = { en, id };
