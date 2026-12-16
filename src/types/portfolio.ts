export type Locale = 'en' | 'id';

export interface LocalizedText {
  en: string;
  id: string;
}

export interface HeroConfig {
  topLabel: string;
  creatorBadgePrefix: LocalizedText;
  creatorHandle: string;
  eyebrowTagline: LocalizedText;
  japaneseTagline?: string;
  secondaryTagline: LocalizedText;
  giantBackdropWord: string;
  portraitImage?: string;
  portraitAlt: LocalizedText;
  cardName: string;
  cardDescription: LocalizedText;
  ctaPrimary: LocalizedText;
  ctaCv: LocalizedText;
  ctaCvUnavailable: LocalizedText;
  ctaSecondary: LocalizedText;
}

export interface CoreFocusItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  tag: LocalizedText;
}

export interface EducationItem {
  institution: string;
  degree: LocalizedText;
  major: LocalizedText;
  period: LocalizedText;
  summary: LocalizedText;
}

export type ExperienceType = 'organization' | 'project' | 'internship';

export interface ExperienceItem {
  id: string;
  type: ExperienceType;
  role: LocalizedText;
  organization: string;
  period: LocalizedText;
  location?: string;
  summary: LocalizedText;
  responsibilities: LocalizedText[];
  link?: {
    label: LocalizedText;
    to: string;
    external?: boolean;
  };
}

export interface BioConfig {
  preferredName: string;
  fullName: string;
  role: LocalizedText;
  location: string;
  availability: LocalizedText;
  headline: LocalizedText;
  motto?: string;
  personalTitle: LocalizedText;
  personalParagraphs: LocalizedText[];
  professionalTitle: LocalizedText;
  professionalParagraphs: LocalizedText[];
  highlights: { label: LocalizedText; value: string }[];
  coreFocus: CoreFocusItem[];
  education: EducationItem[];
}

export type SkillCategory = 'languages' | 'frameworks' | 'database' | 'tools';

export type SkillProficiency = 'practical' | 'working' | 'familiar';

export interface SkillProjectRef {
  label: string;
  to: string;
  external?: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency?: SkillProficiency;
  summary: LocalizedText;
  iconKey: string;
  projects: SkillProjectRef[];
}

export interface ProjectScreenshotSlot {
  id: string;
  label: LocalizedText;
  caption: LocalizedText;
  imageUrl?: string;
  role?: LocalizedText;
  orientation?: 'landscape' | 'portrait';
}

export interface InapinVerificationSummary {
  methodology: LocalizedText;
  plannedDuration: LocalizedText;
  umlArtifacts: string[];
  blackBoxTotal: number;
  blackBoxBreakdown: {
    role: LocalizedText;
    count: number;
    highlights: LocalizedText;
  }[];
  blackBoxNote: LocalizedText;
  journalSubmission: {
    journal: string;
    status: LocalizedText;
    note: LocalizedText;
  };
  schemaEvolutionNote: LocalizedText;
}

export interface ErdColumn {
  name: string;
  type: string;
  key?: 'PK' | 'FK' | 'UK' | 'LFK';
  note?: string;
}

export interface ErdTable {
  name: string;
  role: LocalizedText;
  columns: ErdColumn[];
}

export interface InapinCaseStudy {
  slug: 'inapin';
  title: string;
  subtitle: LocalizedText;
  status: LocalizedText;
  category: LocalizedText;
  repositoryUrl: string;
  period: LocalizedText;
  role: LocalizedText;
  teamSize: number;
  summary: LocalizedText;
  overview: LocalizedText[];
  background: LocalizedText[];
  stack: { group: LocalizedText; items: string[] }[];
  features: { title: LocalizedText; description: LocalizedText; roleScope: LocalizedText }[];
  contribution: {
    summary: LocalizedText;
    highlights: LocalizedText[];
    excludedScope: LocalizedText;
  };
  team: { role: LocalizedText; count: number; focus: LocalizedText }[];
  architectureStats: { label: LocalizedText; value: string }[];
  technicalHighlights: LocalizedText[];
  engineeringReflections: LocalizedText[];
  erdTables: ErdTable[];
  erdRelationships: {
    from: string;
    to: string;
    cardinality: string;
    kind: 'db-fk' | 'logical-fk';
    label: string;
  }[];
  screenshots: ProjectScreenshotSlot[];
  galleryNotice?: LocalizedText;
  verification?: InapinVerificationSummary;
}

export interface MonorepoPackageItem {
  path: string;
  label: LocalizedText;
  runtime: string;
  fileSummary: LocalizedText;
  highlights: LocalizedText[];
}

export interface StateMachineNode {
  id: string;
  label: string;
  phase: 'entry' | 'payment' | 'matching' | 'active' | 'terminal' | 'cancelled';
  caption: LocalizedText;
}

export interface ScheduledCommandItem {
  command: string;
  cadence: LocalizedText;
  purpose: LocalizedText;
}

export interface SchemaDomainGroup {
  id: 'identity' | 'catalog' | 'orders' | 'payments';
  title: LocalizedText;
  summary: LocalizedText;
  tables: {
    name: string;
    role: LocalizedText;
    keyNotes: string;
  }[];
}

export interface EvolutionComparisonItem {
  topic: LocalizedText;
  inapin: LocalizedText;
  klikberes: LocalizedText;
}

export interface KlikBeresCaseStudy {
  slug: 'klikberes';
  title: string;
  subtitle: LocalizedText;
  status: LocalizedText;
  category: LocalizedText;
  repositoryUrl: string;
  period: LocalizedText;
  role: LocalizedText;
  academicContext: LocalizedText;
  summary: LocalizedText;
  overview: LocalizedText[];
  background: LocalizedText[];
  stack: { group: LocalizedText; items: string[] }[];
  monorepo: MonorepoPackageItem[];
  features: { title: LocalizedText; description: LocalizedText; roleScope: LocalizedText }[];
  orderStates: StateMachineNode[];
  paymentStatuses: string[];
  marketplaceRules: { key: string; value: string; label: LocalizedText }[];
  contribution: {
    summary: LocalizedText;
    highlights: LocalizedText[];
    contextNote: LocalizedText;
  };
  evolutionFromInapin: EvolutionComparisonItem[];
  architectureStats: { label: LocalizedText; value: string }[];
  technicalHighlights: LocalizedText[];
  scheduledCommands: ScheduledCommandItem[];
  testSuiteSummary: {
    backendFeatureFiles: number;
    backendTestMethods: number;
    flutterTestFiles: number;
    note: LocalizedText;
    groups: { area: string; details: LocalizedText }[];
  };
  schemaDomains: SchemaDomainGroup[];
  schemaNote: LocalizedText;
  engineeringReflections: LocalizedText[];
  screenshots: ProjectScreenshotSlot[];
  galleryNotice: LocalizedText;
}

export interface CuratedProject {
  id: string;
  name: string;
  category: LocalizedText;
  status: LocalizedText;
  description: LocalizedText;
  technologies: string[];
  highlights: LocalizedText[];
  contribution: LocalizedText;
  repositoryUrl: string;
  liveUrl?: string;
  caseStudyRoute?: string;
  screenshots?: ProjectScreenshotSlot[];
  galleryNotice?: LocalizedText;
}

export interface GithubPushCommit {
  sha: string;
  message: string;
  url: string;
  committedAt?: string;
}

export interface GithubPushActivityItem {
  id: string;
  repoName: string;
  repoUrl: string;
  branch: string;
  createdAt: string;
  commitCount: number | null;
  compareUrl?: string;
  commits: GithubPushCommit[];
}

export interface GithubProjectItem {
  id: number | string;
  name: string;
  description: LocalizedText | string;
  htmlUrl: string;
  homepage?: string;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  topics: string[];
  updatedAt?: string;
  pushedAt?: string;
  featured?: boolean;
}

export type CertificateCategory = 'ai' | 'backend' | 'hki' | 'security' | 'seminar';

export interface CertificateItem {
  id: string;
  title: LocalizedText;
  issuer: string;
  issueDate: string;
  credentialId: string;
  credentialUrl?: string;
  documentUrl?: string;
  category: CertificateCategory;
  skills: string[];
  description: LocalizedText;
}

export type SocialPlatform = 'github' | 'linkedin' | 'instagram' | 'email';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  name: string;
  tag: LocalizedText;
  roleLabel: LocalizedText;
  handle: string;
  url: string;
  description: LocalizedText;
  copyValue?: string;
}

export interface PortfolioConfig {
  githubUsername: string;
  siteUrl: string;
  siteTitle: string;
  siteDescription: string;
  email: string;
  cvUrl?: string;
  cvFilename: string;
  cvUrlId?: string;
  cvFilenameId?: string;
  excludedRepos: string[];
  repoHomepageOverrides: Record<string, string>;
  hero: HeroConfig;
  bio: BioConfig;
  skills: SkillItem[];
  inapinCaseStudy: InapinCaseStudy;
  klikBeresCaseStudy: KlikBeresCaseStudy;
  otherProjects: CuratedProject[];
  experience: ExperienceItem[];
  certificates: CertificateItem[];
  socials: SocialLinkItem[];
}
