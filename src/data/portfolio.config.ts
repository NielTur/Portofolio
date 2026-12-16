import type {
  LocalizedText,
  PortfolioConfig,
  ProjectScreenshotSlot,
} from '../types/portfolio';

const KLIKBERES_SCREENSHOTS: ProjectScreenshotSlot[] = [
  {
    id: 'klikberes-customer-home',
    label: { en: 'Customer Home', id: 'Beranda Customer' },
    caption: {
      en: 'Customer mobile landing view featuring the promotional banner and four household service categories.',
      id: 'Tampilan beranda mobile Customer yang menampilkan banner promo dan empat kategori layanan rumah tangga.',
    },
    imageUrl: 'images/klikberes/customer-home.jpg',
    role: { en: 'Customer', id: 'Customer' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-customer-checkout',
    label: { en: 'Order Checkout', id: 'Checkout Pesanan' },
    caption: {
      en: 'Service selection screen showing five house-cleaning items (pick 1–3) and Rumah/Apartemen property options.',
      id: 'Layar pemilihan layanan yang menampilkan lima item Bersih-Bersih Rumah (pilih 1–3) serta opsi Rumah/Apartemen.',
    },
    imageUrl: 'images/klikberes/customer-checkout.jpg',
    role: { en: 'Customer', id: 'Customer' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-customer-payment',
    label: { en: 'Status & Midtrans Payment', id: 'Status & Pembayaran Midtrans' },
    caption: {
      en: 'Upfront payment prompt with the Bayar Sekarang (Midtrans) button and total order amount (Rp 175.000).',
      id: 'Layar konfirmasi pembayaran di muka dengan tombol Bayar Sekarang (Midtrans) dan total pesanan (Rp 175.000).',
    },
    imageUrl: 'images/klikberes/customer-payment.jpg',
    role: { en: 'Customer', id: 'Customer' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-customer-matching',
    label: { en: 'Paid Status & Mitra Matching', id: 'Status Paid & Pencarian Mitra' },
    caption: {
      en: 'Post-payment waiting state (PAID) running automated Mitra matching (Sedang Mencari Mitra, max 3 attempts).',
      id: 'Status pasca-pembayaran (PAID) yang menjalankan pencarian Mitra otomatis (Sedang Mencari Mitra, maksimal 3 percobaan).',
    },
    imageUrl: 'images/klikberes/customer-matching.jpg',
    role: { en: 'Customer', id: 'Customer' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-customer-tracking',
    label: { en: 'Live Order Tracking', id: 'Lacak Pesanan' },
    caption: {
      en: 'Four-stage order tracker (Bayar → Mitra → Kerja → Selesai) that refreshes status automatically every 10 seconds.',
      id: 'Pelacak pesanan empat tahap (Bayar → Mitra → Kerja → Selesai) yang memperbarui status otomatis setiap 10 detik.',
    },
    imageUrl: 'images/klikberes/customer-tracking.jpg',
    role: { en: 'Customer', id: 'Customer' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-mitra-home',
    label: { en: 'Mitra Home', id: 'Beranda Mitra' },
    caption: {
      en: 'Service partner dashboard featuring the Online toggle, completed job count, monthly earnings, and active skills.',
      id: 'Dasbor mitra layanan yang menampilkan tombol Online, jumlah pekerjaan selesai, pendapatan bulanan, dan keahlian aktif.',
    },
    imageUrl: 'images/klikberes/mitra-home.jpg',
    role: { en: 'Mitra', id: 'Mitra' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-mitra-offer',
    label: { en: 'Incoming Order Offer', id: 'Tawaran Pesanan Masuk' },
    caption: {
      en: 'Timed incoming Paid order offer (00:54 countdown shown) with Tolak and Terima Order actions.',
      id: 'Tawaran pesanan masuk berstatus Paid dengan hitung mundur (00:54) serta tombol Tolak dan Terima Order.',
    },
    imageUrl: 'images/klikberes/mitra-offer.jpg',
    role: { en: 'Mitra', id: 'Mitra' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-mitra-task',
    label: { en: 'Mitra Task Details', id: 'Detail Tugas Mitra' },
    caption: {
      en: 'Active job view supporting Siap → OTW → Kerja → Selesai status transitions plus Telepon and Chat actions.',
      id: 'Tampilan tugas aktif dengan transisi status Siap → OTW → Kerja → Selesai serta tombol Telepon dan Chat.',
    },
    imageUrl: 'images/klikberes/mitra-task.jpg',
    role: { en: 'Mitra', id: 'Mitra' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-mitra-proof',
    label: { en: 'Completion Photo Proof', id: 'Laporan Foto Penyelesaian' },
    caption: {
      en: 'Work completion submission screen allowing gallery or camera photo upload with an optional note.',
      id: 'Layar pengiriman laporan penyelesaian pekerjaan dengan unggah foto dari galeri atau kamera serta catatan opsional.',
    },
    imageUrl: 'images/klikberes/mitra-proof.jpg',
    role: { en: 'Mitra', id: 'Mitra' },
    orientation: 'portrait',
  },
  {
    id: 'klikberes-admin-dashboard',
    label: { en: 'Web Admin Dashboard', id: 'Dashboard Admin Web' },
    caption: {
      en: 'Web administration panel with four KPI cards, 14-day bar chart, category doughnut, 12-month trend line, and Excel (.xlsx) export.',
      id: 'Panel administrasi web dengan empat kartu KPI, grafik batang 14 hari, donat kategori, tren 12 bulan, dan ekspor Excel (.xlsx).',
    },
    imageUrl: 'images/klikberes/admin-dashboard.jpg',
    role: { en: 'Admin', id: 'Admin' },
    orientation: 'landscape',
  },
];

const KLIKBERES_GALLERY_NOTICE: LocalizedText = {
  en: 'Screenshots are taken from the KlikBeres user manual using dummy test data. The login flow uses the JasaRumahan label matching the GitHub repository, no public deployment is currently active, and dense account/order tables containing test phone numbers are omitted for privacy.',
  id: 'Tangkapan layar diambil dari buku panduan pengguna KlikBeres menggunakan data uji dummy. Layar masuk memakai label JasaRumahan sesuai repositori GitHub, belum ada deployment publik yang aktif, dan tabel akun/pesanan yang memuat nomor telepon uji tidak ditampilkan demi privasi.',
};

export const portfolioConfig: PortfolioConfig = {
  githubUsername: 'NielTur',
  siteUrl: 'https://niel-porto.vercel.app',
  siteTitle: 'Dhaniel Faturahman | Personal & Developer Portfolio',
  siteDescription:
    'Personal and developer portfolio of Dhaniel Faturahman (Niel) — Information Systems student at UBSI and aspiring backend developer building web applications with Laravel, PHP, and MySQL.',
  email: 'dhanielfaturahman87@gmail.com',
  /**
   * Place the real CV PDF in `public/cv/Dhaniel-Faturahman-CV.pdf` and set
   * `cvUrl: 'cv/Dhaniel-Faturahman-CV.pdf'` to enable direct downloads.
   */
  cvUrl: '',
  cvFilename: 'Dhaniel-Faturahman-CV.pdf',
  excludedRepos: ['tokoweb', 'EA'],
  repoHomepageOverrides: {
    Portofolio: 'https://niel-porto.vercel.app',
  },

  hero: {
    topLabel: 'Dhaniel Faturahman',
    creatorBadgePrefix: {
      en: 'Portfolio of',
      id: 'Portofolio',
    },
    creatorHandle: 'Niel',
    eyebrowTagline: {
      en: 'Personal & Developer Portfolio',
      id: 'Portofolio Pribadi & Developer',
    },
    japaneseTagline: 'ソフトウェア開発者',
    secondaryTagline: {
      en: 'Information Systems Student | Aspiring Backend Developer',
      id: 'Mahasiswa Sistem Informasi | Calon Backend Developer',
    },
    giantBackdropWord: 'NIEL',
    portraitImage: 'images/hero-portrait.png',
    portraitAlt: {
      en: 'Stylized blue-toned editorial portrait illustration representing Dhaniel Faturahman (Niel)',
      id: 'Ilustrasi potret editorial bernuansa biru untuk Dhaniel Faturahman (Niel)',
    },
    cardName: 'Dhaniel Faturahman',
    cardDescription: {
      en: 'Information Systems student at UBSI building structured backend web systems with Laravel, PHP, and MySQL, alongside hands-on mobile exploration in Flutter.',
      id: 'Mahasiswa Sistem Informasi UBSI yang membangun sistem backend web terstruktur dengan Laravel, PHP, dan MySQL, serta eksplorasi aplikasi mobile dengan Flutter.',
    },
    ctaPrimary: {
      en: 'Explore Projects',
      id: 'Lihat Proyek',
    },
    ctaCv: {
      en: 'Download CV',
      id: 'Unduh CV',
    },
    ctaCvUnavailable: {
      en: 'CV on Request',
      id: 'CV via Permintaan',
    },
    ctaSecondary: {
      en: 'Contact',
      id: 'Kontak',
    },
  },

  bio: {
    preferredName: 'Niel',
    fullName: 'Dhaniel Faturahman',
    role: {
      en: 'Information Systems Student',
      id: 'Mahasiswa Sistem Informasi',
    },
    location: 'Indonesia',
    availability: {
      en: 'Open to Work',
      id: 'Terbuka untuk Bekerja',
    },
    headline: {
      en: 'Building structured, reliable backend systems while growing through real projects.',
      id: 'Membangun sistem backend yang terstruktur dan andal sambil terus bertumbuh lewat proyek nyata.',
    },
    motto: 'Always learning, building, and improving.',
    personalTitle: {
      en: 'Personal Side',
      id: 'Sisi Pribadi',
    },
    personalParagraphs: [
      {
        en: 'Hi, I am Dhaniel Faturahman — usually called Niel. Outside writing code, I enjoy clear visual presentation, structured storytelling, and exploring how modern AI tools can assist research and everyday problem solving.',
        id: 'Halo, saya Dhaniel Faturahman — akrab disapa Niel. Di luar menulis kode, saya menyukai penyajian visual yang rapi, penulisan yang terstruktur, serta mengeksplorasi bagaimana perkakas AI modern dapat membantu riset dan pemecahan masalah sehari-hari.',
      },
      {
        en: 'My time as an article writer and pre-publication reviewer in UKM Jurnalistik UBSI sharpened how I communicate technical ideas clearly, check details carefully, and collaborate smoothly inside a team.',
        id: 'Pengalaman saya sebagai penulis artikel dan peninjau pra-publikasi di UKM Jurnalistik UBSI mengasah cara saya menyampaikan ide teknis secara jelas, memeriksa detail dengan teliti, dan berkolaborasi secara efektif di dalam tim.',
      },
    ],
    professionalTitle: {
      en: 'Professional Focus',
      id: 'Fokus Profesional',
    },
    professionalParagraphs: [
      {
        en: 'I am an undergraduate Information Systems student at Universitas Bina Sarana Informatika (UBSI, 2024 – Present) with a prior vocational foundation in Computer and Network Engineering (TKJ) from SMKN 1 Tarumajaya.',
        id: 'Saya adalah mahasiswa S1 Sistem Informasi di Universitas Bina Sarana Informatika (UBSI, 2024 – Sekarang) dengan latar belakang vokasi Teknik Komputer dan Jaringan (TKJ) dari SMKN 1 Tarumajaya.',
      },
      {
        en: 'My primary career interest is Backend Development. I work most closely with PHP, Laravel, and MySQL to build authentication flows, relational schemas, booking logic, and transactional web backends, while also using JavaScript, HTML, Dart, and Flutter across supporting web and mobile interfaces.',
        id: 'Minat karier utama saya adalah Backend Development. Saya paling intensif menggunakan PHP, Laravel, dan MySQL untuk membangun alur autentikasi, skema basis data relasional, logika reservasi, dan backend web transaksional, serta menggunakan JavaScript, HTML, Dart, dan Flutter untuk antarmuka web dan mobile pendukung.',
      },
      {
        en: 'As the main developer behind INAPIN — a multi-role Laravel 10 and MySQL villa reservation platform with Midtrans Snap payment integration — I focus on turning practical business workflows into clean, maintainable software.',
        id: 'Sebagai pengembang utama di balik INAPIN — platform reservasi vila multi-peran berbasis Laravel 10 dan MySQL dengan integrasi pembayaran Midtrans Snap — saya berfokus menerjemahkan alur bisnis nyata menjadi perangkat lunak yang bersih dan mudah dirawat.',
      },
    ],
    highlights: [
      {
        label: { en: 'Education', id: 'Pendidikan' },
        value: 'UBSI · SI',
      },
      {
        label: { en: 'Career Focus', id: 'Fokus Karier' },
        value: 'BACKEND',
      },
      {
        label: { en: 'Verified Certs', id: 'Sertifikat' },
        value: '14',
      },
      {
        label: { en: 'Status', id: 'Status' },
        value: 'OPEN',
      },
    ],
    coreFocus: [
      {
        id: 'backend-dev',
        title: { en: 'Backend Development', id: 'Pengembangan Backend' },
        description: {
          en: 'Multi-role authentication, MVC controllers, request validation, and scheduled lifecycle workflows in Laravel and PHP.',
          id: 'Autentikasi multi-peran, controller MVC, validasi input, dan alur kerja terjadwal menggunakan Laravel dan PHP.',
        },
        tag: { en: 'Laravel · PHP', id: 'Laravel · PHP' },
      },
      {
        id: 'database-design',
        title: { en: 'Database Design', id: 'Perancangan Basis Data' },
        description: {
          en: 'Normalized MySQL schemas, foreign-key relations, migrations, and query integrity for reservation and transaction systems.',
          id: 'Skema MySQL ternormalisasi, relasi foreign key, migrasi, dan integritas kueri untuk sistem reservasi serta transaksi.',
        },
        tag: { en: 'MySQL · SQL', id: 'MySQL · SQL' },
      },
      {
        id: 'web-mobile',
        title: { en: 'Web & Mobile Learning', id: 'Pembelajaran Web & Mobile' },
        description: {
          en: 'Supporting interactive Blade/JavaScript interfaces and cross-platform Flutter exploration connected to structured backends.',
          id: 'Mendukung antarmuka interaktif Blade/JavaScript serta eksplorasi Flutter lintas platform yang terhubung ke backend terstruktur.',
        },
        tag: { en: 'JS · HTML · Flutter', id: 'JS · HTML · Flutter' },
      },
      {
        id: 'ai-workflow',
        title: { en: 'AI-Assisted Workflows', id: 'Alur Kerja Berbantuan AI' },
        description: {
          en: 'Applying AI agent fundamentals and modern developer tools responsibly for debugging, documentation, and faster learning.',
          id: 'Menerapkan dasar AI agent dan perkakas developer modern secara bertanggung jawab untuk debugging, dokumentasi, dan percepatan belajar.',
        },
        tag: { en: 'IBM SkillsBuild · Tooling', id: 'IBM SkillsBuild · Tooling' },
      },
    ],
    education: [
      {
        institution: 'Universitas Bina Sarana Informatika (UBSI)',
        degree: {
          en: 'Undergraduate Student',
          id: 'Mahasiswa S1',
        },
        major: {
          en: 'Information Systems',
          id: 'Sistem Informasi',
        },
        period: {
          en: '2024 – Present (Expected 2028)',
          id: '2024 – Sekarang (Target 2028)',
        },
        summary: {
          en: 'Studying information systems analysis, relational database design, software engineering fundamentals, and practical web application development. Passed the PHPID × UBSI Database Systems competency exam and co-created the HKI-registered TITIP-KRL program.',
          id: 'Mempelajari analisis sistem informasi, perancangan basis data relasional, fondasi rekayasa perangkat lunak, serta pengembangan aplikasi web praktis. Lulus uji kompetensi Sistem Basis Data PHPID × UBSI dan turut menciptakan program komputer TITIP-KRL yang tercatat HKI.',
        },
      },
      {
        institution: 'SMKN 1 Tarumajaya',
        degree: {
          en: 'Vocational High School (SMK)',
          id: 'Sekolah Menengah Kejuruan (SMK)',
        },
        major: {
          en: 'Computer and Network Engineering (TKJ)',
          id: 'Teknik Komputer dan Jaringan (TKJ)',
        },
        period: {
          en: '2021 – 2024',
          id: '2021 – 2024',
        },
        summary: {
          en: 'Built foundational knowledge in computer hardware, operating systems, networking fundamentals, and technical troubleshooting prior to specializing in software and backend development.',
          id: 'Membangun fondasi pengetahuan pada perangkat keras komputer, sistem operasi, dasar jaringan komputer, dan pemecahan masalah teknis sebelum mendalami pengembangan perangkat lunak dan backend.',
        },
      },
    ],
  },

  experience: [
    {
      id: 'ukm-jurnalistik-ubsi',
      type: 'organization',
      role: {
        en: 'Article Writer & Pre-Publication Reviewer',
        id: 'Penulis Artikel & Peninjau Pra-Publikasi',
      },
      organization: 'UKM Jurnalistik UBSI — Redaksi Division',
      period: {
        en: '2025 – 2026',
        id: '2025 – 2026',
      },
      summary: {
        en: 'Contributed to the campus editorial division by drafting articles and reviewing peer submissions for clarity, factual accuracy, and readability prior to publication.',
        id: 'Berkontribusi pada divisi redaksi kampus dengan menulis artikel serta meninjau naskah rekan tim dari sisi kejelasan, ketepatan fakta, dan keterbacaan sebelum dipublikasikan.',
      },
      responsibilities: [
        {
          en: 'Drafted structured articles covering campus activities and student-relevant topics.',
          id: 'Menulis artikel terstruktur mengenai kegiatan kampus dan topik yang relevan bagi mahasiswa.',
        },
        {
          en: 'Reviewed and proofread draft articles for grammar, tone, and consistency before publication.',
          id: 'Meninjau dan menyunting draf artikel dari segi tata bahasa, nada penulisan, dan konsistensi sebelum terbit.',
        },
        {
          en: 'Coordinated with fellow Redaksi members to meet scheduled publication deadlines.',
          id: 'Berkoordinasi dengan anggota divisi Redaksi lainnya untuk memenuhi tenggat waktu publikasi.',
        },
      ],
    },
    {
      id: 'software-project-development',
      type: 'project',
      role: {
        en: 'Primary & Sole Developer — INAPIN, KlikBeres & Projects',
        id: 'Pengembang Utama & Tunggal — INAPIN, KlikBeres & Proyek',
      },
      organization: 'Academic & Independent Development',
      period: {
        en: '2025 – Present',
        id: '2025 – Sekarang',
      },
      summary: {
        en: 'Built the INAPIN villa reservation platform (as primary developer) and the KlikBeres home-services marketplace from scratch (as sole application developer), alongside maintaining web projects on GitHub.',
        id: 'Membangun platform reservasi vila INAPIN (sebagai pengembang utama) serta marketplace jasa rumahan KlikBeres dari nol (sebagai pengembang tunggal aplikasi), sekaligus memelihara proyek web lainnya di GitHub.',
      },
      responsibilities: [
        {
          en: 'Built core Laravel 10 and MySQL architecture for INAPIN across Customer, Owner, and Admin workflows alongside 2 QA testers and 1 documentation writer.',
          id: 'Membangun arsitektur inti Laravel 10 dan MySQL untuk INAPIN mencakup alur Customer, Owner, dan Admin bersama 2 penguji QA dan 1 penulis dokumentasi.',
        },
        {
          en: 'Implemented date-overlap booking validation, Midtrans Snap sandbox checkout, Leaflet map integration, and automated reservation status expiry.',
          id: 'Mengimplementasikan validasi tumpang tindih tanggal booking, pembayaran Midtrans Snap sandbox, integrasi peta Leaflet, dan pembaruan status reservasi otomatis.',
        },
        {
          en: 'Independently built the entire KlikBeres (jasa-rumahan) application from scratch — Laravel backend, Customer and Mitra Flutter apps, and Web Admin — for a 5-member UBSI academic project (presented with no revisions requested), alongside maintaining this portfolio.',
          id: 'Membangun seluruh aplikasi KlikBeres (jasa-rumahan) secara mandiri dari nol — backend Laravel, aplikasi Flutter Customer dan Mitra, serta Admin Web — untuk proyek akademik UBSI beranggotakan 5 orang (dipresentasikan tanpa permintaan revisi dosen), sekaligus memelihara situs portofolio ini.',
        },
      ],
      link: {
        label: { en: 'Read INAPIN Case Study', id: 'Baca Studi Kasus INAPIN' },
        to: '/projects/inapin',
      },
    },
    {
      id: 'pt-bimaruna-jaya',
      type: 'internship',
      role: {
        en: 'Administration & Documentation Intern',
        id: 'Magang Administrasi & Dokumentasi',
      },
      organization: 'PT Bimaruna Jaya',
      period: {
        en: 'December 2022 – March 2023',
        id: 'Desember 2022 – Maret 2023',
      },
      summary: {
        en: 'Completed a vocational school internship focused on operational administration and logistics document handling (non-software role), strengthening workplace discipline and record accuracy.',
        id: 'Menjalani praktik kerja lapangan SMK yang berfokus pada administrasi operasional dan pengelolaan dokumen logistik (peran non-perangkat lunak), memperkuat disiplin kerja dan ketelitian pencatatan.',
      },
      responsibilities: [
        {
          en: 'Handled container entry and exit documentation accurately for daily operational records.',
          id: 'Menangani dokumen keluar-masuk kontainer secara teliti untuk pencatatan operasional harian.',
        },
        {
          en: 'Managed incoming and outgoing administrative correspondence and filing.',
          id: 'Mengelola surat-menyurat administrasi masuk dan keluar beserta pengarsipannya.',
        },
        {
          en: 'Distributed physical documents reliably between internal divisions.',
          id: 'Mendistribusikan dokumen secara tepat waktu antar divisi internal perusahaan.',
        },
      ],
    },
  ],

  skills: [
    {
      id: 'php',
      name: 'PHP',
      category: 'languages',
      proficiency: 'practical',
      summary: {
        en: 'Server-side business logic, object-oriented controllers and models, validation, and transactional web application workflows.',
        id: 'Logika bisnis sisi server, controller dan model berorientasi objek, validasi, serta alur aplikasi web transaksional.',
      },
      iconKey: 'php',
      projects: [
        { label: 'INAPIN', to: '/projects/inapin' },
        { label: 'KlikBeres', to: '/projects/klikberes' },
      ],
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'languages',
      proficiency: 'practical',
      summary: {
        en: 'Client-side interactivity, DOM updates, asynchronous requests, and third-party browser integrations such as Leaflet and Flatpickr.',
        id: 'Interaktivitas sisi klien, pembaruan DOM, permintaan asinkron, serta integrasi pustaka browser seperti Leaflet dan Flatpickr.',
      },
      iconKey: 'javascript',
      projects: [
        { label: 'INAPIN', to: '/projects/inapin' },
        { label: 'Portfolio', to: 'https://github.com/NielTur/Portofolio', external: true },
      ],
    },
    {
      id: 'html',
      name: 'HTML',
      category: 'languages',
      proficiency: 'practical',
      summary: {
        en: 'Semantic page markup, accessible forms, and structured Laravel Blade templates for responsive web interfaces.',
        id: 'Markup halaman semantik, formulir yang aksesibel, serta template Laravel Blade terstruktur untuk antarmuka web responsif.',
      },
      iconKey: 'html',
      projects: [
        { label: 'INAPIN', to: '/projects/inapin' },
        { label: 'Portfolio', to: 'https://github.com/NielTur/Portofolio', external: true },
      ],
    },
    {
      id: 'dart',
      name: 'Dart',
      category: 'languages',
      proficiency: 'working',
      summary: {
        en: 'Strongly typed application logic, asynchronous flows, and modular data models for Flutter mobile apps.',
        id: 'Logika aplikasi bertipe kuat, pemrograman asinkron, dan model data modular untuk aplikasi mobile Flutter.',
      },
      iconKey: 'dart',
      projects: [
        { label: 'KlikBeres', to: '/projects/klikberes' },
      ],
    },
    {
      id: 'laravel',
      name: 'Laravel',
      category: 'frameworks',
      proficiency: 'practical',
      summary: {
        en: 'Primary backend framework: multi-guard session auth, Eloquent ORM relationships, migrations, Artisan schedulers, and Midtrans integration.',
        id: 'Framework backend utama: autentikasi multi-guard, relasi Eloquent ORM, migrasi, penjadwal Artisan, dan integrasi Midtrans.',
      },
      iconKey: 'laravel',
      projects: [
        { label: 'INAPIN', to: '/projects/inapin' },
        { label: 'KlikBeres', to: '/projects/klikberes' },
      ],
    },
    {
      id: 'flutter',
      name: 'Flutter',
      category: 'frameworks',
      proficiency: 'working',
      summary: {
        en: 'Cross-platform mobile UI screens and reusable widget structures used in multi-app monorepo development.',
        id: 'Layar antarmuka mobile lintas platform dan struktur widget reusable dalam pengembangan monorepo multi-aplikasi.',
      },
      iconKey: 'flutter',
      projects: [
        { label: 'KlikBeres', to: '/projects/klikberes' },
      ],
    },
    {
      id: 'mysql',
      name: 'MySQL',
      category: 'database',
      proficiency: 'practical',
      summary: {
        en: 'Relational schema modeling, foreign-key constraints, migrations, date-range availability queries, and transactional record management.',
        id: 'Pemodelan skema relasional, constraint foreign key, migrasi, kueri ketersediaan rentang tanggal, dan pengelolaan data transaksi.',
      },
      iconKey: 'mysql',
      projects: [
        { label: 'INAPIN', to: '/projects/inapin' },
        { label: 'KlikBeres', to: '/projects/klikberes' },
      ],
    },
    {
      id: 'github',
      name: 'GitHub',
      category: 'tools',
      proficiency: 'practical',
      summary: {
        en: 'Version control workflows, branching, commit tracking, issue coordination, and public repository publishing.',
        id: 'Alur kontrol versi, manajemen branch, pelacakan commit, koordinasi proyek, dan publikasi repositori.',
      },
      iconKey: 'github',
      projects: [
        { label: 'INAPIN', to: '/projects/inapin' },
        { label: 'KlikBeres', to: '/projects/klikberes' },
        { label: 'Portfolio', to: 'https://github.com/NielTur/Portofolio', external: true },
      ],
    },
    {
      id: 'vscode',
      name: 'Visual Studio Code',
      category: 'tools',
      proficiency: 'practical',
      summary: {
        en: 'Daily code editor for PHP/Laravel, TypeScript, Blade, SQL inspection, and integrated Git and terminal workflows.',
        id: 'Editor kode harian untuk PHP/Laravel, TypeScript, Blade, pemeriksaan SQL, serta alur Git dan terminal terintegrasi.',
      },
      iconKey: 'vscode',
      projects: [
        { label: 'INAPIN', to: '/projects/inapin' },
        { label: 'KlikBeres', to: '/projects/klikberes' },
        { label: 'Portfolio', to: 'https://github.com/NielTur/Portofolio', external: true },
      ],
    },
    {
      id: 'google-antigravity',
      name: 'Google Antigravity',
      category: 'tools',
      proficiency: 'working',
      summary: {
        en: 'Agentic development environment used to accelerate architecture planning, codebase exploration, and portfolio iteration.',
        id: 'Lingkungan pengembangan agentic yang digunakan untuk mempercepat perencanaan arsitektur, eksplorasi basis kode, dan iterasi portofolio.',
      },
      iconKey: 'antigravity',
      projects: [
        { label: 'Portfolio', to: 'https://github.com/NielTur/Portofolio', external: true },
      ],
    },
  ],

  inapinCaseStudy: {
    slug: 'inapin',
    title: 'INAPIN',
    subtitle: {
      en: 'Multi-Role Villa Reservation & Payment Web Platform',
      id: 'Platform Web Reservasi Vila & Pembayaran Multi-Peran',
    },
    status: {
      en: 'Completed — Local Development',
      id: 'Selesai — Pengembangan Lokal',
    },
    category: {
      en: 'Featured Case Study · Backend & Full-Stack Web',
      id: 'Studi Kasus Utama · Backend & Full-Stack Web',
    },
    repositoryUrl: 'https://github.com/NielTur/Inapin',
    period: {
      en: 'Semester 4 Project · 2026',
      id: 'Proyek Semester 4 · 2026',
    },
    role: {
      en: 'Primary Developer',
      id: 'Pengembang Utama',
    },
    teamSize: 4,
    summary: {
      en: 'A Laravel 10 and MySQL villa booking system built around three isolated authentication guards (Customer, Owner, Admin), date-overlap availability validation, Leaflet map search, Midtrans Snap sandbox payments, and automated reservation lifecycle transitions.',
      id: 'Sistem reservasi vila berbasis Laravel 10 dan MySQL dengan tiga guard autentikasi terpisah (Customer, Owner, Admin), validasi ketersediaan anti-bentrok tanggal, peta Leaflet, pembayaran Midtrans Snap sandbox, dan transisi status reservasi otomatis.',
    },
    overview: [
      {
        en: 'INAPIN connects villa seekers, villa owners, and platform administrators inside one structured web application. Customers can browse approved listings, inspect locations and facilities, pick non-overlapping stay dates, pay through Midtrans Snap (sandbox), and leave verified reviews after checkout.',
        id: 'INAPIN menghubungkan pencari vila, pemilik vila, dan administrator platform dalam satu aplikasi web terstruktur. Customer dapat menelusuri vila yang disetujui, memeriksa lokasi dan fasilitas, memilih tanggal menginap tanpa bentrok, membayar melalui Midtrans Snap (sandbox), dan memberi ulasan terverifikasi setelah checkout.',
      },
      {
        en: 'Owners manage their own property catalog, photos, online reservations, walk-in bookings (cash or Midtrans), and check-in/check-out transitions, while Administrators moderate villa listings, manage user accounts, and monitor platform-wide orders.',
        id: 'Owner mengelola katalog properti, foto, reservasi online, pemesanan walk-in (tunai atau Midtrans), serta proses check-in/check-out, sementara Admin memoderasi pengajuan vila, mengelola akun pengguna, dan memantau seluruh pesanan platform.',
      },
    ],
    background: [
      {
        en: 'Built as a Semester 4 Information Systems project using Agile/Scrum and UML modeling across a planned ~12-week schedule, INAPIN modeled the real operational rules of villa rentals: keeping unapproved listings off the public catalog, preventing double-booked date ranges, expiring unpaid reservations within 30 minutes, and keeping Customer, Owner, and Admin permissions strictly separated.',
        id: 'Dibangun sebagai proyek Semester 4 Sistem Informasi menggunakan metodologi Agile/Scrum dan pemodelan UML dalam rencana jadwal ~12 minggu, INAPIN memodelkan aturan operasional nyata penyewaan vila: menyembunyikan vila yang belum disetujui dari katalog publik, mencegah bentrok tanggal pemesanan, membatalkan reservasi belum dibayar dalam 30 menit, serta memisahkan hak akses Customer, Owner, dan Admin.',
      },
      {
        en: 'The application is currently completed for local development and evaluation using Midtrans sandbox mode — no public production deployment is active yet.',
        id: 'Aplikasi ini telah selesai pada tahap pengembangan dan evaluasi lokal menggunakan mode sandbox Midtrans — belum ada deployment produksi publik yang aktif saat ini.',
      },
    ],
    stack: [
      {
        group: { en: 'Backend', id: 'Backend' },
        items: ['PHP 8.1+', 'Laravel 10', 'Laravel Sanctum 3.3', 'GuzzleHTTP 7', 'MySQL'],
      },
      {
        group: { en: 'Frontend', id: 'Frontend' },
        items: ['Blade Templates', 'Bootstrap 5', 'HTML / CSS / JS', 'Axios'],
      },
      {
        group: { en: 'Payments & Maps', id: 'Pembayaran & Peta' },
        items: ['Midtrans PHP SDK 2.6', 'Midtrans Snap (Sandbox)', 'Leaflet 1.9 + OSM Nominatim', 'Flatpickr'],
      },
      {
        group: { en: 'Tooling', id: 'Perkakas' },
        items: ['Vite 5', 'Composer', 'Artisan Scheduler (pemesanan:auto-update)', 'Git & GitHub'],
      },
    ],
    features: [
      {
        title: { en: 'Multi-Guard Role Authentication', id: 'Autentikasi Multi-Guard Berbasis Peran' },
        description: {
          en: 'Three dedicated session guards (web for Customer, owner for Owner, admin for Admin without self-registration) isolate routes, dashboards, and account controls.',
          id: 'Tiga session guard terpisah (web untuk Customer, owner untuk Owner, admin untuk Admin tanpa registrasi mandiri) memisahkan rute, dasbor, dan kontrol akun.',
        },
        roleScope: { en: 'Customer · Owner · Admin', id: 'Customer · Owner · Admin' },
      },
      {
        title: { en: 'Villa Search, Filtering & Maps', id: 'Pencarian, Filter & Peta Vila' },
        description: {
          en: 'Public catalog supports filtering by available dates, city/name/address, sub-district (kecamatan), price range, guest capacity, bedrooms, and rating, paired with Leaflet 1.9 and OSM Nominatim geocoding.',
          id: 'Katalog publik mendukung filter tanggal tersedia, kota/nama/alamat, kecamatan, rentang harga, kapasitas tamu, jumlah kamar, dan rating, dipadukan dengan Leaflet 1.9 dan geocoding OSM Nominatim.',
        },
        roleScope: { en: 'Public · Customer', id: 'Publik · Customer' },
      },
      {
        title: { en: 'Overlap-Checked Booking Flow', id: 'Alur Booking Anti-Bentrok Tanggal' },
        description: {
          en: 'Flatpickr blocks already-booked dates on the client while Villa::isBookedBetween() validates date overlaps server-side and sets a 30-minute expires_at window for pending payments.',
          id: 'Flatpickr memblokir tanggal yang sudah dipesan di sisi klien, sementara Villa::isBookedBetween() memvalidasi tumpang tindih tanggal di sisi server dan menetapkan batas expires_at 30 menit untuk pembayaran tertunda.',
        },
        roleScope: { en: 'Customer · Owner', id: 'Customer · Owner' },
      },
      {
        title: { en: 'Midtrans Snap Payment & Callback', id: 'Pembayaran Midtrans Snap & Callback' },
        description: {
          en: 'Generates Midtrans Snap tokens for sandbox checkout and handles CSRF-exempt POST /pembayaran/callback notifications verified with SHA-512 signature checks.',
          id: 'Membuat token Midtrans Snap untuk checkout sandbox dan menangani notifikasi POST /pembayaran/callback bebas CSRF dengan pemeriksaan tanda tangan SHA-512.',
        },
        roleScope: { en: 'Customer · System', id: 'Customer · Sistem' },
      },
      {
        title: { en: 'Owner Operations & Walk-In Orders', id: 'Operasional Owner & Pesanan Walk-In' },
        description: {
          en: 'Owners can create/edit villas, remove individual gallery documents, record walk-in bookings (cash or Midtrans), cancel bookings, and toggle check-in/check-out states.',
          id: 'Owner dapat menambah/mengubah vila, menghapus foto dokumen galeri, mencatat pesanan walk-in (tunai atau Midtrans), membatalkan pesanan, serta mengubah status check-in/check-out.',
        },
        roleScope: { en: 'Owner', id: 'Owner' },
      },
      {
        title: { en: 'Admin Moderation & Verified Reviews', id: 'Moderasi Admin & Ulasan Terverifikasi' },
        description: {
          en: 'Admins approve, reject, deactivate, or reactivate submitted villas with notes. Customers may submit one review per villa only after a checked_out stay, automatically recalculating villa.ulasan.',
          id: 'Admin menyetujui, menolak, menonaktifkan, atau mengaktifkan kembali vila dengan catatan. Customer hanya dapat mengirim satu ulasan per vila setelah status checked_out, yang otomatis memperbarui rata-rata villa.ulasan.',
        },
        roleScope: { en: 'Admin · Customer', id: 'Admin · Customer' },
      },
    ],
    contribution: {
      summary: {
        en: 'Served as the Primary Developer in a 4-person academic team, designing and implementing the Laravel backend architecture, MySQL schema, payment and map integrations, and core customer/owner Blade interfaces.',
        id: 'Berperan sebagai Pengembang Utama dalam tim akademik beranggotakan 4 orang, merancang dan mengimplementasikan arsitektur backend Laravel, skema MySQL, integrasi pembayaran dan peta, serta antarmuka Blade inti customer/owner.',
      },
      highlights: [
        {
          en: 'Architected 3 separate authentication guards, 9 domain Eloquent models, and 18 controllers across Admin, Owner, and Frontend namespaces.',
          id: 'Merancang 3 guard autentikasi terpisah, 9 model Eloquent domain, dan 18 controller pada namespace Admin, Owner, dan Frontend.',
        },
        {
          en: 'Implemented booking overlap validation, Midtrans Snap sandbox checkout & webhook handling, and the every-minute pemesanan:auto-update scheduler command.',
          id: 'Mengimplementasikan validasi tumpang tindih booking, checkout & webhook Midtrans Snap sandbox, serta perintah scheduler pemesanan:auto-update yang berjalan setiap menit.',
        },
        {
          en: 'Integrated Flatpickr date-range locking, Leaflet 1.9 map pins with Nominatim geocoding, and Bootstrap 5 responsive Blade layouts for customer and owner flows.',
          id: 'Mengintegrasikan penguncian tanggal Flatpickr, peta Leaflet 1.9 dengan geocoding Nominatim, serta tata letak Blade responsif Bootstrap 5 untuk alur customer dan owner.',
        },
      ],
      excludedScope: {
        en: 'Excludes the initial Admin UI implementation (handled separately), manual QA testing (2 QA testers), and formal project documentation & reports (1 documentation writer).',
        id: 'Tidak mencakup implementasi awal UI Admin (ditangani terpisah), pengujian QA manual (2 penguji QA), serta penyusunan dokumentasi & laporan proyek formal (1 penulis dokumentasi).',
      },
    },
    team: [
      {
        role: { en: 'Main Developer (Dhaniel)', id: 'Pengembang Utama (Dhaniel)' },
        count: 1,
        focus: {
          en: 'Backend architecture, MySQL schema, Midtrans & map integrations, and core Blade implementation (excluding initial Admin UI).',
          id: 'Arsitektur backend, skema MySQL, integrasi Midtrans & peta, serta implementasi Blade inti (di luar UI Admin awal).',
        },
      },
      {
        role: { en: 'QA Testers', id: 'Penguji QA' },
        count: 2,
        focus: {
          en: 'Manual workflow verification, edge-case testing across user roles, and defect reporting.',
          id: 'Verifikasi alur kerja manual, pengujian kasus tepi lintas peran, dan pelaporan temuan bug.',
        },
      },
      {
        role: { en: 'Documentation & Report Writer', id: 'Penulis Dokumentasi & Laporan' },
        count: 1,
        focus: {
          en: 'Academic project reports, feature documentation, and user flow guides.',
          id: 'Laporan proyek akademik, dokumentasi fitur, dan panduan alur pengguna.',
        },
      },
    ],
    architectureStats: [
      { label: { en: 'Auth Guards', id: 'Guard Auth' }, value: '3' },
      { label: { en: 'Domain Models', id: 'Model Domain' }, value: '9' },
      { label: { en: 'Domain Tables', id: 'Tabel Domain' }, value: '9' },
      { label: { en: 'Controllers', id: 'Controller' }, value: '18' },
      { label: { en: 'Cron Scheduler', id: 'Scheduler Cron' }, value: '1' },
      { label: { en: 'Payment Window', id: 'Batas Bayar' }, value: '30m' },
    ],
    technicalHighlights: [
      {
        en: 'Automated lifecycle command (pemesanan:auto-update) scheduled every minute in Kernel.php: cancels overdue menunggu bookings, marks paid H+1 no-shows as checked_out, and auto-checks out stays past checkout date.',
        id: 'Perintah siklus hidup otomatis (pemesanan:auto-update) dijadwalkan tiap menit di Kernel.php: membatalkan pesanan menunggu yang kedaluwarsa, menandai pesanan dibayar yang tidak hadir H+1 sebagai checked_out, dan melakukan checkout otomatis setelah tanggal selesai.',
      },
      {
        en: 'Server-side reservation enforcement via Villa::isBookedBetween() and Villa::getBookedDates(), paired with Eloquent scopes (aktif, expired) on Pemesanan.',
        id: 'Validasi reservasi sisi server melalui Villa::isBookedBetween() dan Villa::getBookedDates(), dipadukan dengan Eloquent scope (aktif, expired) pada model Pemesanan.',
      },
      {
        en: 'Verified-stay reviews enforced via checked_out status check and composite uniqueness UQ(id_villa, id_customer), updating villa.ulasan averages with updateOrCreate().',
        id: 'Ulasan terverifikasi ditegakkan lewat pengecekan status checked_out dan keunikan komposit UQ(id_villa, id_customer), memperbarui rata-rata villa.ulasan dengan updateOrCreate().',
      },
      {
        en: 'Asia/Jakarta timezone configured cleanly so booking dates, payment deadlines, and scheduler transitions stay consistent for Indonesian stays.',
        id: 'Zona waktu Asia/Jakarta dikonfigurasi konsisten agar tanggal pemesanan, batas waktu pembayaran, dan transisi scheduler selaras untuk penginapan di Indonesia.',
      },
    ],
    engineeringReflections: [
      {
        en: 'Concurrency safety: Wrap booking overlap checks and record inserts inside DB::transaction() with row-level lockForUpdate() to prevent race-condition double bookings.',
        id: 'Keamanan konkurensi: Bungkus pengecekan bentrok tanggal dan penyimpanan reservasi dalam DB::transaction() dengan lockForUpdate() untuk mencegah double booking saat permintaan bersamaan.',
      },
      {
        en: 'Webhook & config hardening: Use constant-time hash_equals() for Midtrans SHA-512 signature checks, move direct env() reads into dedicated config/ files, and document payment keys in .env.example with a config-driven isProduction flag.',
        id: 'Penguatan webhook & konfigurasi: Gunakan hash_equals() untuk verifikasi tanda tangan SHA-512 Midtrans, pindahkan pembacaan env() ke file config/, dan dokumentasikan kunci pembayaran di .env.example dengan flag isProduction berbasis config.',
      },
      {
        en: 'Strict schema parity: Add explicit database-level foreign keys (e.g., villa.id_owner, ulasan.id_customer) and a UNIQUE index on detail_pemesanan.id_pemesanan so DB constraints always match Eloquent relationships, keeping migrations as the single source of truth.',
        id: 'Konsistensi skema ketat: Tambahkan foreign key eksplisit di level basis data (seperti villa.id_owner, ulasan.id_customer) serta indeks UNIQUE pada detail_pemesanan.id_pemesanan agar constraint DB selalu selaras dengan relasi Eloquent.',
      },
      {
        en: 'Linux deployment parity & automated tests: Standardize lowercase Blade filenames (e.g., owner login view) for case-sensitive Linux servers, add explicit /admin* redirect handling in Authenticate middleware, and expand automated tests beyond default ExampleTest.',
        id: 'Kesiapan server Linux & pengujian otomatis: Standarkan penamaan huruf kecil pada file Blade untuk server Linux yang case-sensitive, tambahkan pengalihan /admin* pada middleware Authenticate, dan tambah pengujian otomatis melampaui ExampleTest bawaan.',
      },
    ],
    erdTables: [
      {
        name: 'admin',
        role: { en: 'Platform moderators', id: 'Moderator platform' },
        columns: [
          { name: 'id_admin', type: 'BIGINT', key: 'PK' },
          { name: 'nama', type: 'VARCHAR' },
          { name: 'email', type: 'VARCHAR', key: 'UK' },
          { name: 'password', type: 'VARCHAR' },
          { name: 'remember_token', type: 'VARCHAR' },
        ],
      },
      {
        name: 'owner',
        role: { en: 'Villa property owners', id: 'Pemilik properti vila' },
        columns: [
          { name: 'id_owner', type: 'BIGINT', key: 'PK' },
          { name: 'nama', type: 'VARCHAR' },
          { name: 'email', type: 'VARCHAR', key: 'UK' },
          { name: 'phone', type: 'VARCHAR' },
          { name: 'nik', type: 'CHAR(16)' },
          { name: 'alamat / foto', type: 'VARCHAR', note: 'migration' },
        ],
      },
      {
        name: 'customer',
        role: { en: 'Registered villa guests', id: 'Tamu terdaftar' },
        columns: [
          { name: 'id_customer', type: 'BIGINT', key: 'PK' },
          { name: 'nama', type: 'VARCHAR' },
          { name: 'email', type: 'VARCHAR', key: 'UK' },
          { name: 'phone', type: 'VARCHAR' },
          { name: 'tanggal_lahir', type: 'DATE' },
          { name: 'foto', type: 'VARCHAR' },
        ],
      },
      {
        name: 'villa',
        role: { en: 'Property catalog & coordinates', id: 'Katalog properti & koordinat' },
        columns: [
          { name: 'id_villa', type: 'BIGINT', key: 'PK' },
          { name: 'id_owner', type: 'BIGINT', key: 'LFK', note: 'nullable, logical' },
          { name: 'nama_villa', type: 'VARCHAR' },
          { name: 'kota / kecamatan', type: 'VARCHAR' },
          { name: 'latitude / longitude', type: 'DECIMAL' },
          { name: 'harga / kapasitas', type: 'INT' },
          { name: 'status', type: 'ENUM', note: 'pending|disetujui|ditolak|nonaktif' },
          { name: 'ulasan / tersedia', type: 'DECIMAL / BOOL' },
        ],
      },
      {
        name: 'fasilitas_villa',
        role: { en: 'Villa amenities list', id: 'Daftar fasilitas vila' },
        columns: [
          { name: 'id_fasilitas', type: 'BIGINT', key: 'PK' },
          { name: 'id_villa', type: 'BIGINT', key: 'FK', note: 'CASCADE' },
          { name: 'fasilitas', type: 'VARCHAR' },
        ],
      },
      {
        name: 'dokumen_villa',
        role: { en: 'Photos & verification files', id: 'Foto & berkas verifikasi' },
        columns: [
          { name: 'id_dokumen_villa', type: 'BIGINT', key: 'PK' },
          { name: 'id_villa', type: 'BIGINT', key: 'FK', note: 'CASCADE' },
          { name: 'id_owner', type: 'BIGINT', key: 'LFK', note: 'nullable' },
          { name: 'file_path', type: 'VARCHAR' },
          { name: 'status', type: 'ENUM', note: 'pending|disetujui|ditolak' },
        ],
      },
      {
        name: 'pemesanan',
        role: { en: 'Reservation header & status', id: 'Header reservasi & status' },
        columns: [
          { name: 'id_pemesanan', type: 'BIGINT', key: 'PK' },
          { name: 'id_villa', type: 'BIGINT', key: 'FK', note: 'CASCADE' },
          { name: 'id_customer', type: 'BIGINT', key: 'FK', note: 'CASCADE' },
          { name: 'metode_pembayaran', type: 'VARCHAR', note: 'tunai / midtrans' },
          { name: 'status', type: 'ENUM', note: 'menunggu|dibayar|checked_in|checked_out|dibatalkan' },
          { name: 'expires_at', type: 'TIMESTAMP', note: '+30m window' },
        ],
      },
      {
        name: 'detail_pemesanan',
        role: { en: 'Stay dates & subtotal', id: 'Tanggal inap & subtotal' },
        columns: [
          { name: 'id_detail', type: 'BIGINT', key: 'PK' },
          { name: 'id_pemesanan', type: 'BIGINT', key: 'FK', note: '1:1 in Eloquent' },
          { name: 'id_pembayaran', type: 'VARCHAR', note: 'nullable ref' },
          { name: 'tanggal_checkin', type: 'DATE' },
          { name: 'tanggal_checkout', type: 'DATE' },
          { name: 'harga_default / sub_total', type: 'DECIMAL' },
        ],
      },
      {
        name: 'ulasan',
        role: { en: 'Post-checkout guest reviews', id: 'Ulasan tamu pasca-checkout' },
        columns: [
          { name: 'id_ulasan', type: 'BIGINT', key: 'PK' },
          { name: 'id_villa', type: 'BIGINT', key: 'FK', note: 'CASCADE' },
          { name: 'id_customer', type: 'BIGINT', key: 'LFK', note: 'UQ(villa, customer)' },
          { name: 'rating', type: 'TINYINT' },
          { name: 'komentar', type: 'TEXT' },
        ],
      },
    ],
    erdRelationships: [
      { from: 'owner', to: 'villa', cardinality: '1 : N', kind: 'logical-fk', label: 'id_owner (nullable)' },
      { from: 'villa', to: 'fasilitas_villa', cardinality: '1 : N', kind: 'db-fk', label: 'id_villa · CASCADE' },
      { from: 'villa', to: 'dokumen_villa', cardinality: '1 : N', kind: 'db-fk', label: 'id_villa · CASCADE' },
      { from: 'owner', to: 'dokumen_villa', cardinality: '1 : N', kind: 'logical-fk', label: 'id_owner (nullable)' },
      { from: 'villa', to: 'pemesanan', cardinality: '1 : N', kind: 'db-fk', label: 'id_villa · CASCADE' },
      { from: 'customer', to: 'pemesanan', cardinality: '1 : N', kind: 'db-fk', label: 'id_customer · CASCADE' },
      { from: 'pemesanan', to: 'detail_pemesanan', cardinality: '1 : 1', kind: 'db-fk', label: 'id_pemesanan · CASCADE' },
      { from: 'villa', to: 'ulasan', cardinality: '1 : N', kind: 'db-fk', label: 'id_villa · CASCADE' },
      { from: 'customer', to: 'ulasan', cardinality: '1 : N', kind: 'logical-fk', label: 'id_customer · UQ(villa, customer)' },
    ],
    screenshots: [
      {
        id: 'inapin-landing-page',
        label: { en: 'Landing Page', id: 'Beranda / Landing Page' },
        caption: {
          en: 'Public home screen featuring the quick villa search bar and recommended villa listings (Rekomendasi Villa).',
          id: 'Halaman beranda publik yang menampilkan bilah pencarian cepat vila dan daftar Rekomendasi Villa.',
        },
        imageUrl: 'images/inapin/landing-page.jpg',
        role: { en: 'Customer', id: 'Customer' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-villa-catalog',
        label: { en: 'Villa Catalog', id: 'Daftar Villa / Katalog' },
        caption: {
          en: 'Searchable villa directory paired with the left-hand price range and rating filter sidebar.',
          id: 'Direktori vila yang dapat dicari lengkap dengan sidebar filter rentang harga dan rating.',
        },
        imageUrl: 'images/inapin/villa-catalog.jpg',
        role: { en: 'Customer', id: 'Customer' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-villa-details',
        label: { en: 'Villa Details', id: 'Detail Villa' },
        caption: {
          en: 'Listing detail view (Villa Sawah Jogja, Rp 900.000/night, 4.6 rating) showing pricing, overview, and booking entry.',
          id: 'Tampilan detail properti (Villa Sawah Jogja, Rp 900.000/malam, rating 4.6) yang memuat harga, ringkasan, dan akses pemesanan.',
        },
        imageUrl: 'images/inapin/villa-details.jpg',
        role: { en: 'Customer', id: 'Customer' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-booking-interface',
        label: { en: 'Booking Form', id: 'Form Pemesanan' },
        caption: {
          en: 'Reservation checkout form with guest details (populated with dummy test data) and stay cost summary.',
          id: 'Formulir pemesanan tamu (diisi data uji dummy) beserta ringkasan biaya menginap.',
        },
        imageUrl: 'images/inapin/booking-interface.jpg',
        role: { en: 'Customer', id: 'Customer' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-auth-owner',
        label: { en: 'Owner Login', id: 'Masuk sebagai Owner' },
        caption: {
          en: 'Dedicated villa owner sign-in page with a direct call to action to register a new owner account.',
          id: 'Halaman masuk khusus pemilik vila dilengkapi tombol pendaftaran akun owner baru.',
        },
        imageUrl: 'images/inapin/auth-owner.jpg',
        role: { en: 'Owner', id: 'Owner' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-auth-admin',
        label: { en: 'Admin Login', id: 'Masuk sebagai Admin' },
        caption: {
          en: 'Super Admin authentication portal using the isolated admin guard (showing admin@inapin.com matching the repository).',
          id: 'Portal autentikasi Super Admin menggunakan guard admin terpisah (menampilkan admin@inapin.com sesuai repositori).',
        },
        imageUrl: 'images/inapin/auth-admin.png',
        role: { en: 'Admin', id: 'Admin' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-owner-dashboard',
        label: { en: 'Owner Dashboard', id: 'Dashboard Owner' },
        caption: {
          en: 'Owner overview workspace displaying four owner-scoped KPI summary cards and the recent bookings table.',
          id: 'Dasbor ringkasan owner yang menampilkan empat kartu KPI milik owner dan tabel Pesanan Terbaru.',
        },
        imageUrl: 'images/inapin/owner-dashboard.png',
        role: { en: 'Owner', id: 'Owner' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-owner-add-villa',
        label: { en: 'Add New Villa Form', id: 'Tambah Villa Baru' },
        caption: {
          en: 'Owner property creation form accompanied by a sidebar with map pinning and photo upload guidance.',
          id: 'Formulir penambahan properti baru untuk owner disertai sidebar panduan peta lokasi dan unggah foto.',
        },
        imageUrl: 'images/inapin/owner-add-villa.jpg',
        role: { en: 'Owner', id: 'Owner' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-admin-dashboard',
        label: { en: 'Super Admin Dashboard', id: 'Dashboard Super Admin' },
        caption: {
          en: 'Platform-wide administrator dashboard with four KPI cards and a consolidated recent orders table.',
          id: 'Dasbor administrator skala platform dengan empat kartu KPI dan tabel gabungan Pesanan Terbaru.',
        },
        imageUrl: 'images/inapin/admin-dashboard.png',
        role: { en: 'Admin', id: 'Admin' },
        orientation: 'landscape',
      },
      {
        id: 'inapin-admin-villa-moderation',
        label: { en: 'Admin Villa Moderation', id: 'Data Villa & Moderasi Admin' },
        caption: {
          en: 'Moderation directory (Data Villa) featuring status filter tabs and three approved villa listings.',
          id: 'Direktori moderasi (Data Villa) dengan filter status dan tiga daftar vila yang telah disetujui.',
        },
        imageUrl: 'images/inapin/admin-villa-moderation.png',
        role: { en: 'Admin', id: 'Admin' },
        orientation: 'landscape',
      },
    ],
    galleryNotice: {
      en: 'All 10 screenshots are extracted directly from the INAPIN academic report (local Laravel build running with dummy test data). During development, the UI displayed the VillaKu brand name (notice admin@inapin.com on the admin login matching the NielTur/Inapin repository). A Customer Dashboard capture was not included in the report and can be added later.',
      id: 'Seluruh 10 tangkapan layar diekstrak langsung dari laporan akademik INAPIN (build Laravel lokal menggunakan data uji dummy). Selama pengembangan, antarmuka menampilkan nama merek VillaKu (perhatikan admin@inapin.com pada halaman login admin yang sesuai dengan repositori NielTur/Inapin). Tangkapan layar Dasbor Customer tidak disertakan dalam laporan dan dapat ditambahkan kemudian.',
    },
    verification: {
      methodology: {
        en: 'Agile / Scrum & UML Modeling',
        id: 'Agile / Scrum & Pemodelan UML',
      },
      plannedDuration: {
        en: '~12-week planned Semester 4 academic project (UBSI Kampus Kaliabang, 2026)',
        id: 'Rencana proyek akademik Semester 4 selama ~12 minggu (UBSI Kampus Kaliabang, 2026)',
      },
      umlArtifacts: [
        'ERD',
        'LRS',
        'Use Case Diagram',
        'Activity Diagram',
        'Class Diagram',
        'Sequence Diagram',
      ],
      blackBoxTotal: 28,
      blackBoxBreakdown: [
        {
          role: { en: 'Customer', id: 'Customer' },
          count: 11,
          highlights: {
            en: 'Auth/register validation, catalog filters & sorting, 404/unapproved guard, booking & overlap validation, Midtrans Snap callback/expiry, cancellation, verified post-checkout reviews, and profile updates.',
            id: 'Validasi login/registrasi, filter & pengurutan katalog, proteksi 404/vila belum disetujui, validasi booking & bentrok tanggal, callback/kedaluwarsa Midtrans Snap, pembatalan, ulasan terverifikasi pasca-checkout, dan pembaruan profil.',
          },
        },
        {
          role: { en: 'Owner', id: 'Owner' },
          count: 11,
          highlights: {
            en: 'Auth & 16-digit NIK validation, owner-scoped stats, villa creation (>2 MB photo limit & geocoding), HTTP 403 cross-owner edit/delete protection, walk-in orders (cash/Midtrans), check-in/check-out status guards, and profile updates.',
            id: 'Validasi login & NIK 16 digit, statistik khusus owner, pembuatan vila (batas foto >2 MB & geocoding), proteksi HTTP 403 ubah/hapus lintas owner, pesanan walk-in (tunai/Midtrans), guard status check-in/check-out, dan pembaruan profil.',
          },
        },
        {
          role: { en: 'Admin', id: 'Admin' },
          count: 6,
          highlights: {
            en: 'Admin auth, platform-wide dashboard totals, customer & owner search/management, villa moderation (approve, reject with mandatory reason, deactivate, reactivate, delete), and global orders view.',
            id: 'Autentikasi admin, total dasbor skala platform, pencarian & pengelolaan customer/owner, moderasi vila (setujui, tolak dengan alasan wajib, nonaktifkan, aktifkan kembali, hapus), serta tampilan pesanan global.',
          },
        },
      ],
      blackBoxNote: {
        en: 'All 28 manual black-box test scenarios documented in the academic report were marked Valid (matching expected behavior) during local testing.',
        id: 'Seluruh 28 skenario pengujian black-box manual yang didokumentasikan dalam laporan akademik tercatat Valid (sesuai perilaku yang diharapkan) selama pengujian lokal.',
      },
      journalSubmission: {
        journal: 'INFORMASI (Jurnal Informatika dan Sistem Informasi)',
        status: {
          en: 'Submitted',
          id: 'Dikirim (Submitted)',
        },
        note: {
          en: 'Manuscript submitted via OJS (ojs.stmik-im.ac.id); currently awaiting editorial review (not yet accepted or published).',
          id: 'Naskah telah dikirim melalui OJS (ojs.stmik-im.ac.id); saat ini menunggu proses peninjauan editorial (belum dinyatakan diterima atau terbit).',
        },
      },
      schemaEvolutionNote: {
        en: 'The initial UML design in the academic report planned a separate pembayaran table, whereas the verified Laravel migrations in NielTur/Inapin implement the 9 tables shown above (including ulasan and detail_pemesanan.id_pembayaran).',
        id: 'Desain UML awal pada laporan akademik merencanakan tabel pembayaran terpisah, sedangkan migrasi Laravel terverifikasi di NielTur/Inapin mengimplementasikan 9 tabel di atas (termasuk ulasan dan detail_pemesanan.id_pembayaran).',
      },
    },
  },

  klikBeresCaseStudy: {
    slug: 'klikberes',
    title: 'KlikBeres (jasa-rumahan)',
    subtitle: {
      en: 'Home-Services Marketplace Monorepo · Laravel API, Flutter Apps & Web Admin',
      id: 'Monorepo Marketplace Jasa Rumahan · Laravel API, Aplikasi Flutter & Admin Web',
    },
    status: {
      en: 'Completed — Local Development',
      id: 'Selesai — Pengembangan Lokal',
    },
    category: {
      en: 'Case Study · Full-Stack Monorepo & Backend',
      id: 'Studi Kasus · Monorepo Full-Stack & Backend',
    },
    repositoryUrl: 'https://github.com/NielTur/jasa-rumahan',
    period: {
      en: '2026',
      id: '2026',
    },
    role: {
      en: 'Sole Application Developer',
      id: 'Pengembang Tunggal Aplikasi',
    },
    academicContext: {
      en: '5-member UBSI academic project · Presented with no revisions requested',
      id: 'Proyek akademik UBSI beranggotakan 5 orang · Dipresentasikan tanpa permintaan revisi',
    },
    summary: {
      en: 'A pay-first home-services marketplace uniting a Laravel 10 REST API, separate Flutter Customer and Mitra apps, a shared Dart core package, and a Web Admin analytics dashboard inside one monorepo — built with a 10-state order machine, sequential idempotent Mitra matching, Midtrans Snap webhooks, 4 scheduled jobs, and a 20-table relational schema.',
      id: 'Marketplace jasa rumahan berbasis pay-first yang menyatukan REST API Laravel 10, aplikasi Flutter terpisah untuk Customer dan Mitra, paket inti Dart bersama, serta dasbor analitik Admin Web dalam satu monorepo — dilengkapi state machine 10 status, matching Mitra sekuensial yang idempoten, webhook Midtrans Snap, 4 scheduled job, dan skema relasional 20 tabel.',
    },
    overview: [
      {
        en: 'KlikBeres coordinates on-demand household services across three distinct interfaces backed by one Laravel 10 service layer: customers pick 1–3 services from 4 categories (11 sub-services), size their property (Rumah/Apartemen), book one of six two-hour slots (08:00–20:00 WIB), pay upfront via Midtrans Snap, and track fulfillment across an enforced 10-state order lifecycle.',
        id: 'KlikBeres mengoordinasikan layanan rumah tangga sesuai permintaan melalui tiga antarmuka yang terhubung ke satu lapisan layanan Laravel 10: pelanggan memilih 1–3 layanan dari 4 kategori (11 sub-layanan), menentukan ukuran properti (Rumah/Apartemen), memilih salah satu dari enam slot dua jam (08:00–20:00 WIB), membayar di muka lewat Midtrans Snap, dan memantau progres melalui siklus 10 status pesanan yang ketat.',
      },
      {
        en: 'Only after payment succeeds does MatchingService dispatch sequential timed offers (300 seconds per attempt, up to 3 attempts) to eligible Mitra partners. Administrators oversee operations through 15 Blade views featuring interactive charts, Mitra verification, refund/order controls, and zero-dependency 4-sheet OpenXML (.xlsx) reporting.',
        id: 'MatchingService hanya mengirimkan tawaran berbatas waktu (300 detik per percobaan, maksimal 3 percobaan) ke Mitra yang memenuhi syarat setelah pembayaran berhasil. Administrator memantau operasional melalui 15 halaman Blade berisi grafik interaktif, verifikasi Mitra, kontrol pesanan/refund, serta ekspor laporan OpenXML (.xlsx) 4-sheet tanpa dependensi tambahan.',
      },
    ],
    background: [
      {
        en: 'Developed after INAPIN as a 5-member UBSI academic project, KlikBeres pushed the backend architecture into a dedicated service-oriented monorepo paired with 9 specification and decision documents inside docs/ (including API_CONTRACT.md and DECISIONS.md).',
        id: 'Dikembangkan setelah INAPIN sebagai proyek akademik UBSI beranggotakan 5 orang, KlikBeres meningkatkan arsitektur backend menjadi monorepo berorientasi layanan lengkap dengan 9 dokumen spesifikasi dan keputusan di dalam docs/ (termasuk API_CONTRACT.md dan DECISIONS.md).',
      },
      {
        en: 'It directly addressed lessons learned from INAPIN — replacing manual logic with strict pessimistic locking (DB::transaction + lockForUpdate), constant-time hash_equals() verification, zero direct env() reads in application code, explicit DB foreign keys across all 20 domain tables, and an audited automated test suite. The project was completed for local development and presented with no revisions requested; no public production deployment is currently active.',
        id: 'Proyek ini secara langsung menerapkan pembelajaran dari INAPIN — menggunakan pessimistic locking ketat (DB::transaction + lockForUpdate), verifikasi constant-time hash_equals(), nol pemanggilan env() langsung di kode aplikasi, foreign key DB eksplisit di seluruh 20 tabel domain, serta rangkaian pengujian otomatis yang teraudit. Proyek selesai pada tahap pengembangan lokal dan dipresentasikan tanpa permintaan revisi; belum ada deployment produksi publik yang aktif.',
      },
    ],
    stack: [
      {
        group: { en: 'Backend', id: 'Backend' },
        items: ['PHP ^8.1', 'Laravel 10.50', 'Laravel Sanctum 3.3', 'MySQL', 'GuzzleHTTP 7.16'],
      },
      {
        group: { en: 'Mobile Apps', id: 'Aplikasi Mobile' },
        items: ['Flutter', 'Dart ^3.11', 'Dio 5.11', 'webview_flutter', 'image_picker', 'intl', 'shared_preferences'],
      },
      {
        group: { en: 'Payments & Web Admin', id: 'Pembayaran & Admin Web' },
        items: ['Midtrans PHP SDK 2.6', 'Midtrans Snap', 'Blade Templates', 'Vite 4', 'Zero-dep OpenXML .xlsx'],
      },
      {
        group: { en: 'Quality & Tooling', id: 'Kualitas & Perkakas' },
        items: ['PHPUnit 10.5', 'Laravel Pint 1.32', 'Artisan Scheduler (4 jobs)', 'Git & GitHub'],
      },
    ],
    monorepo: [
      {
        path: 'backend/',
        label: { en: 'Laravel 10 API & Web Admin', id: 'API Laravel 10 & Admin Web' },
        runtime: 'PHP ^8.1 · Laravel 10.50 · MySQL',
        fileSummary: {
          en: '19 models · 34 controllers · 23 services · 17 form requests · 12 API resources · 28 migrations · 15 Blade views',
          id: '19 model · 34 controller · 23 service · 17 form request · 12 API resource · 28 migrasi · 15 view Blade',
        },
        highlights: [
          {
            en: '52 API routes + 25 web routes backed by 5 support helpers and centralized config/marketplace.php.',
            id: '52 rute API + 25 rute web didukung 5 helper pendukung dan config/marketplace.php terpusat.',
          },
          {
            en: 'Clean separation between HTTP validation (Form Requests), domain services, and JSON API Resources.',
            id: 'Pemisahan rapi antara validasi HTTP (Form Requests), service domain, dan JSON API Resources.',
          },
        ],
      },
      {
        path: 'apps/customer_app/',
        label: { en: 'Flutter Customer App', id: 'Aplikasi Flutter Customer' },
        runtime: 'Flutter · Dart ^3.11',
        fileSummary: {
          en: '32 Dart files (service/, theme/, ui/) · 2 test files',
          id: '32 berkas Dart (service/, theme/, ui/) · 2 berkas test',
        },
        highlights: [
          {
            en: 'Service catalog, multi-service quote & property sizing, slot picker, and Midtrans Snap WebView.',
            id: 'Katalog layanan, kalkulasi harga multi-layanan & ukuran properti, pemilih slot, dan WebView Midtrans Snap.',
          },
          {
            en: 'Guest tracking, guest-order claim after login, 10s polling tracker, in-order chat, and 1–5 star ratings.',
            id: 'Pelacakan tamu, klaim pesanan tamu pasca-login, pelacak polling 10 detik, chat pesanan, dan rating 1–5 bintang.',
          },
        ],
      },
      {
        path: 'apps/mitra_app/',
        label: { en: 'Flutter Mitra App', id: 'Aplikasi Flutter Mitra' },
        runtime: 'Flutter · Dart ^3.11',
        fileSummary: {
          en: '24 Dart files (service/, theme/, ui/) · 3 test files',
          id: '24 berkas Dart (service/, theme/, ui/) · 3 berkas test',
        },
        highlights: [
          {
            en: 'Online/Offline presence toggle, skill selection (up to 5 active), and timed Paid order offer screen.',
            id: 'Toggle kehadiran Online/Offline, pemilihan keahlian (hingga 5 aktif), dan layar tawaran pesanan Paid berbatas waktu.',
          },
          {
            en: 'Step-by-step job progression (confirm → depart → arrive → start → finish) plus mandatory photo proof.',
            id: 'Progres tugas bertahap (confirm → depart → arrive → start → finish) beserta bukti foto penyelesaian wajib.',
          },
        ],
      },
      {
        path: 'packages/core/',
        label: { en: 'Shared Dart Core Package', id: 'Paket Inti Dart Bersama' },
        runtime: 'Dart ^3.11 · Dio 5.11',
        fileSummary: {
          en: '20 Dart files (helpers/, model/, service/) · 4 test files',
          id: '20 berkas Dart (helpers/, model/, service/) · 4 berkas test',
        },
        highlights: [
          {
            en: 'Shared Dio HTTP client, Sanctum auth session persistence, error handling, and domain models.',
            id: 'Klien HTTP Dio bersama, persistensi sesi auth Sanctum, penanganan galat, dan model domain.',
          },
          {
            en: 'Reusable currency/date formatters and helpers imported by both Flutter apps to avoid drift.',
            id: 'Formatter mata uang/tanggal dan helper reusable yang dipakai kedua aplikasi Flutter agar tetap sinkron.',
          },
        ],
      },
    ],
    features: [
      {
        title: {
          en: 'Catalog, Multi-Service Quote & Property Pricing',
          id: 'Katalog, Estimasi Multi-Layanan & Harga Properti',
        },
        description: {
          en: 'Covers 4 categories and 11 sub-services, allowing 1–3 services per order with Rumah/Apartemen property sizing, optional add-ons, and 6 two-hour scheduling slots (08:00–20:00 WIB).',
          id: 'Mencakup 4 kategori dan 11 sub-layanan, mendukung 1–3 layanan per pesanan dengan ukuran properti Rumah/Apartemen, add-on opsional, serta 6 slot jadwal dua jam (08:00–20:00 WIB).',
        },
        roleScope: { en: 'Public · Customer', id: 'Publik · Customer' },
      },
      {
        title: {
          en: 'Guest Tracking & Sanctum Auth',
          id: 'Pelacakan Tamu & Autentikasi Sanctum',
        },
        description: {
          en: 'Phone + password authentication via Laravel Sanctum with PhoneNormalizer. Guests track orders using JR- 8-char order_code + phone through OrderAccessService (hash_equals, generic 404, IP+code RateLimiter 5,1) and can claim guest orders after signing in.',
          id: 'Autentikasi nomor telepon + kata sandi via Laravel Sanctum dengan PhoneNormalizer. Tamu melacak pesanan memakai order_code JR- 8 karakter + telepon melalui OrderAccessService (hash_equals, 404 generik, RateLimiter IP+kode 5,1) serta dapat mengklaim pesanan setelah masuk.',
        },
        roleScope: { en: 'Public · Customer', id: 'Publik · Customer' },
      },
      {
        title: {
          en: 'Pay-First Midtrans Snap & Webhook',
          id: 'Midtrans Snap Pay-First & Webhook',
        },
        description: {
          en: 'Runs a pre-payment slot re-check (returning HTTP 409 when no eligible Mitra is available), verifies Midtrans SHA-512 webhooks with hash_equals(), issues retryable gateway_order_id values ({order_code}-{n}), enforces a 30-minute expiry, and tracks 7 payment statuses including refunds.',
          id: 'Menjalankan pengecekan ulang slot sebelum bayar (HTTP 409 jika tidak ada Mitra tersedia), memverifikasi webhook SHA-512 Midtrans dengan hash_equals(), membuat gateway_order_id yang dapat diulang ({order_code}-{n}), menerapkan batas 30 menit, dan melacak 7 status pembayaran termasuk refund.',
        },
        roleScope: { en: 'Customer · System', id: 'Customer · Sistem' },
      },
      {
        title: {
          en: 'Sequential Idempotent Mitra Matching',
          id: 'Matching Mitra Sekuensial & Idempoten',
        },
        description: {
          en: 'MatchingService triggers strictly for paid orders using lockForUpdate(), lazy refresh on read, Cache-backed online presence, and active Sanctum token tiering — up to 3 attempts with a 300-second window guarded by unique (order_id, mitra_id) and (order_id, attempt_number) indexes.',
          id: 'MatchingService hanya berjalan untuk pesanan berstatus paid menggunakan lockForUpdate(), lazy refresh saat dibaca, status online berbasis Cache, dan prioritas token Sanctum aktif — hingga 3 percobaan dengan jendela 300 detik yang dijaga indeks unik (order_id, mitra_id) dan (order_id, attempt_number).',
        },
        roleScope: { en: 'Mitra · System', id: 'Mitra · Sistem' },
      },
      {
        title: {
          en: 'Mitra Workflow, Chat & Photo Proof',
          id: 'Alur Kerja Mitra, Chat & Bukti Foto',
        },
        description: {
          en: 'Supports up to 5 active skills, Online/Offline toggle, confirm → depart → arrive → start → finish transitions, mandatory completion photo upload (camera/gallery) + note, in-order order_messages chat, schedule reminders, 10-second polling tracking, and 1–5 star ratings (unique order_id).',
          id: 'Mendukung hingga 5 keahlian aktif, toggle Online/Offline, transisi confirm → depart → arrive → start → finish, unggah foto penyelesaian wajib (kamera/galeri) + catatan, chat order_messages dalam pesanan, pengingat jadwal, polling 10 detik, serta rating 1–5 bintang (unik per order_id).',
        },
        roleScope: { en: 'Mitra · Customer', id: 'Mitra · Customer' },
      },
      {
        title: {
          en: 'Web Admin Analytics & .xlsx Export',
          id: 'Analitik Admin Web & Ekspor .xlsx',
        },
        description: {
          en: '15 Blade views guarded by EnsureAdmin featuring KPI cards, 14-day bar, category doughnut, and 12-month trend charts, plus a zero-dependency 4-sheet OpenXML .xlsx exporter (Ringkasan KPI, Pesanan Harian, Pesanan Bulanan, Detail Pesanan via ZipArchive or pure zlib PKZIP fallback), account/Mitra verification, refund handling, and master-data CRUD.',
          id: '15 halaman Blade dilindungi EnsureAdmin dengan kartu KPI, grafik batang 14 hari, donat kategori, dan tren 12 bulan, ditambah eksportir OpenXML .xlsx 4-sheet tanpa dependensi (Ringkasan KPI, Pesanan Harian, Pesanan Bulanan, Detail Pesanan via ZipArchive atau fallback zlib PKZIP murni), verifikasi akun/Mitra, refund, dan CRUD master data.',
        },
        roleScope: { en: 'Admin', id: 'Admin' },
      },
    ],
    orderStates: [
      {
        id: 'pending',
        label: 'pending',
        phase: 'entry',
        caption: { en: 'Order draft created', id: 'Draf pesanan dibuat' },
      },
      {
        id: 'waiting_payment',
        label: 'waiting_payment',
        phase: 'payment',
        caption: { en: '30-min Midtrans window', id: 'Batas bayar Midtrans 30 mnt' },
      },
      {
        id: 'searching_mitra',
        label: 'searching_mitra',
        phase: 'matching',
        caption: { en: 'Paid · up to 3 offers', id: 'Lunas · maks. 3 tawaran' },
      },
      {
        id: 'confirmed',
        label: 'confirmed',
        phase: 'active',
        caption: { en: 'Mitra accepted offer', id: 'Mitra menerima tawaran' },
      },
      {
        id: 'on_the_way',
        label: 'on_the_way',
        phase: 'active',
        caption: { en: 'Mitra departed (OTW)', id: 'Mitra dalam perjalanan' },
      },
      {
        id: 'arrived',
        label: 'arrived',
        phase: 'active',
        caption: { en: 'Mitra arrived on site', id: 'Mitra tiba di lokasi' },
      },
      {
        id: 'in_progress',
        label: 'in_progress',
        phase: 'active',
        caption: { en: 'Service underway', id: 'Layanan sedang dikerjakan' },
      },
      {
        id: 'mitra_completed',
        label: 'mitra_completed',
        phase: 'active',
        caption: { en: 'Photo proof submitted', id: 'Bukti foto dikirim' },
      },
      {
        id: 'completed',
        label: 'completed',
        phase: 'terminal',
        caption: { en: 'Confirmed / auto +24h', id: 'Dikonfirmasi / otomatis +24j' },
      },
      {
        id: 'cancelled',
        label: 'cancelled',
        phase: 'cancelled',
        caption: {
          en: 'From waiting_payment–arrived (invalid → HTTP 409)',
          id: 'Dari waiting_payment–arrived (tidak valid → HTTP 409)',
        },
      },
    ],
    paymentStatuses: [
      'pending',
      'paid',
      'failed',
      'expired',
      'refund_pending',
      'refunded',
      'refund_failed',
    ],
    marketplaceRules: [
      {
        key: 'payment_expiry_minutes',
        value: '30 min',
        label: { en: 'Payment expiry', id: 'Kedaluwarsa bayar' },
      },
      {
        key: 'mitra_response_seconds',
        value: '300 s (5m)',
        label: { en: 'Mitra offer timeout', id: 'Batas respons Mitra' },
      },
      {
        key: 'max_mitra_attempts',
        value: '3',
        label: { en: 'Max matching attempts', id: 'Maks. percobaan matching' },
      },
      {
        key: 'auto_complete_hours',
        value: '24 h',
        label: { en: 'Auto-complete delay', id: 'Jeda selesai otomatis' },
      },
      {
        key: 'min_lead_minutes',
        value: '60 min',
        label: { en: 'Min booking lead time', id: 'Jeda minimum pesan' },
      },
      {
        key: 'guest_throttle',
        value: '5 / 1 min',
        label: { en: 'Guest track rate limit', id: 'Batas lacak tamu' },
      },
      {
        key: 'slots',
        value: '6 × 2h (08–20 WIB)',
        label: { en: 'Daily service slots', id: 'Slot layanan harian' },
      },
      {
        key: 'order_code',
        value: 'JR- + 8 chars',
        label: { en: 'Public order code format', id: 'Format kode pesanan' },
      },
    ],
    contribution: {
      summary: {
        en: 'Served as the Sole Application Developer — designing and building the entire KlikBeres software stack from scratch across the Laravel 10 API, Flutter Customer & Mitra apps, shared Dart core package, and Blade Web Admin dashboard.',
        id: 'Berperan sebagai Pengembang Tunggal Aplikasi (Sole Application Developer) — merancang dan membangun seluruh tumpukan perangkat lunak KlikBeres dari nol meliputi API Laravel 10, aplikasi Flutter Customer & Mitra, paket inti Dart bersama, serta dasbor Admin Web Blade.',
      },
      highlights: [
        {
          en: 'Built the entire backend/ service layer (19 models, 34 controllers, 23 services, 17 form requests, 12 API resources, 28 migrations) with transactional locking and constant-time signature checks.',
          id: 'Membangun seluruh lapisan layanan backend/ (19 model, 34 controller, 23 service, 17 form request, 12 API resource, 28 migrasi) dengan transactional locking dan verifikasi tanda tangan constant-time.',
        },
        {
          en: 'Engineered all three Dart/Flutter packages (apps/customer_app, apps/mitra_app, packages/core) plus the 15-view Web Admin panel with a custom zero-dependency OpenXML .xlsx exporter.',
          id: 'Membangun ketiga paket Dart/Flutter (apps/customer_app, apps/mitra_app, packages/core) ditambah panel Admin Web 15 halaman dengan eksportir OpenXML .xlsx kustom tanpa dependensi.',
        },
        {
          en: 'Authored the 23 domain PHPUnit feature test files (176 test methods) and 9 Flutter test files covering lifecycle transitions, matching, pay-first Midtrans webhooks, and admin controls.',
          id: 'Menulis 23 berkas feature test PHPUnit domain (176 metode test) dan 9 berkas test Flutter yang mencakup transisi siklus pesanan, matching, webhook Midtrans pay-first, dan kontrol admin.',
        },
      ],
      contextNote: {
        en: 'Developed for a 5-member UBSI academic project (the team co-authored the course project and user manual) and presented with no revisions requested.',
        id: 'Dikembangkan untuk proyek akademik UBSI beranggotakan 5 orang (tim bersama-sama menyusun proyek mata kuliah dan buku panduan pengguna) serta dipresentasikan tanpa permintaan revisi.',
      },
    },
    evolutionFromInapin: [
      {
        topic: { en: 'Concurrency & Locking', id: 'Konkurensi & Locking' },
        inapin: {
          en: 'No DB transaction or row locking around booking creation.',
          id: 'Belum menggunakan transaksi DB atau row locking saat pembuatan booking.',
        },
        klikberes: {
          en: 'DB::transaction in 17 files + lockForUpdate() across 12 service classes.',
          id: 'DB::transaction di 17 berkas + lockForUpdate() pada 12 kelas service.',
        },
      },
      {
        topic: { en: 'Webhook & Access Security', id: 'Keamanan Webhook & Akses' },
        inapin: {
          en: 'Standard string comparison on Midtrans webhook signature checks.',
          id: 'Perbandingan string standar pada pemeriksaan tanda tangan webhook Midtrans.',
        },
        klikberes: {
          en: 'Constant-time hash_equals() on Midtrans SHA-512, OrderAccessService, and report photo endpoint + generic 404 + RateLimiter.',
          id: 'hash_equals() constant-time pada SHA-512 Midtrans, OrderAccessService, dan endpoint foto laporan + 404 generik + RateLimiter.',
        },
      },
      {
        topic: { en: 'Config & Env Hygiene', id: 'Kerapian Config & Env' },
        inapin: {
          en: 'Direct env() reads inside application code and hardcoded sandbox flag.',
          id: 'Pembacaan env() langsung di kode aplikasi dan flag sandbox hardcoded.',
        },
        klikberes: {
          en: '0 direct env() calls in backend/app/; centralized config/marketplace.php, .env.example, and is_production flag.',
          id: '0 pemanggilan env() langsung di backend/app/; config/marketplace.php terpusat, .env.example, dan flag is_production.',
        },
      },
      {
        topic: { en: 'Schema & Automated Tests', id: 'Skema & Pengujian Otomatis' },
        inapin: {
          en: '3 logical (unconstrained) FKs + default ExampleTest files only.',
          id: '3 FK logis (tanpa constraint DB) + hanya berkas ExampleTest bawaan.',
        },
        klikberes: {
          en: 'Explicit foreignId()->constrained() across all 20 domain tables + 23 domain feature test files (176 methods) + 9 Flutter test files.',
          id: 'foreignId()->constrained() eksplisit di seluruh 20 tabel domain + 23 berkas feature test (176 metode) + 9 berkas test Flutter.',
        },
      },
    ],
    architectureStats: [
      { label: { en: 'Domain Tables', id: 'Tabel Domain' }, value: '20' },
      { label: { en: 'Eloquent Models', id: 'Model Eloquent' }, value: '19' },
      { label: { en: 'Service Classes', id: 'Kelas Service' }, value: '23' },
      { label: { en: 'API Routes', id: 'Rute API' }, value: '52' },
      { label: { en: 'Test Methods', id: 'Metode Test' }, value: '176' },
      { label: { en: 'Scheduled Jobs', id: 'Job Terjadwal' }, value: '4' },
    ],
    technicalHighlights: [
      {
        en: 'Service-layer architecture separating 34 thin controllers, 23 dedicated domain services, 17 Form Requests, 12 API Resources, and 5 support helpers.',
        id: 'Arsitektur service-layer yang memisahkan 34 controller ringkas, 23 service domain khusus, 17 Form Request, 12 API Resource, dan 5 helper pendukung.',
      },
      {
        en: 'Transactional integrity via DB::transaction() (17 files) and pessimistic lockForUpdate() (12 services) preventing duplicate offers, double payments, and concurrent state corruption.',
        id: 'Integritas transaksi melalui DB::transaction() (17 berkas) dan pessimistic lockForUpdate() (12 service) untuk mencegah tawaran ganda, pembayaran ganda, dan konflik status.',
      },
      {
        en: 'Explicit OrderStatus::TRANSITIONS map returning HTTP 409 on illegal transitions, paired with OrderAccessService guarding guest lookups with constant-time hash_equals() and generic 404 responses.',
        id: 'Peta OrderStatus::TRANSITIONS eksplisit yang mengembalikan HTTP 409 untuk transisi tidak valid, dipadukan OrderAccessService yang melindungi akses tamu dengan hash_equals() dan respons 404 generik.',
      },
      {
        en: 'Zero-dependency OpenXML .xlsx generator (DashboardExportService) producing 4 formatted worksheets using ZipArchive with a pure PHP zlib PKZIP fallback.',
        id: 'Generator OpenXML .xlsx tanpa dependensi (DashboardExportService) yang menghasilkan 4 worksheet terformat menggunakan ZipArchive dengan fallback PKZIP zlib PHP murni.',
      },
      {
        en: 'SimulatePaidController strictly gated behind APP_ENV === "local" (returning HTTP 404 elsewhere) so local Midtrans sandbox testing cannot leak into non-local environments.',
        id: 'SimulatePaidController dibatasi ketat hanya untuk APP_ENV === "local" (mengembalikan HTTP 404 di lingkungan lain) agar simulasi pembayaran lokal tidak bocor ke non-lokal.',
      },
    ],
    scheduledCommands: [
      {
        command: 'orders:process-expired-offers',
        cadence: { en: 'Every minute', id: 'Setiap menit' },
        purpose: {
          en: 'Expires unanswered Mitra offers past the 300-second window and advances matching or flags refund paths.',
          id: 'Kedaluwarsakan tawaran Mitra yang melewati 300 detik lalu lanjut ke percobaan berikutnya atau jalur refund.',
        },
      },
      {
        command: 'payments:expire-pending',
        cadence: { en: 'Every minute', id: 'Setiap menit' },
        purpose: {
          en: 'Marks unpaid payments past the 30-minute window as expired and cancels their waiting_payment orders.',
          id: 'Menandai pembayaran belum lunas melewati 30 menit sebagai expired dan membatalkan pesanan waiting_payment.',
        },
      },
      {
        command: 'mitra:send-schedule-reminders',
        cadence: { en: 'Every 15 min', id: 'Setiap 15 menit' },
        purpose: {
          en: 'Dispatches upcoming booking schedule reminders (including H-1 / pre-slot alerts) into mitra_notifications.',
          id: 'Mengirimkan pengingat jadwal pesanan mendatang (termasuk H-1 / pra-slot) ke mitra_notifications.',
        },
      },
      {
        command: 'orders:auto-complete',
        cadence: { en: 'Hourly', id: 'Setiap jam' },
        purpose: {
          en: 'Transitions unconfirmed mitra_completed orders to completed automatically after 24 hours.',
          id: 'Mengubah pesanan mitra_completed yang belum dikonfirmasi menjadi completed otomatis setelah 24 jam.',
        },
      },
    ],
    testSuiteSummary: {
      backendFeatureFiles: 23,
      backendTestMethods: 176,
      flutterTestFiles: 9,
      note: {
        en: 'Counts are audited directly from backend/tests/Feature/ (excluding 2 default ExampleTest files) and apps/*/test + packages/core/test in NielTur/jasa-rumahan (commit 6a3da8c). They document repository test inventory and were not executed inside this portfolio build environment.',
        id: 'Jumlah ini diaudit langsung dari backend/tests/Feature/ (tidak termasuk 2 berkas ExampleTest bawaan) serta apps/*/test + packages/core/test di NielTur/jasa-rumahan (commit 6a3da8c). Angka ini mencatat inventaris test repositori dan tidak dieksekusi di dalam lingkungan build portofolio ini.',
      },
      groups: [
        {
          area: 'Order & Lifecycle (8 files)',
          details: {
            en: 'Quote creation, slot lead time, state transitions, HTTP 409 guards, cancellations, auto-complete, and expiry flows.',
            id: 'Pembuatan estimasi, jeda slot, transisi status, guard HTTP 409, pembatalan, selesai otomatis, dan kedaluwarsa.',
          },
        },
        {
          area: 'Admin Panel (5 files)',
          details: {
            en: 'EnsureAdmin auth guard, KPI analytics, Mitra verification, order/refund management, and .xlsx export endpoints.',
            id: 'Guard EnsureAdmin, analitik KPI, verifikasi Mitra, pengelolaan pesanan/refund, dan endpoint ekspor .xlsx.',
          },
        },
        {
          area: 'Mitra Flows (4 files)',
          details: {
            en: 'Sequential offer acceptance/rejection, offer expiration, availability/skills, job progression, and photo proof upload.',
            id: 'Penerimaan/penolakan tawaran sekuensial, kedaluwarsa tawaran, ketersediaan/keahlian, progres kerja, dan unggah bukti foto.',
          },
        },
        {
          area: 'Auth, Guest Claim & Catalog (4 files)',
          details: {
            en: 'Sanctum phone auth, PhoneNormalizer, guest order_code tracking rate limits, guest-order claiming, and catalog APIs.',
            id: 'Autentikasi telepon Sanctum, PhoneNormalizer, batas laju pelacakan tamu, klaim pesanan tamu, dan API katalog.',
          },
        },
        {
          area: 'Midtrans & Pay-First (2 files)',
          details: {
            en: 'Pre-payment Mitra slot re-checks, retryable gateway_order_id creation, and SHA-512 webhook idempotency.',
            id: 'Pengecekan ulang slot Mitra pra-bayar, pembuatan gateway_order_id berulang, dan idempotensi webhook SHA-512.',
          },
        },
      ],
    },
    schemaDomains: [
      {
        id: 'identity',
        title: { en: 'Identity & Mitra', id: 'Identitas & Mitra' },
        summary: {
          en: 'Accounts, saved customer addresses, verified Mitra profiles, working schedules, active skills, and notifications.',
          id: 'Akun pengguna, alamat pelanggan tersimpan, profil Mitra, jadwal ketersediaan, keahlian aktif, dan notifikasi.',
        },
        tables: [
          {
            name: 'users',
            role: { en: 'Customer, Mitra & Admin accounts', id: 'Akun Customer, Mitra & Admin' },
            keyNotes: 'PK id · UK phone · UK nullable email',
          },
          {
            name: 'customer_addresses',
            role: { en: 'Saved service locations', id: 'Alamat layanan tersimpan' },
            keyNotes: 'PK id · FK customer_id → users',
          },
          {
            name: 'mitra_profiles',
            role: { en: 'Partner profile & approval status', id: 'Profil mitra & status verifikasi' },
            keyNotes: 'PK id · UK FK user_id → users',
          },
          {
            name: 'mitra_availabilities',
            role: { en: 'Partner weekly availability slots', id: 'Slot ketersediaan mingguan mitra' },
            keyNotes: 'PK id · FK mitra_id → mitra_profiles (CASCADE)',
          },
          {
            name: 'mitra_services',
            role: { en: 'Partner active skills (max 5)', id: 'Keahlian aktif mitra (maks. 5)' },
            keyNotes: 'PK id · FK mitra_id, service_id · UK(mitra_id, service_id)',
          },
          {
            name: 'mitra_notifications',
            role: { en: 'Schedule reminders & offer alerts', id: 'Pengingat jadwal & notifikasi tawaran' },
            keyNotes: 'PK id · FK mitra_id (CASCADE) · nullable FK order_id (SET NULL)',
          },
        ],
      },
      {
        id: 'catalog',
        title: { en: 'Catalog & Pricing', id: 'Katalog & Harga' },
        summary: {
          en: 'Hierarchical household services, Rumah/Apartemen property tiers, matrix pricing, and optional add-ons.',
          id: 'Hierarki layanan rumah tangga, tingkat properti Rumah/Apartemen, matriks harga, dan add-on opsional.',
        },
        tables: [
          {
            name: 'service_categories',
            role: { en: '4 top-level service categories', id: '4 kategori layanan utama' },
            keyNotes: 'PK id · image_path',
          },
          {
            name: 'services',
            role: { en: '11 selectable sub-services', id: '11 sub-layanan yang dapat dipilih' },
            keyNotes: 'PK id · FK category_id → service_categories',
          },
          {
            name: 'property_types',
            role: { en: 'Property classifications (Rumah/Apartemen)', id: 'Tipe properti (Rumah/Apartemen)' },
            keyNotes: 'PK id',
          },
          {
            name: 'property_sizes',
            role: { en: 'Size tiers per property type', id: 'Tingkat ukuran per tipe properti' },
            keyNotes: 'PK id · FK property_type_id → property_types',
          },
          {
            name: 'service_prices',
            role: { en: 'Service × property size price matrix', id: 'Matriks harga layanan × ukuran properti' },
            keyNotes: 'PK id · FK service_id, property_size_id · UK(service_id, property_size_id)',
          },
          {
            name: 'service_addons',
            role: { en: 'Optional extras per service', id: 'Layanan tambahan opsional per jasa' },
            keyNotes: 'PK id · FK service_id → services',
          },
        ],
      },
      {
        id: 'orders',
        title: { en: 'Orders & Matching', id: 'Pesanan & Matching' },
        summary: {
          en: 'Core order headers, selected multi-service/add-on line items, and sequential Mitra offer attempt records.',
          id: 'Header pesanan inti, item multi-layanan/add-on terpilih, dan catatan percobaan tawaran Mitra sekuensial.',
        },
        tables: [
          {
            name: 'orders',
            role: { en: 'Order lifecycle, schedule & report photo', id: 'Siklus pesanan, jadwal & foto laporan' },
            keyNotes: 'PK id · UK order_code · FK customer_id?, customer_address_id?, mitra_id?, service_id, property_size_id',
          },
          {
            name: 'order_services',
            role: { en: '1–3 services linked to an order', id: '1–3 layanan dalam satu pesanan' },
            keyNotes: 'PK id · FK order_id, service_id (RESTRICT) · UK(order_id, service_id)',
          },
          {
            name: 'order_addons',
            role: { en: 'Chosen add-ons snapshot per order', id: 'Snapshot add-on terpilih per pesanan' },
            keyNotes: 'PK id · FK order_id, service_addon_id',
          },
          {
            name: 'order_mitra_attempts',
            role: { en: 'Sequential timed Mitra offer log', id: 'Log tawaran Mitra sekuensial berbatas waktu' },
            keyNotes: 'PK id · FK order_id, mitra_id · UK(order_id, mitra_id) · UK(order_id, attempt_number)',
          },
        ],
      },
      {
        id: 'payments',
        title: { en: 'Payments, Audit & Feedback', id: 'Pembayaran, Audit & Ulasan' },
        summary: {
          en: 'Midtrans transactions/refunds, status transition audit trail, in-order messaging, and completed-job ratings.',
          id: 'Transaksi/refund Midtrans, jejak audit transisi status, pesan dalam pesanan, dan rating pekerjaan selesai.',
        },
        tables: [
          {
            name: 'payments',
            role: { en: 'Midtrans Snap & refund records (7 states)', id: 'Catatan Midtrans Snap & refund (7 status)' },
            keyNotes: 'PK id · FK order_id · UK gateway_order_id ({order_code}-{n})',
          },
          {
            name: 'order_status_histories',
            role: { en: 'Immutable state-transition audit log', id: 'Log audit transisi status pesanan' },
            keyNotes: 'PK id · FK order_id · nullable FK changed_by_user_id (NULL = system)',
          },
          {
            name: 'order_messages',
            role: { en: 'In-order Customer ↔ Mitra chat log', id: 'Log chat Customer ↔ Mitra per pesanan' },
            keyNotes: 'PK id · FK order_id · nullable FK sender_user_id',
          },
          {
            name: 'ratings',
            role: { en: 'Post-completion 1–5 star ratings', id: 'Rating 1–5 bintang pasca-selesai' },
            keyNotes: 'PK id · UK FK order_id (RESTRICT) · FK mitra_id (RESTRICT) · nullable FK customer_id (SET NULL)',
          },
        ],
      },
    ],
    schemaNote: {
      en: 'Derived from 28 Laravel migrations in NielTur/jasa-rumahan (omitting failed_jobs and personal_access_tokens). Cross-table relations use explicit foreignId()->constrained() DB foreign keys.',
      id: 'Diturunkan dari 28 migrasi Laravel di NielTur/jasa-rumahan (tidak termasuk failed_jobs dan personal_access_tokens). Seluruh relasi antar tabel menggunakan foreign key DB eksplisit foreignId()->constrained().',
    },
    engineeringReflections: [
      {
        en: 'Mobile token storage: Migrate Sanctum bearer tokens in Flutter from shared_preferences to flutter_secure_storage (Keychain / EncryptedSharedPreferences) before any public store release.',
        id: 'Penyimpanan token mobile: Migrasikan bearer token Sanctum di Flutter dari shared_preferences ke flutter_secure_storage (Keychain / EncryptedSharedPreferences) sebelum rilis publik.',
      },
      {
        en: 'Production approval defaults: mitra_auto_approve defaults to true for local convenience — production environments must explicitly enforce MITRA_AUTO_APPROVE=false so admins review every partner first.',
        id: 'Default persetujuan produksi: mitra_auto_approve bernilai default true demi kemudahan uji lokal — lingkungan produksi wajib menetapkan MITRA_AUTO_APPROVE=false agar admin meninjau setiap mitra terlebih dahulu.',
      },
      {
        en: 'Real-time transport & queues: At higher concurrency, replace 10-second polling and lazy offer refresh with WebSockets (e.g. Laravel Reverb/Pusher), FCM push notifications, and queued delayed offer-expiry jobs.',
        id: 'Transport real-time & antrean: Pada skala konkurensi lebih tinggi, ganti polling 10 detik dan lazy refresh tawaran dengan WebSockets (mis. Laravel Reverb/Pusher), notifikasi push FCM, serta queued delayed job untuk kedaluwarsa tawaran.',
      },
      {
        en: 'Repository hygiene & CI: Remove duplicate dated root planning markdown copies and root dummy SQL dumps once finalized, and add a GitHub Actions CI workflow running PHPUnit and flutter test on every push.',
        id: 'Kerapian repositori & CI: Hapus salinan markdown perencanaan bertanggal ganda dan dummy SQL dump di root setelah finalisasi, serta tambahkan workflow CI GitHub Actions untuk menjalankan PHPUnit dan flutter test pada setiap push.',
      },
    ],
    screenshots: KLIKBERES_SCREENSHOTS,
    galleryNotice: KLIKBERES_GALLERY_NOTICE,
  },

  otherProjects: [
    {
      id: 'jasa-rumahan',
      name: 'KlikBeres (jasa-rumahan)',
      category: {
        en: 'Home-Services Marketplace · Laravel & Flutter',
        id: 'Marketplace Jasa Rumahan · Laravel & Flutter',
      },
      status: {
        en: 'Completed — Local Development',
        id: 'Selesai — Pengembangan Lokal',
      },
      description: {
        en: 'A mobile home-cleaning and household-services marketplace (Android/iOS) uniting Customer, Mitra (service partner), and Web Admin inside one Laravel and Flutter monorepo.',
        id: 'Marketplace mobile kebersihan rumah dan layanan rumah tangga (Android/iOS) yang menyatukan aplikasi Customer, Mitra, dan Admin Web dalam satu monorepo Laravel dan Flutter.',
      },
      technologies: ['Laravel', 'PHP', 'MySQL', 'Flutter', 'Dart', 'Midtrans'],
      highlights: [
        {
          en: '4 service categories (11 sub-services: house cleaning, lawn mowing, tree trimming, AC/electronics cleaning) with 1–3 services per order, Rumah/Apartemen property sizing, and 08:00–20:00 WIB scheduling.',
          id: '4 kategori layanan (11 sub-layanan: bersih-bersih rumah, potong rumput, pangkas pohon, cuci AC/elektronik) dengan 1–3 layanan per pesanan, pilihan tipe Rumah/Apartemen, dan penjadwalan 08:00–20:00 WIB.',
        },
        {
          en: 'Upfront Midtrans Payment Gateway checkout, automated Mitra matching (up to 3 attempts), and 4-stage live order tracking auto-refreshing every 10 seconds.',
          id: 'Pembayaran di muka melalui Midtrans Payment Gateway, pencarian Mitra otomatis (maksimal 3 percobaan), dan pelacakan pesanan 4 tahap yang diperbarui otomatis setiap 10 detik.',
        },
        {
          en: 'Dedicated Mitra app with Online/Offline toggle, up to 5 active skills, timed incoming Paid order offers, Siap → OTW → Kerja → Selesai updates, and mandatory completion photo proof.',
          id: 'Aplikasi Mitra khusus dengan tombol Online/Offline, hingga 5 keahlian aktif, tawaran pesanan masuk berstatus Paid dengan hitung mundur, pembaruan Siap → OTW → Kerja → Selesai, dan bukti foto penyelesaian wajib.',
        },
        {
          en: 'Web Admin dashboard featuring KPI cards, 14-day bar, category doughnut, and 12-month trend charts, Excel (.xlsx) export, Mitra verification, and pricing/master-data CRUD.',
          id: 'Dasbor Admin Web dilengkapi kartu KPI, grafik batang 14 hari, donat kategori, dan tren 12 bulan, ekspor Excel (.xlsx), verifikasi Mitra, serta CRUD harga dan master data.',
        },
      ],
      contribution: {
        en: 'Sole Application Developer — built the entire KlikBeres application from scratch (Laravel backend, Customer & Mitra Flutter apps, and Web Admin) for a 5-member UBSI academic project, presented with no revisions requested (local development, not publicly deployed).',
        id: 'Pengembang Tunggal Aplikasi (Sole Developer) — membangun seluruh aplikasi KlikBeres dari nol (backend Laravel, aplikasi Flutter Customer & Mitra, serta Admin Web) untuk proyek akademik UBSI beranggotakan 5 orang, dipresentasikan tanpa permintaan revisi dosen (pengembangan lokal, belum dideploy publik).',
      },
      repositoryUrl: 'https://github.com/NielTur/jasa-rumahan',
      caseStudyRoute: '/projects/klikberes',
      screenshots: KLIKBERES_SCREENSHOTS,
      galleryNotice: KLIKBERES_GALLERY_NOTICE,
    },
    {
      id: 'portofolio',
      name: 'Portofolio',
      category: {
        en: 'Personal & Developer Website',
        id: 'Situs Portofolio Pribadi & Developer',
      },
      status: {
        en: 'Live',
        id: 'Aktif',
      },
      description: {
        en: 'This personal and developer portfolio built with React 18, TypeScript, and Vite — featuring a dark-first cobalt editorial theme, light/dark & EN/ID toggles, client-side routing for the INAPIN case study, and honest live GitHub API integration.',
        id: 'Situs portofolio pribadi dan developer ini dibangun dengan React 18, TypeScript, dan Vite — menghadirkan tema editorial kobalt dark-first, toggle light/dark & EN/ID, routing sisi klien untuk studi kasus INAPIN, serta integrasi GitHub API langsung yang jujur.',
      },
      technologies: ['React 18', 'TypeScript', 'Vite', 'CSS Tokens', 'GitHub API'],
      highlights: [
        {
          en: 'Zero-dependency History API routing with lazy-loaded /projects/inapin case study page.',
          id: 'Routing History API tanpa dependensi tambahan dengan halaman studi kasus /projects/inapin lazy-loaded.',
        },
        {
          en: '14 verified credentials with category filtering, privacy-safe HKI metadata, and accessible modal previews.',
          id: '14 sertifikat terverifikasi dengan filter kategori, metadata HKI aman privasi, dan pratinjau modal aksesibel.',
        },
        {
          en: 'Dark-first responsive layout tuned from 360px mobile to 1440px desktop with reduced-motion support.',
          id: 'Tata letak responsif dark-first dari mobile 360px hingga desktop 1440px dengan dukungan reduced-motion.',
        },
      ],
      contribution: {
        en: 'Designed, configured, and deployed to Vercel as Dhaniel Faturahman’s primary online portfolio.',
        id: 'Dirancang, dikonfigurasi, dan dideploy ke Vercel sebagai portofolio online utama Dhaniel Faturahman.',
      },
      repositoryUrl: 'https://github.com/NielTur/Portofolio',
      liveUrl: 'https://niel-porto.vercel.app',
    },
  ],

  /**
   * 14 verified certificates, digital badges, HKI copyright registration,
   * competency exam, bootcamp, and academic seminars ordered by technical impact.
   */
  certificates: [
    {
      id: 'ibm-credly-ai-agent',
      title: {
        id: 'Build an AI Agent (Credly Digital Badge)',
        en: 'Build an AI Agent (Credly Digital Badge)',
      },
      issuer: 'IBM SkillsBuild · Credly',
      issueDate: '2026-12',
      credentialId: 'CREDLY-pNFj5lPJ',
      credentialUrl: 'https://www.credly.com/go/pNFj5lPJ',
      documentUrl: 'certificates/ibm-build-ai-agent-credly-2026.pdf',
      category: 'ai',
      skills: ['AI Agents', 'IBM SkillsBuild', 'LLM', 'Agentic AI'],
      description: {
        id: 'Lencana digital resmi IBM SkillsBuild terverifikasi di Credly (12 Des 2026) atas pencapaian merancang dan membangun AI agent secara terstruktur.',
        en: 'Official IBM SkillsBuild digital badge verified on Credly (12 Dec 2026) for designing and building AI agents.',
      },
    },
    {
      id: 'hki-titip-krl',
      title: {
        id: 'Surat Pencatatan Ciptaan (HKI) — Program Komputer "TITIP-KRL"',
        en: 'Intellectual Property Copyright (HKI) — "TITIP-KRL" Computer Program',
      },
      issuer: 'Kementerian Hukum RI (DJKI) · UBSI',
      issueDate: '2026-08',
      credentialId: '001401188',
      credentialUrl: '',
      category: 'hki',
      skills: ['HKI / Copyright', 'Program Komputer', 'TITIP-KRL', 'Software Engineering'],
      description: {
        id: 'Pencatatan resmi Hak Cipta Indonesia (Permohonan EC002026136555, Pencatatan 001401188, diumumkan 4 Jul 2026, tercatat 7 Agu 2026, perlindungan 50 tahun; pemegang Universitas Bina Sarana Informatika, salah satu pencipta Dhaniel Faturahman). Dokumen PDF mentah disimpan privat untuk melindungi data alamat tempat tinggal para pencipta.',
        en: 'Official Indonesian Copyright registration (Application EC002026136555, Registration 001401188, published 4 Jul 2026, registered 7 Aug 2026, 50-year protection; holder Universitas Bina Sarana Informatika, co-creator Dhaniel Faturahman). The raw PDF document is kept private to protect co-creators’ residential address data.',
      },
    },
    {
      id: 'phpid-ubsi-database',
      title: {
        id: 'Uji Kompetensi Berbasis Industri — Sistem Basis Data (LULUS)',
        en: 'Industry-Based Competency Exam — Database Systems (PASSED)',
      },
      issuer: 'PHP Indonesia (PHPID) × Universitas BSI',
      issueDate: '2025-07',
      credentialId: 'PHPID-UBSI-DB-2025',
      documentUrl: 'certificates/phpid-ubsi-sistem-basis-data-2025.pdf',
      category: 'backend',
      skills: ['Database Systems', 'MySQL', 'PHP', 'Relational Modeling'],
      description: {
        id: 'Lulus Uji Kompetensi Berbasis Industri bidang Sistem Basis Data yang diselenggarakan oleh Komunitas PHP Indonesia bekerja sama dengan Universitas BSI (Ujian 15 Jul 2025, diterbitkan 21 Jul 2025).',
        en: 'Passed the industry-based Database Systems competency exam organized by PHP Indonesia Community in collaboration with Universitas BSI (Exam 15 Jul 2025, issued 21 Jul 2025).',
      },
    },
    {
      id: 'asean-ai-ready',
      title: {
        id: 'AI Ready ASEAN — 15 Modul Pembelajaran AI (12 Jam)',
        en: 'AI Ready ASEAN — 15 AI Learning Modules (12 Hours)',
      },
      issuer: 'ASEAN Foundation · Google.org',
      issueDate: '2026-07',
      credentialId: 'AICLASS-ASEAN-2026',
      documentUrl: 'certificates/asean-ai-ready-2026.pdf',
      category: 'ai',
      skills: ['Generative AI', 'AI Prompts', 'AI Ethics & Safety', 'AI Tools'],
      description: {
        id: 'Menyelesaikan seluruh 15 bab (12 jam pembelajaran) di AIClassASEAN.org yang didukung oleh Google.org (30 Jul 2026), mencakup Generative AI, Prompt Engineering, Privasi Data & Keamanan AI, serta pembuatan perkakas berbasis AI sederhana.',
        en: 'Completed all 15 chapters (12 learning hours) on AIClassASEAN.org supported by Google.org (30 Jul 2026), covering Generative AI, Prompt Engineering, Data Privacy & AI Safety, and building simple AI-based tools.',
      },
    },
    {
      id: 'ubsi-bssn-bootcamp',
      title: {
        id: 'Bootcamp IT — Pembicara BSSN',
        en: 'IT Bootcamp — Featuring BSSN Speaker',
      },
      issuer: 'Universitas Bina Sarana Informatika × BSSN',
      issueDate: '2026-07',
      credentialId: 'UBSI-BOOTCAMP-IT-2026',
      documentUrl: 'certificates/ubsi-bssn-bootcamp-it-2026.pdf',
      category: 'security',
      skills: ['Cybersecurity', 'IT Bootcamp', 'BSSN', 'Information Systems'],
      description: {
        id: 'Bootcamp IT intensif Program Studi Sistem Informasi pada 2–3 Jul 2026 di Asyana Hotel Sentul dengan pembicara Fauzan Azhimaa Sya\'ban, S.Kom dari BSSN (Badan Siber dan Sandi Negara).',
        en: 'Intensive Information Systems IT Bootcamp held 2–3 Jul 2026 at Asyana Hotel Sentul featuring speaker Fauzan Azhimaa Sya\'ban, S.Kom from BSSN (National Cyber and Crypto Agency).',
      },
    },
    {
      id: 'ibm-intelligent-ai-agent',
      title: {
        id: 'Intelligent by Design: Build an AI Agent',
        en: 'Intelligent by Design: Build an AI Agent',
      },
      issuer: 'IBM SkillsBuild',
      issueDate: '2026-12',
      credentialId: 'ALM-COURSE_3946359',
      documentUrl: 'certificates/ibm-intelligent-by-design-ai-agent-2026.pdf',
      category: 'ai',
      skills: ['AI Agent Design', 'Agentic Architecture', '3h 30m'],
      description: {
        id: 'Sertifikat penyelesaian IBM SkillsBuild (12 Des 2026, durasi 3 jam 30 menit) yang membahas prinsip terstruktur untuk merancang dan membangun AI agent.',
        en: 'IBM SkillsBuild completion certificate (12 Dec 2026, 3 hrs 30 mins) covering structured principles for designing and building AI agents.',
      },
    },
    {
      id: 'ibm-intro-llm',
      title: {
        id: 'Introduction to Large Language Models',
        en: 'Introduction to Large Language Models',
      },
      issuer: 'IBM SkillsBuild',
      issueDate: '2026-12',
      credentialId: 'ALM-COURSE_4058915',
      documentUrl: 'certificates/ibm-intro-llm-2026.pdf',
      category: 'ai',
      skills: ['Large Language Models', 'NLP', 'Generative AI'],
      description: {
        id: 'Sertifikat penyelesaian IBM SkillsBuild (11 Des 2026, durasi 1 jam 30 menit) yang membahas konsep fundamental dan penerapan Large Language Models.',
        en: 'IBM SkillsBuild completion certificate (11 Dec 2026, 1 hr 30 mins) covering foundational concepts and applications of Large Language Models.',
      },
    },
    {
      id: 'ibm-ai-agent-bob',
      title: {
        id: 'Build an AI Agent Using IBM Bob',
        en: 'Build an AI Agent Using IBM Bob',
      },
      issuer: 'IBM SkillsBuild',
      issueDate: '2026-12',
      credentialId: 'ALM-COURSE_4089710',
      documentUrl: 'certificates/ibm-build-ai-agent-bob-2026.pdf',
      category: 'ai',
      skills: ['IBM Bob', 'AI Agents', 'AI Dev Workflow'],
      description: {
        id: 'Kursus praktik IBM SkillsBuild (12 Des 2026, durasi 25 menit) membangun AI agent yang berfungsi menggunakan IBM Bob.',
        en: 'Hands-on IBM SkillsBuild course (12 Dec 2026, 25 mins) building a working AI agent with IBM Bob.',
      },
    },
    {
      id: 'ibm-lab-troubleshoot-bob',
      title: {
        id: 'Lab: Troubleshoot Your Code Using IBM Bob',
        en: 'Lab: Troubleshoot Your Code Using IBM Bob',
      },
      issuer: 'IBM SkillsBuild',
      issueDate: '2026-12',
      credentialId: 'ALM-COURSE_4071307',
      documentUrl: 'certificates/ibm-lab-troubleshoot-bob-2026.pdf',
      category: 'ai',
      skills: ['AI Debugging', 'Code Troubleshooting', 'IBM Bob'],
      description: {
        id: 'Laboratorium praktik IBM SkillsBuild (11 Des 2026, durasi 30 menit) yang berfokus pada analisis masalah dan debugging kode berbantuan AI menggunakan IBM Bob.',
        en: 'Hands-on IBM SkillsBuild lab (11 Dec 2026, 30 mins) focused on AI-assisted code troubleshooting and debugging using IBM Bob.',
      },
    },
    {
      id: 'ubsi-brin-research',
      title: {
        id: 'Kunjungan Peneliti Muda — BRIN Kawasan Sains & Teknologi Samaun Samadikun',
        en: 'Young Researcher Visit — BRIN Samaun Samadikun Science & Tech Park',
      },
      issuer: 'Universitas Bina Sarana Informatika (FTI)',
      issueDate: '2025-12',
      credentialId: 'UBSI-BRIN-2025',
      documentUrl: 'certificates/ubsi-brin-peneliti-muda-2025.pdf',
      category: 'seminar',
      skills: ['Applied Research', 'BRIN', 'Science & Technology'],
      description: {
        id: 'Kunjungan akademik Peneliti Muda ke BRIN Kawasan Sains & Teknologi Samaun Samadikun pada 14 Des 2025 yang diselenggarakan oleh Fakultas Teknik & Informatika UBSI.',
        en: 'Young Researcher academic visit to BRIN Kawasan Sains & Teknologi Samaun Samadikun on 14 Dec 2025 organized by Faculty of Engineering & Informatics, UBSI.',
      },
    },
    {
      id: 'tempo-journalist',
      title: {
        id: 'News Coverage and Journalist Class',
        en: 'News Coverage and Journalist Class',
      },
      issuer: 'KLIK TEMPO · Tempo',
      issueDate: '2025-10',
      credentialId: 'TEMPO-KLIK-2025',
      documentUrl: 'certificates/tempo-news-coverage-journalist-2025.png',
      category: 'seminar',
      skills: ['Communication', 'Media Literacy', 'Editorial Writing'],
      description: {
        id: 'Sertifikat penyelesaian dari KLIK TEMPO (20 Okt 2025) untuk kelas News Coverage and Journalist Class guna memperkuat keterampilan penulisan terstruktur dan komunikasi.',
        en: 'Certificate of Completion from KLIK TEMPO (20 Oct 2025) for News Coverage and Journalist Class, strengthening structured writing and communication skills.',
      },
    },
    {
      id: 'ubsi-digital-transformation',
      title: {
        id: 'Seminar "Akselerasi Transformasi Digital Mewujudkan Indonesia Baru Yang Maju & Mandiri"',
        en: 'Seminar: Accelerating Digital Transformation for an Advanced Indonesia',
      },
      issuer: 'Universitas Bina Sarana Informatika (FTI)',
      issueDate: '2024-12',
      credentialId: 'UBSI-DIGITAL-2024',
      documentUrl: 'certificates/ubsi-transformasi-digital-2024.pdf',
      category: 'seminar',
      skills: ['Digital Transformation', 'IT Ecosystem', 'Seminar'],
      description: {
        id: 'Seminar teknologi pada 11 Des 2024 di Aula UBSI Kampus Kaliabang bersama pembicara Tejo Nugroho mengenai akselerasi transformasi digital nasional.',
        en: 'Tech seminar held on 11 Dec 2024 at Aula UBSI Kampus Kaliabang with speaker Tejo Nugroho on accelerating national digital transformation.',
      },
    },
    {
      id: 'ubsi-capital-market',
      title: {
        id: 'Webinar Edukasi & Inklusi Pasar Modal',
        en: 'Capital Market Education & Inclusion Webinar',
      },
      issuer: 'Universitas Bina Sarana Informatika (FTI)',
      issueDate: '2024-10',
      credentialId: 'UBSI-PASARMODAL-2024',
      documentUrl: 'certificates/ubsi-edukasi-pasar-modal-2024.pdf',
      category: 'seminar',
      skills: ['Financial Literacy', 'Capital Market', 'Webinar'],
      description: {
        id: 'Webinar edukasi pasar modal dan inklusi keuangan yang diselenggarakan oleh Fakultas Teknik & Informatika UBSI pada 25 Okt 2024.',
        en: 'Capital market education and financial inclusion webinar organized by FTI UBSI on 25 Oct 2024.',
      },
    },
    {
      id: 'ubsi-entrepreneur',
      title: {
        id: 'Seminar Wajib Entrepreneur — "Wiramuda Bangkit, Merubah Peluang menjadi Uang"',
        en: 'Entrepreneurship Seminar — Turning Opportunities into Value',
      },
      issuer: 'BSI Entrepreneur Center · UBSI',
      issueDate: '2024-10',
      credentialId: 'BEC-SWE-2024',
      documentUrl: 'certificates/ubsi-seminar-entrepreneur-2024.pdf',
      category: 'seminar',
      skills: ['Entrepreneurship', 'Business Mindset', 'Product Thinking'],
      description: {
        id: 'Seminar Wajib Entrepreneur yang diselenggarakan oleh Inkubator Bisnis / BSI Entrepreneur Center UBSI Bekasi pada 24 Okt 2024.',
        en: 'Compulsory entrepreneurship seminar organized by Inkubator Bisnis / BSI Entrepreneur Center UBSI Bekasi on 24 Oct 2024.',
      },
    },
  ],

  socials: [
    {
      id: 'social-github',
      platform: 'github',
      name: 'GitHub',
      tag: { en: 'Code & Repos', id: 'Kode & Repo' },
      roleLabel: { en: 'Primary', id: 'Utama' },
      handle: '@NielTur',
      url: 'https://github.com/NielTur',
      description: {
        en: 'Inspect public repositories, Laravel & Flutter builds, commit history, and ongoing engineering work.',
        id: 'Lihat repositori publik, proyek Laravel & Flutter, riwayat commit, dan pengembangan yang sedang berjalan.',
      },
    },
    {
      id: 'social-linkedin',
      platform: 'linkedin',
      name: 'LinkedIn',
      tag: { en: 'Professional', id: 'Profesional' },
      roleLabel: { en: 'Network', id: 'Jejaring' },
      handle: 'in/dhaniel-faturahman',
      url: 'https://www.linkedin.com/in/dhaniel-faturahman/',
      description: {
        en: 'Academic background at UBSI, credentials, and professional connection for internship and backend roles.',
        id: 'Latar pendidikan di UBSI, sertifikasi, dan koneksi profesional untuk peluang magang serta peran backend.',
      },
    },
    {
      id: 'social-email',
      platform: 'email',
      name: 'Email',
      tag: { en: 'Direct Inbox', id: 'Email Langsung' },
      roleLabel: { en: 'Direct', id: 'Langsung' },
      handle: 'dhanielfaturahman87@gmail.com',
      url: 'mailto:dhanielfaturahman87@gmail.com',
      copyValue: 'dhanielfaturahman87@gmail.com',
      description: {
        en: 'Reach out directly for internship inquiries, CV requests, technical interviews, or project collaboration.',
        id: 'Hubungi langsung untuk informasi magang, permintaan CV, wawancara teknis, atau kolaborasi proyek.',
      },
    },
    {
      id: 'social-instagram',
      platform: 'instagram',
      name: 'Instagram',
      tag: { en: 'Personal', id: 'Pribadi' },
      roleLabel: { en: 'Social', id: 'Sosial' },
      handle: '@nieltur_',
      url: 'https://www.instagram.com/nieltur_',
      description: {
        en: 'Personal updates, photography snippets, and everyday highlights outside of software development.',
        id: 'Pembaruan pribadi, potongan visual, dan keseharian di luar aktivitas pengembangan perangkat lunak.',
      },
    },
  ],
};
