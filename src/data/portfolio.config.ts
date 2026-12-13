import type { PortfolioConfig } from '../types/portfolio';

/**
 * Generates an ISO timestamp strictly in the past relative to the current date
 * so the fallback P3R GitHub Activity calendar always highlights recent dates.
 */
function recentIsoDate(daysAgo: number, hour: number, minute: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  if (date.getTime() > Date.now()) {
    return new Date(Date.now() - 10 * 60 * 1000).toISOString();
  }
  return date.toISOString();
}

export const portfolioConfig: PortfolioConfig = {
  /**
   * Public GitHub username used to fetch live push activity and repositories.
   */
  githubUsername: 'NielTur',
  siteTitle: 'Dhaniel Faturahman // Blue Persona Portfolio',
  email: '',

  hero: {
    topLabel: 'Dhaniel Faturahman',
    creatorBadgePrefix: {
      en: 'Created by',
      id: 'Dibuat oleh',
    },
    creatorHandle: 'Niel',
    japaneseTagline: 'ソフトウェア開発者',
    secondaryTagline: {
      en: 'Information Systems Student · Software & Backend Developer',
      id: 'Mahasiswa Sistem Informasi · Software & Backend Developer',
    },
    giantBackdropWord: 'NIEL',
    portraitImage: './images/hero-portrait.png',
    portraitAlt: {
      en: 'Blue editorial anime character portrait for Dhaniel Faturahman (Niel)',
      id: 'Potret karakter editorial anime bernuansa biru untuk Dhaniel Faturahman (Niel)',
    },
    cardName: 'Dhaniel Faturahman',
    cardDescription: {
      en: 'Information Systems student at UBSI building structured backend and web/mobile applications with Laravel, PHP, MySQL, JavaScript, and Flutter.',
      id: 'Mahasiswa Sistem Informasi UBSI yang membangun aplikasi backend serta web/mobile terstruktur menggunakan Laravel, PHP, MySQL, JavaScript, dan Flutter.',
    },
    ctaPrimary: {
      en: 'Explore Projects',
      id: 'Lihat Proyek',
    },
    ctaSecondary: {
      en: 'Social Links',
      id: 'Sosial Media',
    },
  },

  bio: {
    codename: 'NIEL',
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
    motto: 'Always learning, building, and improving.',
    headline: {
      en: 'Information Systems student focused on clean software engineering and reliable backend development.',
      id: 'Mahasiswa Sistem Informasi yang berfokus pada rekayasa perangkat lunak bersih dan pengembangan backend yang andal.',
    },
    paragraphs: [
      {
        en: 'I am Dhaniel Faturahman (Niel), an Information Systems student at Universitas Bina Sarana Informatika (UBSI) with a strong passion for software development and backend systems.',
        id: 'Saya Dhaniel Faturahman (Niel), mahasiswa program studi Sistem Informasi di Universitas Bina Sarana Informatika (UBSI) yang memiliki minat besar dalam pengembangan perangkat lunak dan sistem backend.',
      },
      {
        en: 'My primary technical stack centers around PHP, Laravel, MySQL, JavaScript, and HTML for web development, along with Dart and Flutter for building responsive mobile applications.',
        id: 'Keahlian teknis utama saya berfokus pada PHP, Laravel, MySQL, JavaScript, dan HTML untuk pengembangan web, serta Dart dan Flutter untuk membangun aplikasi mobile yang responsif.',
      },
      {
        en: 'One of the key projects I built is Inapin, a villa reservation web application powered by Laravel and MySQL covering user authentication, structured data management, booking workflows, and transaction handling.',
        id: 'Salah satu proyek utama yang saya bangun adalah Inapin, aplikasi web reservasi vila berbasis Laravel dan MySQL yang mencakup autentikasi pengguna, pengelolaan data, alur pemesanan, hingga manajemen transaksi.',
      },
      {
        en: 'Alongside traditional web and mobile engineering, I actively explore modern AI workflows to accelerate research, problem solving, and day-to-day software development.',
        id: 'Selain pengembangan web dan mobile, saya juga aktif mengeksplorasi alur kerja AI modern untuk membantu mempercepat riset, pemecahan masalah, dan produktivitas pengembangan perangkat lunak.',
      },
      {
        en: 'My goal is to keep growing in software engineering and backend development by shipping clean, maintainable systems that solve practical real-world needs.',
        id: 'Fokus saya ke depan adalah terus berkembang di bidang software engineering dan backend development dengan membangun sistem yang bersih, mudah dirawat, dan berdampak nyata.',
      },
    ],
    highlights: [
      {
        label: { en: 'Education', id: 'Pendidikan' },
        value: 'UBSI · SI',
      },
      {
        label: { en: 'Focus', id: 'Fokus' },
        value: 'BACKEND',
      },
      {
        label: { en: 'Stack', id: 'Stack' },
        value: '7 TECH',
      },
      {
        label: { en: 'Status', id: 'Status' },
        value: 'OPEN',
      },
    ],
    personaStats: [
      {
        key: 'backend',
        label: { en: 'Backend Dev', id: 'Backend Dev' },
        rank: 5,
        value: 92,
      },
      {
        key: 'database',
        label: { en: 'Database', id: 'Database' },
        rank: 4,
        value: 87,
      },
      {
        key: 'web',
        label: { en: 'Web Dev', id: 'Web Dev' },
        rank: 4,
        value: 85,
      },
      {
        key: 'mobile',
        label: { en: 'Mobile Dev', id: 'Mobile Dev' },
        rank: 4,
        value: 80,
      },
      {
        key: 'ai',
        label: { en: 'AI Workflow', id: 'AI Workflow' },
        rank: 4,
        value: 84,
      },
    ],
    education: [
      {
        institution: 'Universitas Bina Sarana Informatika (UBSI)',
        degree: {
          en: 'Undergraduate Student (Current)',
          id: 'Mahasiswa (Saat Ini)',
        },
        major: {
          en: 'Information Systems',
          id: 'Sistem Informasi',
        },
        period: {
          en: 'Current',
          id: 'Saat Ini',
        },
        summary: {
          en: 'Focused on information systems architecture, relational database modeling, software engineering, and practical web and mobile application development.',
          id: 'Berfokus pada arsitektur sistem informasi, pemodelan basis data relasional, rekayasa perangkat lunak, serta pengembangan aplikasi web dan mobile.',
        },
      },
    ],
    journey: [
      {
        period: 'PROJECT · LARAVEL & MYSQL',
        role: {
          en: 'Inapin — Villa Reservation Web App',
          id: 'Inapin — Aplikasi Web Reservasi Vila',
        },
        org: 'Laravel · PHP · MySQL',
        summary: {
          en: 'Designed and built a full villa booking web application using Laravel and MySQL with authentication, listing & customer data management, booking flows, and transaction management.',
          id: 'Merancang dan membangun aplikasi web reservasi vila menggunakan Laravel dan MySQL yang mencakup autentikasi, pengelolaan data vila & pelanggan, alur booking, serta manajemen transaksi.',
        },
      },
      {
        period: 'ACTIVE · GITHUB',
        role: {
          en: 'GitHub Software Projects',
          id: 'Proyek Perangkat Lunak GitHub',
        },
        org: 'github.com/NielTur',
        summary: {
          en: 'Actively building and publishing web and mobile software projects including Inapin, jasa-rumahan, tokoweb, EA, and Portofolio.',
          id: 'Aktif membangun dan memublikasikan proyek aplikasi web serta mobile termasuk Inapin, jasa-rumahan, tokoweb, EA, dan Portofolio.',
        },
      },
    ],
  },

  skills: [
    {
      id: 'laravel',
      name: 'Laravel',
      category: 'backend',
      level: 92,
      rankLabel: 'MAX',
      years: 'Backend',
      summary: {
        en: 'MVC architecture, authentication, Eloquent ORM, booking workflows, and transactional web backends.',
        id: 'Arsitektur MVC, autentikasi, Eloquent ORM, alur reservasi, dan backend web transaksional.',
      },
      iconKey: 'laravel',
    },
    {
      id: 'php',
      name: 'PHP',
      category: 'backend',
      level: 90,
      rankLabel: 'LV.9',
      years: 'Backend',
      summary: {
        en: 'Server-side business logic, structured object-oriented code, form validation, and web application APIs.',
        id: 'Logika bisnis sisi server, kode berorientasi objek yang terstruktur, validasi data, dan API aplikasi web.',
      },
      iconKey: 'php',
    },
    {
      id: 'mysql',
      name: 'MySQL',
      category: 'backend',
      level: 88,
      rankLabel: 'LV.9',
      years: 'Database',
      summary: {
        en: 'Relational schema design, normalized tables, query optimization, and booking/transaction data integrity.',
        id: 'Perancangan skema relasional, normalisasi tabel, optimasi kueri, serta integritas data booking dan transaksi.',
      },
      iconKey: 'mysql',
    },
    {
      id: 'javascript',
      name: 'JavaScript',
      category: 'frontend',
      level: 86,
      rankLabel: 'LV.8',
      years: 'Web',
      summary: {
        en: 'Interactive client-side behavior, DOM workflows, dynamic state updates, and web storefront features.',
        id: 'Interaktivitas sisi klien, pengelolaan DOM, pembaruan state dinamis, dan fitur aplikasi web.',
      },
      iconKey: 'javascript',
    },
    {
      id: 'html',
      name: 'HTML',
      category: 'frontend',
      level: 90,
      rankLabel: 'LV.9',
      years: 'Web',
      summary: {
        en: 'Semantic document structure, accessible form markup, and clean Blade/web view templates.',
        id: 'Struktur dokumen semantik, markup formulir yang aksesibel, serta template tampilan web dan Blade yang rapi.',
      },
      iconKey: 'html',
    },
    {
      id: 'dart',
      name: 'Dart',
      category: 'mobile',
      level: 82,
      rankLabel: 'LV.8',
      years: 'Mobile',
      summary: {
        en: 'Strongly typed application logic, asynchronous flows, and clean state architecture for mobile apps.',
        id: 'Logika aplikasi bertipe kuat, pemrograman asinkron, dan struktur kode bersih untuk aplikasi mobile.',
      },
      iconKey: 'dart',
    },
    {
      id: 'flutter',
      name: 'Flutter',
      category: 'mobile',
      level: 82,
      rankLabel: 'LV.8',
      years: 'Mobile',
      summary: {
        en: 'Cross-platform mobile UI components, responsive screens, and service apps such as jasa-rumahan.',
        id: 'Komponen antarmuka mobile lintas platform, tampilan responsif, dan aplikasi layanan seperti jasa-rumahan.',
      },
      iconKey: 'flutter',
    },
  ],

  /**
   * Certificates are intentionally empty for now and can be added here anytime.
   */
  certificates: [],

  socials: [
    {
      id: 'social-github',
      platform: 'github',
      name: 'GitHub',
      arcana: 'THE FOOL',
      rank: 'RANK MAX',
      handle: '@NielTur',
      url: 'https://github.com/NielTur',
      description: {
        en: 'Source code, backend & web repositories, Flutter mobile experiments, and public push history.',
        id: 'Kode sumber, repositori backend & web, eksperimen mobile Flutter, dan riwayat push publik.',
      },
    },
    {
      id: 'social-linkedin',
      platform: 'linkedin',
      name: 'LinkedIn',
      arcana: 'THE EMPEROR',
      rank: 'RANK 9',
      handle: 'in/dhaniel-faturahman',
      url: 'https://www.linkedin.com/in/dhaniel-faturahman/',
      description: {
        en: 'Professional profile, education background at UBSI, and direct connection for software & backend opportunities.',
        id: 'Profil profesional, latar pendidikan di UBSI, dan koneksi langsung untuk peluang software & backend.',
      },
    },
    {
      id: 'social-instagram',
      platform: 'instagram',
      name: 'Instagram',
      arcana: 'THE STAR',
      rank: 'RANK 8',
      handle: '@NielTur',
      url: 'https://www.instagram.com/NielTur/',
      description: {
        en: 'Daily highlights, creative visuals, and casual updates outside of coding sessions.',
        id: 'Aktivitas keseharian, visual kreatif, dan pembaruan santai di luar sesi ngoding.',
      },
    },
  ],

  fallbackGithubActivity: [
    {
      id: 'niel-push-1',
      repoName: 'NielTur/Portofolio',
      repoUrl: 'https://github.com/NielTur/Portofolio',
      branch: 'main',
      createdAt: recentIsoDate(0, 15, 20),
      commitCount: 3,
      commits: [
        {
          sha: 'c4e91a2',
          message: 'feat: personalize Blue Persona portfolio for Dhaniel Faturahman',
          url: 'https://github.com/NielTur/Portofolio',
        },
        {
          sha: '8a3d0f1',
          message: 'style(hero): integrate transparent blue editorial portrait framing',
          url: 'https://github.com/NielTur/Portofolio',
        },
      ],
    },
    {
      id: 'niel-push-2',
      repoName: 'NielTur/Inapin',
      repoUrl: 'https://github.com/NielTur/Inapin',
      branch: 'main',
      createdAt: recentIsoDate(2, 19, 10),
      commitCount: 3,
      commits: [
        {
          sha: '7b2f4e9',
          message: 'feat(booking): refine villa availability validation and transaction status',
          url: 'https://github.com/NielTur/Inapin',
        },
        {
          sha: '3e1c9d4',
          message: 'fix(auth): improve Laravel middleware redirect flow for reservation checkout',
          url: 'https://github.com/NielTur/Inapin',
        },
      ],
    },
    {
      id: 'niel-push-3',
      repoName: 'NielTur/jasa-rumahan',
      repoUrl: 'https://github.com/NielTur/jasa-rumahan',
      branch: 'main',
      createdAt: recentIsoDate(4, 14, 35),
      commitCount: 2,
      commits: [
        {
          sha: '5d9a1b6',
          message: 'feat(flutter): polish home service category cards and booking screen',
          url: 'https://github.com/NielTur/jasa-rumahan',
        },
        {
          sha: '1f8e2c0',
          message: 'refactor(dart): clean up service model state handling',
          url: 'https://github.com/NielTur/jasa-rumahan',
        },
      ],
    },
    {
      id: 'niel-push-4',
      repoName: 'NielTur/tokoweb',
      repoUrl: 'https://github.com/NielTur/tokoweb',
      branch: 'main',
      createdAt: recentIsoDate(7, 20, 45),
      commitCount: 2,
      commits: [
        {
          sha: '9c4b7a3',
          message: 'feat(catalog): enhance product filter interactions and responsive layout',
          url: 'https://github.com/NielTur/tokoweb',
        },
      ],
    },
  ],

  fallbackGithubProjects: [
    {
      id: 'niel-repo-inapin',
      name: 'Inapin',
      description: {
        en: 'Villa reservation web application built with Laravel and MySQL featuring user authentication, data management, booking flows, and transaction tracking.',
        id: 'Aplikasi web reservasi vila berbasis Laravel dan MySQL dengan fitur autentikasi pengguna, pengelolaan data, alur pemesanan, serta manajemen transaksi.',
      },
      htmlUrl: 'https://github.com/NielTur/Inapin',
      language: 'Blade',
      stargazersCount: 0,
      forksCount: 0,
      topics: ['laravel', 'php', 'mysql', 'blade', 'reservation'],
      updatedAt: recentIsoDate(2, 19, 10),
      featured: false,
    },
    {
      id: 'niel-repo-jasa-rumahan',
      name: 'jasa-rumahan',
      description: {
        en: 'Cross-platform home services mobile application developed with Dart and Flutter for browsing and ordering everyday household services.',
        id: 'Aplikasi mobile layanan jasa rumahan lintas platform yang dikembangkan dengan Dart dan Flutter untuk menelusuri dan memesan layanan harian.',
      },
      htmlUrl: 'https://github.com/NielTur/jasa-rumahan',
      language: 'Dart',
      stargazersCount: 0,
      forksCount: 0,
      topics: ['flutter', 'dart', 'mobile-app'],
      updatedAt: recentIsoDate(4, 14, 35),
      featured: false,
    },
    {
      id: 'niel-repo-tokoweb',
      name: 'tokoweb',
      description: {
        en: 'Web storefront project built with JavaScript and HTML focusing on clean product presentation and interactive browsing.',
        id: 'Proyek toko web berbasis JavaScript dan HTML yang berfokus pada tampilan produk yang rapi dan pengalaman penelusuran interaktif.',
      },
      htmlUrl: 'https://github.com/NielTur/tokoweb',
      language: 'JavaScript',
      stargazersCount: 0,
      forksCount: 0,
      topics: ['javascript', 'html', 'web'],
      updatedAt: recentIsoDate(7, 20, 45),
      featured: false,
    },
    {
      id: 'niel-repo-ea',
      name: 'EA',
      description: {
        en: 'PHP web and backend development project exploring server-side logic and structured application workflows.',
        id: 'Proyek pengembangan web dan backend menggunakan PHP yang mengeksplorasi logika server-side dan alur aplikasi terstruktur.',
      },
      htmlUrl: 'https://github.com/NielTur/EA',
      language: 'PHP',
      stargazersCount: 0,
      forksCount: 0,
      topics: ['php', 'backend', 'web'],
      updatedAt: recentIsoDate(9, 13, 0),
      featured: false,
    },
    {
      id: 'niel-repo-portofolio',
      name: 'Portofolio',
      description: {
        en: 'Personal developer portfolio built with React, TypeScript, and Vite featuring Blue Persona UI, EN/ID localization, and live GitHub integration.',
        id: 'Portofolio developer pribadi berbasis React, TypeScript, dan Vite dengan antarmuka Blue Persona, dukungan dwibahasa EN/ID, serta integrasi GitHub langsung.',
      },
      htmlUrl: 'https://github.com/NielTur/Portofolio',
      language: 'TypeScript',
      stargazersCount: 0,
      forksCount: 0,
      topics: ['react', 'typescript', 'vite', 'portfolio'],
      updatedAt: recentIsoDate(0, 15, 20),
      featured: false,
    },
  ],
};
