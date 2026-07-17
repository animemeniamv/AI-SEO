// =====================================================
// SEO Data Types — AI Marketing OS
// =====================================================

export interface SecurityHeaders {
  strictTransportSecurity: boolean;
  contentSecurityPolicy: boolean;
  xContentTypeOptions: boolean;
  xFrameOptions: boolean;
  xXssProtection: boolean;
  referrerPolicy: boolean;
  permissionsPolicy: boolean;
  score: number; // out of 7
}

export interface SchemaMarkup {
  hasJsonLd: boolean;
  hasMicrodata: boolean;
  hasRdfa: boolean;
  types: string[]; // e.g. ["Organization", "Article", "FAQ"]
  count: number;
}

export interface ContentQuality {
  wordCount: number;
  paragraphCount: number;
  textToHtmlRatio: number; // percentage
  isThinContent: boolean; // < 300 words
  hasKeywordInTitle: boolean;
  hasKeywordInH1: boolean;
  keywordDensity: number; // percentage
  detectedKeyword: string;
}

export interface HeadingAnalysis {
  h1Count: number;
  h2Count: number;
  h3Count: number;
  h4Count: number;
  h5Count: number;
  h6Count: number;
  h1Texts: string[];
  hasMultipleH1: boolean;
  hasEmptyHeadings: boolean;
  hasHierarchyGaps: boolean; // e.g. H1 → H3 with no H2
}

export interface ImageSeoData {
  imageCount: number;
  missingAlt: number;
  emptyAlt: number;
  lazyLoaded: number;
  withoutLazyLoad: number;
  modernFormat: number; // WebP / AVIF
  legacyFormat: number; // JPG / PNG / GIF
  withDimensions: number; // have width + height attributes
  withoutDimensions: number;
  withSrcset: number;
  hasPictureElements: number;
  imageSeoScore: number;
}

export interface BrokenLinksData {
  internalLinks: number;
  externalLinks: number;
  brokenLinks: number;
  broken: BrokenLinkDetail[];
}

export interface BrokenLinkDetail {
  url: string;
  statusCode: number;
  type: "internal" | "external";
}

export interface LinkAnalysis {
  internalLinks: number;
  externalLinks: number;
  nofollowLinks: number;
  linksWithoutText: number; // empty anchor text
  brokenData: BrokenLinksData;
}

export interface TechnicalSeoData {
  robotsTxt: boolean;
  robotsTxtContent: string;
  sitemap: boolean;
  ssl: boolean;
  viewport: boolean;
  canonical: boolean;
  canonicalUrl: string;
  canonicalMatchesPage: boolean;
  robotsMeta: boolean;
  robotsMetaContent: string;
  isNoindex: boolean;
  favicon: boolean;
  language: string;
  charset: boolean;
  openGraph: number;
  ogTags: Record<string, string>;
  twitter: number;
  twitterTags: Record<string, string>;
  hasMixedContent: boolean;
  inlineStyleCount: number;
  iframeCount: number;
  deprecatedTags: string[];
  securityHeaders: SecurityHeaders;
  schema: SchemaMarkup;
}

export interface PageSpeedMetrics {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  fcp: string;
  lcp: string;
  cls: string;
  tbt: string;
  speedIndex: string;
  tti: string;
}

export interface PageSpeedResult {
  mobile: PageSpeedMetrics;
  desktop: PageSpeedMetrics;
}

// =====================================================
// Score Breakdown by Category
// =====================================================

export interface ScoreBreakdown {
  onPage: number;       // out of 30
  technical: number;    // out of 25
  performance: number;  // out of 20
  imageSeo: number;     // out of 10
  links: number;        // out of 10
  social: number;       // out of 5
}

// =====================================================
// Main SEO Data Interface
// =====================================================

export interface SeoData {
  // URL analyzed
  url: string;

  // Overall Score
  score: number;
  grade: string;
  health: string;
  scoreBreakdown: ScoreBreakdown;

  // Dashboard Cards
  performance: number;
  accessibility: number;
  bestPractices: number;

  // SEO Metrics
  keywords: number;
  backlinks: number;
  issues: number;

  // Basic SEO
  title: string;
  titleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  hasDuplicateMetaDesc: boolean;

  // Headings
  headings: HeadingAnalysis;

  // Legacy heading counts (backward compat)
  h1Count: number;
  h2Count: number;
  h3Count: number;

  // Image SEO
  imageCount: number;
  missingAlt?: number;
  oversizedImages?: number;
  imageSeo: ImageSeoData;

  // Links
  internalLinks: number;
  externalLinks: number;
  linkAnalysis: LinkAnalysis;

  // Technical SEO (legacy fields for backward compat)
  canonical: string;
  robots: string;
  viewport: string;
  language: string;
  favicon: string;
  ogTitle: string;
  twitterCard: string;

  robotsTxt?: boolean;
  sitemap?: boolean;
  ssl?: boolean;
  responseTime?: number;
  pageSize?: number;
  wordCount?: number;

  // Content Quality
  contentQuality: ContentQuality;

  // Technical SEO Engine (full)
  technical: TechnicalSeoData;

  // Google PageSpeed
  pageSpeed: PageSpeedResult;

  // Broken Links
  brokenLinks?: BrokenLinksData;

  // AI Suggestions
  suggestions: string[];
}