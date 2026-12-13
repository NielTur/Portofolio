export type Locale = 'en' | 'id';

export interface LocalizedText {
  en: string;
  id: string;
}

export interface HeroConfig {
  topLabel: string;
  creatorBadgePrefix: LocalizedText;
  creatorHandle: string;
  japaneseTagline: string;
  secondaryTagline: LocalizedText;
  giantBackdropWord: string;
  portraitImage?: string;
  portraitAlt: LocalizedText;
  cardName: string;
  cardDescription: LocalizedText;
  ctaPrimary: LocalizedText;
  ctaSecondary: LocalizedText;
}

export interface PersonaStat {
  key: string;
  label: LocalizedText;
  rank: number;
  value: number;
}

export interface EducationItem {
  institution: string;
  degree: LocalizedText;
  major: LocalizedText;
  period: LocalizedText;
  summary: LocalizedText;
}

export interface JourneyItem {
  period: string;
  role: LocalizedText;
  org: string;
  summary: LocalizedText;
}

export interface BioConfig {
  codename: string;
  fullName: string;
  role: LocalizedText;
  location: string;
  availability: LocalizedText;
  motto?: string;
  headline: LocalizedText;
  paragraphs: LocalizedText[];
  highlights: { label: LocalizedText; value: string }[];
  personaStats: PersonaStat[];
  education: EducationItem[];
  journey: JourneyItem[];
}

export type SkillCategory = 'backend' | 'frontend' | 'mobile';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  level: number;
  rankLabel: string;
  years: string;
  summary: LocalizedText;
  iconKey: string;
}

export interface GithubPushCommit {
  sha: string;
  message: string;
  url: string;
}

export interface GithubPushActivityItem {
  id: string;
  repoName: string;
  repoUrl: string;
  branch: string;
  createdAt: string;
  commitCount: number;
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
  updatedAt: string;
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

export type SocialPlatform =
  | 'github'
  | 'linkedin'
  | 'instagram'
  | 'x'
  | 'discord'
  | 'youtube'
  | 'tiktok'
  | 'email';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  name: string;
  arcana: string;
  rank: string;
  handle: string;
  url: string;
  description: LocalizedText;
  copyValue?: string;
}

export interface PortfolioConfig {
  githubUsername: string;
  siteTitle: string;
  email: string;
  hero: HeroConfig;
  bio: BioConfig;
  skills: SkillItem[];
  certificates: CertificateItem[];
  socials: SocialLinkItem[];
  fallbackGithubActivity: GithubPushActivityItem[];
  fallbackGithubProjects: GithubProjectItem[];
}
