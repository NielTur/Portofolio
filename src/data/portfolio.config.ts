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
   * Replace 'your-github-username' with your real public GitHub username
   * to fetch live GitHub push activity and repositories automatically.
   */
  githubUsername: 'your-github-username',
  siteTitle: 'Raka Pratama // Blue Persona Portfolio',
  email: 'raka.pratama@example.dev',

  hero: {
    topLabel: 'Blue Persona',
    creatorBadgePrefix: {
      en: 'Created by',
      id: 'Dibuat oleh',
    },
    creatorHandle: 'RakaDev',
    japaneseTagline: 'フルスタック開発者',
    secondaryTagline: {
      en: 'Full-Stack Web Engineer & Visual Systems Architect',
      id: 'Full-Stack Web Engineer & Arsitek Sistem Visual',
    },
    giantBackdropWord: 'DEV',
    /**
     * Optional custom portrait image path (e.g. '/portrait.png' inside public/ or an https URL).
     * Leave empty to display the built-in blue anime-editorial vector artwork.
     */
    portraitImage: '',
    portraitAlt: {
      en: 'Editorial blue-toned anime developer portrait of Raka Pratama',
      id: 'Potret ilustrasi anime editorial bernuansa biru Raka Pratama',
    },
    cardName: 'Raka Pratama',
    cardDescription: {
      en: 'Crafting resilient full-stack web apps, bold blue editorial interfaces, and fast developer tooling with graphic precision.',
      id: 'Merancang aplikasi web full-stack yang tangguh, antarmuka editorial biru yang berani, dan perkakas developer cepat dengan presisi grafis.',
    },
    ctaPrimary: {
      en: 'Explore Projects',
      id: 'Lihat Proyek',
    },
    ctaSecondary: {
      en: 'Social Links',
      id: 'Kontak & Sosmed',
    },
  },

  bio: {
    codename: 'COBALT',
    fullName: 'Raka Pratama',
    role: {
      en: 'Full-Stack Software Engineer',
      id: 'Full-Stack Software Engineer',
    },
    location: 'Jakarta, Indonesia',
    availability: {
      en: 'Available for Select Projects & Roles',
      id: 'Tersedia untuk Proyek & Peluang Baru',
    },
    headline: {
      en: 'Bridging expressive graphic UI craft with clean, production-grade full-stack engineering.',
      id: 'Menjembatani estetika UI grafis yang ekspresif dengan rekayasa full-stack yang bersih dan siap produksi.',
    },
    paragraphs: [
      {
        en: 'I am a full-stack web developer focused on TypeScript, React, Go, and cloud-native architectures. My work combines sharp editorial typography, responsive motion, and disciplined backend engineering so interfaces feel alive without sacrificing speed.',
        id: 'Saya adalah developer web full-stack yang berfokus pada TypeScript, React, Go, dan arsitektur cloud-native. Karya saya memadukan tipografi editorial yang tajam, gerak responsif, dan rekayasa backend yang disiplin agar antarmuka terasa hidup tanpa mengorbankan performa.',
      },
      {
        en: 'Over the past five years, I have designed component libraries, scaled real-time telemetry dashboards, and shipped developer CLI tools used across distributed engineering teams in Southeast Asia and beyond.',
        id: 'Selama lima tahun terakhir, saya merancang pustaka komponen, menskalakan dasbor telemetri real-time, serta merilis perkakas CLI developer yang digunakan oleh berbagai tim rekayasa terdistribusi di Asia Tenggara dan global.',
      },
      {
        en: 'Inspired by Japanese poster design and Persona UI direction, I treat every web product like an interactive graphic artifact—structured, accessible, and unmistakable.',
        id: 'Terinspirasi dari desain poster Jepang dan arahan UI Persona, saya memperlakukan setiap produk web sebagai artefak grafis interaktif—terstruktur, mudah diakses, dan berkarakter kuat.',
      },
    ],
    highlights: [
      {
        label: { en: 'Years Engineering', id: 'Tahun Pengalaman' },
        value: '5+ YRS',
      },
      {
        label: { en: 'Projects Shipped', id: 'Proyek Dirilis' },
        value: '42+',
      },
      {
        label: { en: 'Core Focus', id: 'Fokus Utama' },
        value: 'TS · GO · UI',
      },
    ],
    personaStats: [
      {
        key: 'frontend',
        label: { en: 'Frontend', id: 'Frontend' },
        rank: 5,
        value: 96,
      },
      {
        key: 'backend',
        label: { en: 'Backend', id: 'Backend' },
        rank: 5,
        value: 90,
      },
      {
        key: 'uiux',
        label: { en: 'UI / UX', id: 'UI / UX' },
        rank: 5,
        value: 94,
      },
      {
        key: 'systems',
        label: { en: 'Systems', id: 'Sistem' },
        rank: 4,
        value: 86,
      },
      {
        key: 'cloud',
        label: { en: 'Cloud Ops', id: 'Cloud Ops' },
        rank: 4,
        value: 84,
      },
    ],
    journey: [
      {
        period: '2024 — PRESENT',
        role: {
          en: 'Senior Full-Stack Engineer',
          id: 'Senior Full-Stack Engineer',
        },
        org: 'AetherGrid Labs',
        summary: {
          en: 'Leading design-system architecture and Go/TypeScript observability dashboards serving 120k+ monthly active users.',
          id: 'Memimpin arsitektur design system dan dasbor observabilitas Go/TypeScript yang melayani lebih dari 120 ribu pengguna aktif bulanan.',
        },
      },
      {
        period: '2022 — 2024',
        role: {
          en: 'Frontend & Systems Engineer',
          id: 'Frontend & Systems Engineer',
        },
        org: 'Nusantara Cloud Works',
        summary: {
          en: 'Built high-throughput React analytics portals, cut bundle latency by 48%, and standardized CI/CD preview pipelines.',
          id: 'Membangun portal analitik React berkecepatan tinggi, memangkas latensi bundle sebesar 48%, dan menstandarkan pipeline pratinjau CI/CD.',
        },
      },
      {
        period: '2020 — 2022',
        role: {
          en: 'Web Application Developer',
          id: 'Pengembang Aplikasi Web',
        },
        org: 'Studio Kuro Interactive',
        summary: {
          en: 'Delivered bilingual editorial web experiences, custom SVG animation engines, and PostgreSQL-backed SaaS tools.',
          id: 'Menghadirkan situs web editorial dwibahasa, mesin animasi SVG kustom, dan aplikasi SaaS berbasis PostgreSQL.',
        },
      },
    ],
  },

  skills: [
    {
      id: 'typescript',
      name: 'TypeScript',
      category: 'frontend',
      level: 96,
      rankLabel: 'MAX',
      years: '5 yrs',
      summary: {
        en: 'Strict type-level modeling, full-stack shared contracts, and resilient React/Node codebases.',
        id: 'Pemodelan tipe yang ketat, kontrak bersama full-stack, dan basis kode React/Node yang andal.',
      },
      iconKey: 'typescript',
    },
    {
      id: 'react',
      name: 'React & Next.js',
      category: 'frontend',
      level: 95,
      rankLabel: 'MAX',
      years: '5 yrs',
      summary: {
        en: 'Accessible component systems, concurrent rendering patterns, and crisp stateful interactions.',
        id: 'Sistem komponen aksesibel, pola concurrent rendering, dan interaksi stateful yang responsif.',
      },
      iconKey: 'react',
    },
    {
      id: 'vite-css',
      name: 'Vite & Modern CSS',
      category: 'frontend',
      level: 94,
      rankLabel: 'LV.9',
      years: '4 yrs',
      summary: {
        en: 'Zero-bloat CSS architectures, responsive grid layouts, custom tokens, and fluid editorial typography.',
        id: 'Arsitektur CSS ringan tanpa beban berlebih, tata letak grid responsif, design token, dan tipografi editorial.',
      },
      iconKey: 'vite',
    },
    {
      id: 'tailwind',
      name: 'Design Systems',
      category: 'frontend',
      level: 91,
      rankLabel: 'LV.9',
      years: '4 yrs',
      summary: {
        en: 'Multi-theme token engineering, accessible ARIA primitives, and Storybook component governance.',
        id: 'Rekayasa token multi-tema, primitif ARIA yang aksesibel, dan tata kelola komponen Storybook.',
      },
      iconKey: 'css',
    },
    {
      id: 'nodejs',
      name: 'Node.js & Express',
      category: 'backend',
      level: 90,
      rankLabel: 'LV.9',
      years: '5 yrs',
      summary: {
        en: 'Event-driven APIs, worker queues, secure JWT/OAuth flows, and edge-ready TypeScript services.',
        id: 'API berbasis event, antrean worker, alur autentikasi JWT/OAuth aman, dan layanan TypeScript siap edge.',
      },
      iconKey: 'nodejs',
    },
    {
      id: 'golang',
      name: 'Go (Golang)',
      category: 'backend',
      level: 86,
      rankLabel: 'LV.8',
      years: '3 yrs',
      summary: {
        en: 'Low-latency concurrent microservices, gRPC pipelines, and lightweight CLI utilities.',
        id: 'Layanan mikro konkuren berlatensi rendah, pipeline gRPC, dan utilitas CLI yang ringkas.',
      },
      iconKey: 'go',
    },
    {
      id: 'postgresql',
      name: 'PostgreSQL & Prisma',
      category: 'backend',
      level: 89,
      rankLabel: 'LV.8',
      years: '4 yrs',
      summary: {
        en: 'Relational schema design, query index tuning, transactional integrity, and migration automation.',
        id: 'Desain skema relasional, optimasi indeks kueri, integritas transaksi, dan otomatisasi migrasi.',
      },
      iconKey: 'postgres',
    },
    {
      id: 'apis',
      name: 'REST & GraphQL',
      category: 'backend',
      level: 92,
      rankLabel: 'LV.9',
      years: '4 yrs',
      summary: {
        en: 'Schema-first API contracts, OpenAPI specs, caching layers, and resilient client-side state syncing.',
        id: 'Kontrak API schema-first, spesifikasi OpenAPI, lapisan cache, dan sinkronisasi state sisi klien yang tangguh.',
      },
      iconKey: 'api',
    },
    {
      id: 'docker',
      name: 'Docker & Containers',
      category: 'tools',
      level: 85,
      rankLabel: 'LV.8',
      years: '3 yrs',
      summary: {
        en: 'Multi-stage container builds, reproducible dev environments, and lean production images.',
        id: 'Build kontainer multi-tahap, lingkungan pengembangan yang konsisten, dan image produksi yang ramping.',
      },
      iconKey: 'docker',
    },
    {
      id: 'git-ci',
      name: 'Git & GitHub Actions',
      category: 'tools',
      level: 93,
      rankLabel: 'LV.9',
      years: '5 yrs',
      summary: {
        en: 'Automated test matrices, preview deployments, release workflows, and clean branching discipline.',
        id: 'Matriks pengujian otomatis, pratinjau deployment, alur rilis, dan disiplin manajemen branch.',
      },
      iconKey: 'git',
    },
    {
      id: 'cloud',
      name: 'AWS & Cloudflare',
      category: 'tools',
      level: 84,
      rankLabel: 'LV.8',
      years: '3 yrs',
      summary: {
        en: 'Edge workers, S3/CloudFront pipelines, serverless deployments, and zero-downtime static hosting.',
        id: 'Edge workers, pipeline S3/CloudFront, deployment serverless, dan hosting statis tanpa downtime.',
      },
      iconKey: 'cloud',
    },
    {
      id: 'figma',
      name: 'Figma & Art Direction',
      category: 'design',
      level: 91,
      rankLabel: 'LV.9',
      years: '4 yrs',
      summary: {
        en: 'High-contrast graphic layouts, poster-inspired grid systems, and interactive component prototypes.',
        id: 'Tata letak grafis berkontras tinggi, sistem grid terinspirasi poster, dan prototipe komponen interaktif.',
      },
      iconKey: 'figma',
    },
    {
      id: 'svg-motion',
      name: 'SVG & Motion Craft',
      category: 'design',
      level: 89,
      rankLabel: 'LV.8',
      years: '3 yrs',
      summary: {
        en: 'Custom vector art, Persona-inspired angled UI transitions, and accessible reduced-motion states.',
        id: 'Ilustrasi vektor kustom, transisi UI miring bergaya Persona, dan dukungan reduced-motion yang aksesibel.',
      },
      iconKey: 'motion',
    },
  ],

  certificates: [
    {
      id: 'aws-saa',
      title: {
        en: 'AWS Certified Solutions Architect — Associate',
        id: 'AWS Certified Solutions Architect — Associate',
      },
      issuer: 'Amazon Web Services',
      issueDate: '2025-11',
      credentialId: 'AWS-SAA-C03-88421',
      credentialUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
      category: 'cloud',
      skills: ['AWS Architecture', 'High Availability', 'IAM & VPC', 'Serverless'],
      description: {
        en: 'Validated design of fault-tolerant, cost-optimized, and secure distributed cloud architectures on AWS.',
        id: 'Validasi perancangan arsitektur cloud terdistribusi yang tahan gangguan, efisien biaya, dan aman di AWS.',
      },
    },
    {
      id: 'meta-frontend',
      title: {
        en: 'Meta Front-End Developer Professional Certificate',
        id: 'Sertifikat Profesional Front-End Developer Meta',
      },
      issuer: 'Meta / Coursera',
      issueDate: '2025-05',
      credentialId: 'META-FE-2025-4419',
      credentialUrl: 'https://www.coursera.org/professional-certificates/meta-front-end-developer',
      category: 'frontend',
      skills: ['React', 'Accessibility', 'Responsive UI', 'UX Architecture'],
      description: {
        en: 'Comprehensive mastery of React engineering, semantic HTML/CSS layouts, accessibility audits, and UI testing.',
        id: 'Penguasaan menyeluruh rekayasa React, tata letak HTML/CSS semantik, audit aksesibilitas, dan pengujian antarmuka.',
      },
    },
    {
      id: 'openjs-node',
      title: {
        en: 'OpenJS Node.js Application Developer (JSNAD)',
        id: 'OpenJS Node.js Application Developer (JSNAD)',
      },
      issuer: 'The Linux Foundation',
      issueDate: '2024-10',
      credentialId: 'LF-JSNAD-79302',
      credentialUrl: 'https://training.linuxfoundation.org/certification/jsnad/',
      category: 'backend',
      skills: ['Node.js', 'Streams & Buffers', 'Async Control', 'Diagnostics'],
      description: {
        en: 'Performance-based certification verifying real-world Node.js backend architecture, streams, and error resilience.',
        id: 'Sertifikasi berbasis praktik yang menguji arsitektur backend Node.js dunia nyata, streams, dan ketahanan penanganan galat.',
      },
    },
    {
      id: 'gcp-genai',
      title: {
        en: 'Google Cloud Generative AI & ML Engineering',
        id: 'Rekayasa Generative AI & ML Google Cloud',
      },
      issuer: 'Google Cloud',
      issueDate: '2025-08',
      credentialId: 'GCP-AI-55104',
      credentialUrl: 'https://cloud.google.com/learn/certification',
      category: 'ai',
      skills: ['LLM Integration', 'Prompt Systems', 'Vertex AI', 'Evaluation'],
      description: {
        en: 'Applied engineering of production AI workflows, retrieval pipelines, evaluation harnesses, and responsible guardrails.',
        id: 'Rekayasa terapan alur kerja AI produksi, pipeline retrieval, kerangka evaluasi, dan pengaman penggunaan bertanggung jawab.',
      },
    },
    {
      id: 'security-plus',
      title: {
        en: 'CompTIA Security+ Web & Cloud Foundations',
        id: 'Fondasi Keamanan Web & Cloud CompTIA Security+',
      },
      issuer: 'CompTIA',
      issueDate: '2024-06',
      credentialId: 'COMP-SEC-61820',
      credentialUrl: 'https://www.comptia.org/certifications/security',
      category: 'security',
      skills: ['OWASP Top 10', 'Zero Trust', 'Cryptography', 'Threat Modeling'],
      description: {
        en: 'Core security practices covering threat modeling, secure authentication, encryption, and application hardening.',
        id: 'Praktik keamanan inti mencakup pemodelan ancaman, autentikasi aman, enkripsi, dan penguatan aplikasi web.',
      },
    },
    {
      id: 'cncf-kcna',
      title: {
        en: 'Kubernetes & Cloud Native Associate (KCNA)',
        id: 'Kubernetes & Cloud Native Associate (KCNA)',
      },
      issuer: 'Cloud Native Computing Foundation',
      issueDate: '2025-02',
      credentialId: 'CNCF-KCNA-30917',
      credentialUrl: 'https://training.linuxfoundation.org/certification/kubernetes-and-cloud-native-associate-kcna/',
      category: 'cloud',
      skills: ['Kubernetes', 'Observability', 'Container Ops', 'GitOps'],
      description: {
        en: 'Demonstrated fluency in cloud-native orchestration, container scheduling, telemetry standards, and GitOps delivery.',
        id: 'Penguasaan orkestrasi cloud-native, penjadwalan kontainer, standar telemetri, dan pengiriman berbasis GitOps.',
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
      handle: '@rakadev',
      url: 'https://github.com/rakadev',
      description: {
        en: 'Open-source repositories, UI experiments, CLI packages, and daily engineering push logs.',
        id: 'Repositori open-source, eksperimen UI, paket CLI, dan catatan push rekayasa harian.',
      },
    },
    {
      id: 'social-linkedin',
      platform: 'linkedin',
      name: 'LinkedIn',
      arcana: 'THE EMPEROR',
      rank: 'RANK 9',
      handle: 'in/rakapratama',
      url: 'https://linkedin.com/in/rakapratama',
      description: {
        en: 'Career timeline, engineering leadership notes, and direct professional inquiries.',
        id: 'Linimasa karier, catatan rekayasa perangkat lunak, dan komunikasi profesional langsung.',
      },
    },
    {
      id: 'social-instagram',
      platform: 'instagram',
      name: 'Instagram',
      arcana: 'THE STAR',
      rank: 'RANK 8',
      handle: '@rakadev.visuals',
      url: 'https://instagram.com/rakadev.visuals',
      description: {
        en: 'Visual UI reels, blue editorial poster studies, desk setup shots, and design breakdowns.',
        id: 'Reel visual UI, studi poster editorial biru, dokumentasi ruang kerja, dan bedah desain.',
      },
    },
    {
      id: 'social-x',
      platform: 'x',
      name: 'X / Twitter',
      arcana: 'THE HERMIT',
      rank: 'RANK 8',
      handle: '@rakadev_id',
      url: 'https://x.com/rakadev_id',
      description: {
        en: 'Build-in-public threads, TypeScript patterns, frontend performance notes, and design riffs.',
        id: 'Utas build-in-public, pola TypeScript, catatan performa frontend, dan eksplorasi desain.',
      },
    },
    {
      id: 'social-discord',
      platform: 'discord',
      name: 'Discord',
      arcana: 'THE CHARIOT',
      rank: 'RANK 9',
      handle: 'rakadev.cobalt',
      url: 'https://discord.com',
      copyValue: 'rakadev.cobalt',
      description: {
        en: 'Fastest channel for collaborative dev sprints, code reviews, and creative tech communities.',
        id: 'Saluran tercepat untuk kolaborasi sprint pengembangan, ulasan kode, dan komunitas teknologi kreatif.',
      },
    },
    {
      id: 'social-youtube',
      platform: 'youtube',
      name: 'YouTube',
      arcana: 'THE MAGICIAN',
      rank: 'RANK 7',
      handle: '@rakadev',
      url: 'https://youtube.com/@rakadev',
      description: {
        en: 'Deep-dive coding walkthroughs on stylized web UI, SVG craft, and scalable full-stack apps.',
        id: 'Video panduan mendalam seputar UI web bergaya khas, ilustrasi SVG, dan aplikasi full-stack terukur.',
      },
    },
    {
      id: 'social-email',
      platform: 'email',
      name: 'Email',
      arcana: 'THE WORLD',
      rank: 'RANK MAX',
      handle: 'raka.pratama@example.dev',
      url: 'mailto:raka.pratama@example.dev',
      copyValue: 'raka.pratama@example.dev',
      description: {
        en: 'Direct inbox for product collaborations, freelance architecture, and full-time engineering roles.',
        id: 'Kotak masuk langsung untuk kolaborasi produk, arsitektur freelance, dan peluang peran engineer penuh waktu.',
      },
    },
  ],

  fallbackGithubActivity: [
    {
      id: 'demo-push-1',
      repoName: 'rakadev/cobalt-ui-kit',
      repoUrl: 'https://github.com/rakadev/cobalt-ui-kit',
      branch: 'main',
      createdAt: recentIsoDate(0, 14, 25),
      commitCount: 3,
      commits: [
        {
          sha: '9f4a21c',
          message: 'feat(tokens): refine Persona cobalt gradient scale and focus rings',
          url: 'https://github.com/rakadev/cobalt-ui-kit',
        },
        {
          sha: '6c1e8b4',
          message: 'fix(nav): prevent subpixel horizontal overflow on mobile drawer',
          url: 'https://github.com/rakadev/cobalt-ui-kit',
        },
        {
          sha: '2a7d90e',
          message: 'docs: add bilingual EN/ID setup examples',
          url: 'https://github.com/rakadev/cobalt-ui-kit',
        },
      ],
    },
    {
      id: 'demo-push-2',
      repoName: 'rakadev/persona-motion-engine',
      repoUrl: 'https://github.com/rakadev/persona-motion-engine',
      branch: 'feat/diagonal-wipe',
      createdAt: recentIsoDate(1, 19, 40),
      commitCount: 2,
      commits: [
        {
          sha: '4b8c32a',
          message: 'feat(transitions): add GPU-accelerated angled slash reveal preset',
          url: 'https://github.com/rakadev/persona-motion-engine',
        },
        {
          sha: '8d3f19b',
          message: 'test(a11y): assert prefers-reduced-motion fallback behavior',
          url: 'https://github.com/rakadev/persona-motion-engine',
        },
      ],
    },
    {
      id: 'demo-push-3',
      repoName: 'rakadev/edge-pulse-monitor',
      repoUrl: 'https://github.com/rakadev/edge-pulse-monitor',
      branch: 'main',
      createdAt: recentIsoDate(3, 11, 15),
      commitCount: 4,
      commits: [
        {
          sha: 'e12c50f',
          message: 'perf(ingest): batch telemetry frames over WebSocket stream',
          url: 'https://github.com/rakadev/edge-pulse-monitor',
        },
        {
          sha: 'c74a89d',
          message: 'feat(calendar): highlight incident-free streak badges per day',
          url: 'https://github.com/rakadev/edge-pulse-monitor',
        },
      ],
    },
    {
      id: 'demo-push-4',
      repoName: 'rakadev/go-stream-ledger',
      repoUrl: 'https://github.com/rakadev/go-stream-ledger',
      branch: 'main',
      createdAt: recentIsoDate(5, 16, 5),
      commitCount: 2,
      commits: [
        {
          sha: 'a39b44e',
          message: 'feat(worker): add graceful shutdown drain for Kafka consumer',
          url: 'https://github.com/rakadev/go-stream-ledger',
        },
        {
          sha: '71f2e09',
          message: 'chore(ci): wire Go 1.23 race detector into GitHub Actions',
          url: 'https://github.com/rakadev/go-stream-ledger',
        },
      ],
    },
    {
      id: 'demo-push-5',
      repoName: 'rakadev/kuro-cli-bundler',
      repoUrl: 'https://github.com/rakadev/kuro-cli-bundler',
      branch: 'release/v1.4',
      createdAt: recentIsoDate(7, 21, 50),
      commitCount: 3,
      commits: [
        {
          sha: '55d0c18',
          message: 'feat(analyzer): render treemap diff directly in terminal',
          url: 'https://github.com/rakadev/kuro-cli-bundler',
        },
        {
          sha: '19b4a77',
          message: 'fix(paths): normalize Windows backslash glob filters',
          url: 'https://github.com/rakadev/kuro-cli-bundler',
        },
      ],
    },
    {
      id: 'demo-push-6',
      repoName: 'rakadev/bilingual-mdx-studio',
      repoUrl: 'https://github.com/rakadev/bilingual-mdx-studio',
      branch: 'main',
      createdAt: recentIsoDate(10, 9, 30),
      commitCount: 2,
      commits: [
        {
          sha: 'f82d11a',
          message: 'feat(i18n): synchronize EN/ID frontmatter validation diagnostics',
          url: 'https://github.com/rakadev/bilingual-mdx-studio',
        },
        {
          sha: '30e7c62',
          message: 'style(editor): polish monospace token contrast in dark blue theme',
          url: 'https://github.com/rakadev/bilingual-mdx-studio',
        },
      ],
    },
  ],

  fallbackGithubProjects: [
    {
      id: 'proj-cobalt-ui-kit',
      name: 'cobalt-ui-kit',
      description: {
        en: 'Accessible React + TypeScript component library inspired by Japanese editorial posters and Persona 3 Reload cobalt interfaces.',
        id: 'Pustaka komponen React + TypeScript yang aksesibel, terinspirasi dari poster editorial Jepang dan antarmuka biru kobalt Persona 3 Reload.',
      },
      htmlUrl: 'https://github.com/rakadev/cobalt-ui-kit',
      homepage: 'https://github.com/rakadev/cobalt-ui-kit',
      language: 'TypeScript',
      stargazersCount: 284,
      forksCount: 41,
      topics: ['react', 'typescript', 'design-system', 'persona-ui', 'css-tokens'],
      updatedAt: recentIsoDate(0, 14, 25),
      featured: true,
    },
    {
      id: 'proj-edge-pulse-monitor',
      name: 'edge-pulse-monitor',
      description: {
        en: 'Real-time distributed uptime and latency dashboard built with Go workers, WebSockets, and a high-contrast calendar telemetry view.',
        id: 'Dasbor pemantauan uptime dan latensi terdistribusi secara real-time dengan worker Go, WebSocket, serta tampilan kalender telemetri berkontras tinggi.',
      },
      htmlUrl: 'https://github.com/rakadev/edge-pulse-monitor',
      homepage: 'https://github.com/rakadev/edge-pulse-monitor',
      language: 'Go',
      stargazersCount: 196,
      forksCount: 29,
      topics: ['golang', 'observability', 'websockets', 'cloud-native'],
      updatedAt: recentIsoDate(3, 11, 15),
      featured: true,
    },
    {
      id: 'proj-persona-motion-engine',
      name: 'persona-motion-engine',
      description: {
        en: 'Lightweight CSS + SVG motion primitives for crisp angled slash reveals, kinetic typography, and reduced-motion-safe UI transitions.',
        id: 'Primitif animasi CSS + SVG ringan untuk transisi potongan diagonal yang tajam, tipografi kinetik, dan animasi ramah reduced-motion.',
      },
      htmlUrl: 'https://github.com/rakadev/persona-motion-engine',
      language: 'TypeScript',
      stargazersCount: 152,
      forksCount: 18,
      topics: ['animation', 'svg', 'ui-engineering', 'vite'],
      updatedAt: recentIsoDate(1, 19, 40),
      featured: false,
    },
    {
      id: 'proj-go-stream-ledger',
      name: 'go-stream-ledger',
      description: {
        en: 'Idempotent event-sourced financial ledger service written in Go and PostgreSQL with deterministic replay tests.',
        id: 'Layanan buku besar event-sourced yang idempoten dibangun dengan Go dan PostgreSQL lengkap dengan pengujian replay deterministik.',
      },
      htmlUrl: 'https://github.com/rakadev/go-stream-ledger',
      language: 'Go',
      stargazersCount: 118,
      forksCount: 22,
      topics: ['postgresql', 'event-sourcing', 'microservices', 'testing'],
      updatedAt: recentIsoDate(5, 16, 5),
      featured: false,
    },
    {
      id: 'proj-kuro-cli-bundler',
      name: 'kuro-cli-bundler',
      description: {
        en: 'Fast developer CLI that inspects Vite & Rollup asset chunks, spots accidental bundle regressions, and prints ASCII treemaps.',
        id: 'CLI developer cepat untuk memeriksa chunk aset Vite & Rollup, mendeteksi regresi ukuran bundle, dan menampilkan treemap terminal.',
      },
      htmlUrl: 'https://github.com/rakadev/kuro-cli-bundler',
      language: 'Rust',
      stargazersCount: 94,
      forksCount: 11,
      topics: ['cli', 'rust', 'vite', 'performance'],
      updatedAt: recentIsoDate(7, 21, 50),
      featured: false,
    },
    {
      id: 'proj-bilingual-mdx-studio',
      name: 'bilingual-mdx-studio',
      description: {
        en: 'Side-by-side EN/ID MDX documentation toolkit with synchronized heading checks, link linting, and static export.',
        id: 'Perkakas dokumentasi MDX dwibahasa EN/ID berdampingan dengan pemeriksaan struktur judul, validasi tautan, dan ekspor statis.',
      },
      htmlUrl: 'https://github.com/rakadev/bilingual-mdx-studio',
      language: 'Python',
      stargazersCount: 78,
      forksCount: 14,
      topics: ['i18n', 'mdx', 'documentation', 'developer-tools'],
      updatedAt: recentIsoDate(10, 9, 30),
      featured: false,
    },
  ],
};
