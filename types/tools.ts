// =====================================================
// SEO Tools — Type Definitions
// =====================================================

// ─── Tool #1: SEO Checker ────────────────────────────

export interface SeoCheckerResult {
  url: string;
  score: number;
  grade: string;
  checks: SeoCheck[];
  summary: {
    passed: number;
    warnings: number;
    failed: number;
  };
  meta: {
    title: string;
    titleLength: number;
    description: string;
    descriptionLength: number;
    canonical: string;
    robots: string;
    viewport: string;
    language: string;
    charset: boolean;
    favicon: boolean;
  };
  headings: {
    h1Count: number;
    h2Count: number;
    h3Count: number;
    h1Texts: string[];
    hasMultipleH1: boolean;
    hasHierarchyGaps: boolean;
  };
  social: {
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    twitterCard: string;
    ogTagCount: number;
    twitterTagCount: number;
  };
  schema: {
    hasJsonLd: boolean;
    types: string[];
    count: number;
  };
  content: {
    wordCount: number;
    textToHtmlRatio: number;
    isThinContent: boolean;
  };
}

export interface SeoCheck {
  id: string;
  category: "meta" | "headings" | "technical" | "social" | "content" | "schema";
  label: string;
  status: "pass" | "warning" | "fail";
  value: string;
  recommendation?: string;
}

// ─── Tool #2: Ranking Checker ────────────────────────

export interface RankingCheckerResult {
  url: string;
  keyword: string;
  estimatedPosition: number | null;
  analysis: {
    contentRelevance: number;
    keywordOptimization: number;
    technicalReadiness: number;
    overallScore: number;
  };
  competitors: RankingCompetitor[];
  suggestions: string[];
}

export interface RankingCompetitor {
  position: number;
  title: string;
  url: string;
  description: string;
}

// ─── Tool #3: Backlink Checker ───────────────────────

export interface BacklinkCheckerResult {
  url: string;
  summary: {
    totalBacklinks: number;
    referringDomains: number;
    dofollow: number;
    nofollow: number;
    authorityScore: number;
  };
  backlinks: BacklinkEntry[];
  anchorTexts: AnchorTextEntry[];
  topReferringDomains: ReferringDomain[];
}

export interface BacklinkEntry {
  sourceUrl: string;
  sourceDomain: string;
  anchorText: string;
  type: "dofollow" | "nofollow";
  authority: number;
  firstSeen: string;
}

export interface AnchorTextEntry {
  text: string;
  count: number;
  percentage: number;
}

export interface ReferringDomain {
  domain: string;
  backlinks: number;
  authority: number;
}

// ─── Tool #4: Keyword Research ───────────────────────

export interface KeywordResearchResult {
  seedKeyword: string;
  keywords: KeywordEntry[];
  relatedTopics: string[];
}

export interface KeywordEntry {
  keyword: string;
  volume: number;
  difficulty: number;
  cpc: number;
  intent: "informational" | "navigational" | "commercial" | "transactional";
  trend: "up" | "stable" | "down";
}

// ─── Tool #5: Snippet Generator ─────────────────────

export interface SnippetGeneratorResult {
  url?: string;
  currentTitle: string;
  currentDescription: string;
  snippets: SnippetVariation[];
}

export interface SnippetVariation {
  id: string;
  title: string;
  description: string;
  titleLength: number;
  descriptionLength: number;
  titleScore: number;
  descriptionScore: number;
  label: string; // e.g. "CTR-Optimized", "Keyword-Focused", "Emotional"
}

// ─── Tool #6: TF*IDF ────────────────────────────────

export interface TfidfResult {
  url: string;
  keyword: string;
  overallScore: number;
  contentWordCount: number;
  terms: TfidfTerm[];
  suggestions: string[];
}

export interface TfidfTerm {
  term: string;
  yourTf: number;
  recommendedTf: number;
  gap: number;        // positive = underused, negative = overused
  status: "optimal" | "underused" | "overused" | "missing";
  importance: number;  // 0-100
}

// ─── Tool #7: Redirect Checker ──────────────────────

export interface RedirectCheckerResult {
  inputUrl: string;
  finalUrl: string;
  totalHops: number;
  totalTimeMs: number;
  isRedirected: boolean;
  chain: RedirectHop[];
  issues: string[];
}

export interface RedirectHop {
  step: number;
  url: string;
  statusCode: number;
  statusText: string;
  type: "301" | "302" | "303" | "307" | "308" | "meta" | "final";
  timeMs: number;
  headers?: Record<string, string>;
}

// ─── Tool #8: SEO Compare ───────────────────────────

export interface SeoCompareResult {
  url1: SeoCompareEntry;
  url2: SeoCompareEntry;
  winner: string; // url1 or url2
  categories: CompareCategory[];
}

export interface SeoCompareEntry {
  url: string;
  title: string;
  titleLength: number;
  description: string;
  descriptionLength: number;
  h1Count: number;
  h2Count: number;
  wordCount: number;
  textToHtmlRatio: number;
  hasCanonical: boolean;
  hasRobotsTxt: boolean;
  hasSitemap: boolean;
  hasSsl: boolean;
  hasViewport: boolean;
  ogTagCount: number;
  schemaCount: number;
  internalLinks: number;
  externalLinks: number;
  imageCount: number;
  missingAltImages: number;
  score: number;
}

export interface CompareCategory {
  name: string;
  metrics: CompareMetric[];
}

export interface CompareMetric {
  label: string;
  value1: string | number;
  value2: string | number;
  winner: 1 | 2 | 0; // 0 = tie
}

// ─── Tool #9: Keyword Checker ───────────────────────

export interface KeywordCheckerResult {
  url: string;
  keyword: string;
  density: number;
  totalOccurrences: number;
  wordCount: number;
  prominenceScore: number;
  placements: KeywordPlacement[];
  occurrences: KeywordOccurrence[];
  densityRating: "optimal" | "low" | "high" | "stuffing";
  suggestions: string[];
}

export interface KeywordPlacement {
  zone: "title" | "h1" | "h2" | "h3" | "meta-description" | "url" | "body" | "alt-tags" | "first-paragraph";
  found: boolean;
  count: number;
  label: string;
}

export interface KeywordOccurrence {
  context: string;   // Surrounding text snippet
  zone: string;
  position: number;  // Character position in body
}
