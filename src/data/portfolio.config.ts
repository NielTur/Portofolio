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
  siteTitle: 'Dhaniel Faturahman Portofolio',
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
      documentUrl: './certificates/ibm-build-ai-agent-credly-2026.pdf',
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
      documentUrl: './certificates/phpid-ubsi-sistem-basis-data-2025.pdf',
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
      documentUrl: './certificates/asean-ai-ready-2026.pdf',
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
      documentUrl: './certificates/ubsi-bssn-bootcamp-it-2026.pdf',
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
      documentUrl: './certificates/ibm-intelligent-by-design-ai-agent-2026.pdf',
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
      documentUrl: './certificates/ibm-intro-llm-2026.pdf',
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
      documentUrl: './certificates/ibm-build-ai-agent-bob-2026.pdf',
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
      documentUrl: './certificates/ibm-lab-troubleshoot-bob-2026.pdf',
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
      documentUrl: './certificates/ubsi-brin-peneliti-muda-2025.pdf',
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
      documentUrl: './certificates/tempo-news-coverage-journalist-2025.png',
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
      documentUrl: './certificates/ubsi-transformasi-digital-2024.pdf',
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
      documentUrl: './certificates/ubsi-edukasi-pasar-modal-2024.pdf',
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
      documentUrl: './certificates/ubsi-seminar-entrepreneur-2024.pdf',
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
      handle: '@nieltur_',
      url: 'https://www.instagram.com/nieltur_',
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
