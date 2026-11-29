import { ProjectItem, VideoShowcase, Milestone, RigTool } from '../types';

export interface TelemetryMetricItem {
  id: string;
  label: string;
  value: string;
  subtext: string;
  color: string;
}

export interface CoreDisciplineCard {
  id: string;
  pillar: 'code' | 'creative' | 'games' | 'content';
  eyebrow: string;
  title: string;
  description: string;
  footerStack: string;
  icon: string;
  accentColor: string;
  actionType: 'case-study' | 'page-creative' | 'page-work' | 'page-contact';
  actionProjectId?: string;
}

export interface TechStackItem {
  name: string;
  cat: string;
  icon: string;
  meta: string;
}

export interface OpenSourceRepoCard {
  id: string;
  category: string;
  badge: string;
  title: string;
  description: string;
  cloneCommand: string;
  accentColor: string;
}

export interface TrendingRepoItem {
  id: string;
  keyword: 'fivem' | 'typescript';
  fullName: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  updatedLabel: string;
}

export interface PricingTierItem {
  id: string;
  tierLabel: string;
  slaBadge: string;
  title: string;
  description: string;
  price: string;
  cadence: string;
  featured: boolean;
  featuredBanner: string;
  features: string[];
  ctaText: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface YouTubeUploadItem {
  id: string;
  title: string;
  duration: string;
  meta: string;
  imageUrl: string;
  url: string;
}

export interface EditorialCardItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  leftSpec: string;
  rightSpec: string;
  accentColor: string;
  triggerLabel: string;
}

export interface AboutMindsetCard {
  id: string;
  icon: string;
  title: string;
  description: string;
  tags: string[];
}

export interface FeaturedRepoItem {
  name: string;
  title: string;
  desc: string;
}

export interface InquiryReplyRecord {
  id: string;
  subject: string;
  body: string;
  sentAt: number;
  sentBy: string;
  deliveryMode: 'smtp' | 'resend' | 'recorded';
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  scope: string;
  timeline: string;
  message: string;
  createdAt: number;
  status: 'new' | 'reviewed' | 'replied';
  source: 'contact-page' | 'contact-modal';
  notes?: string;
  replies?: InquiryReplyRecord[];
}

export interface SiteContent {
  global: {
    brandName: string;
    brandSubtitle: string;
    accentPrimary: string;
    accentSecondary: string;
    accentSuccess: string;
    nav: {
      home: string;
      work: string;
      creative: string;
      about: string;
      speedtest: string;
      swarmLabel: string;
      ctaLabel: string;
    };
    footer: {
      watermarkText: string;
      nodeTitle: string;
      nodeDescription: string;
      nodeStatus: string;
      reposHeading: string;
      repoLinks: NavLinkItem[];
      deploymentsHeading: string;
      deploymentLinks: NavLinkItem[];
      legalHeading: string;
      speedtestLinkText: string;
      securityBadgeText: string;
      bottomIdentity: string;
      bottomTag: string;
      bottomRole: string;
      editionText: string;
      copyrightText: string;
      githubHandle: string;
      githubUrl: string;
      youtubeHandle: string;
      youtubeUrl: string;
      discordHandle: string;
      discordUrl: string;
    };
  };
  home: {
    hero: {
      eyebrow: string;
      statusText: string;
      statusYear: string;
      firstName: string;
      lastName: string;
      roles: string[];
      bio: string;
      personaSwitchHeading: string;
      personaSwitchRight: string;
      systemsTabLabel: string;
      systemsReadout: string;
      systemsStack: string;
      creativeTabLabel: string;
      creativeReadout: string;
      creativeStack: string;
      ctaWorkText: string;
      ctaTerminalText: string;
      ctaSpeedtestText: string;
      ctaReplayText: string;
      ctaTalkText: string;
      githubLabel: string;
      githubUrl: string;
      youtubeLabel: string;
      youtubeUrl: string;
      locationBadge: string;
      portraitImageUrl: string;
      portraitImageAlt: string;
      portraitTopLabel: string;
      portraitBottomLeft: string;
      portraitBottomRight: string;
    };
    telemetry: {
      metrics: TelemetryMetricItem[];
      ctaButtonText: string;
    };
    manifesto: {
      eyebrow: string;
      centerLabel: string;
      rightLabel: string;
      quoteLine1: string;
      quoteLine2: string;
      paragraph1: string;
      paragraph2: string;
    };
    disciplines: {
      eyebrow: string;
      heading: string;
      cards: CoreDisciplineCard[];
    };
    engineeredWork: {
      eyebrow: string;
      heading: string;
      statusText: string;
      viewAllText: string;
      featuredProjectIds: [string, string, string];
    };
    stack: {
      eyebrow: string;
      heading: string;
      hintText: string;
      loadedText: string;
      items: TechStackItem[];
    };
    terminal: {
      eyebrow: string;
      heading: string;
      shellTitle: string;
      nodeVersion: string;
      defaultMem: string;
      defaultPing: string;
      statusText: string;
      bootLogs: string[];
    };
    broadcast: {
      eyebrow: string;
      heading: string;
      reelBtnText: string;
      youtubeBtnText: string;
      youtubeUrl: string;
    };
    openSource: {
      eyebrow: string;
      heading: string;
      githubBtnText: string;
      githubUrl: string;
      githubUsername: string;
      trendingHeading: string;
      trendingSubheading: string;
      repos: OpenSourceRepoCard[];
      trendingRepos: TrendingRepoItem[];
    };
    pricing: {
      eyebrow: string;
      heading: string;
      introCopy: string;
      availabilityText: string;
      tiers: PricingTierItem[];
    };
    handshake: {
      statusPill: string;
      heading: string;
      copy: string;
      consultBtnText: string;
      speedtestBtnText: string;
      email: string;
      githubText: string;
      githubUrl: string;
      youtubeText: string;
      youtubeUrl: string;
    };
  };
  projects: ProjectItem[];
  videos: VideoShowcase[];
  milestones: Milestone[];
  rigTools: RigTool[];
  workPage: {
    eyebrowIndex: string;
    eyebrowSub: string;
    eyebrowStatus: string;
    title: string;
    titleYear: string;
    description: string;
    metric1Label: string;
    metric1Value: string;
    metric2Label: string;
    metric2Value: string;
    metric3Label: string;
    metric3Value: string;
    reposEyebrow: string;
    reposHeading: string;
    reposDescription: string;
    featuredRepos: FeaturedRepoItem[];
    ctaBadge: string;
    ctaHeading: string;
    ctaDescription: string;
    ctaButtonText: string;
  };
  creativePage: {
    eyebrowIndex: string;
    eyebrowSub: string;
    title: string;
    description: string;
    showreelHeader: string;
    showreelWatermark: string;
    showreelImageUrl: string;
    showreelTotalSec: number;
    showcasesEyebrow: string;
    showcasesHeading: string;
    nleEyebrow: string;
    nleHeading: string;
    nleProjectTitle: string;
    nleFooterSummary: string;
    youtubeTitle: string;
    youtubeHandle: string;
    youtubeTags: string;
    youtubeStatus: string;
    youtubeSubscribeText: string;
    youtubeUrl: string;
    youtubeUploads: YouTubeUploadItem[];
    editorialEyebrow: string;
    editorialHeading: string;
    editorialCards: EditorialCardItem[];
    ctaBadge: string;
    ctaHeading: string;
    ctaDescription: string;
    ctaButtonText: string;
  };
  aboutPage: {
    eyebrow: string;
    coords: string;
    statusText: string;
    titlePrefix: string;
    devRoleWord: string;
    editRoleWord: string;
    bio: string;
    portraitImageUrl: string;
    portraitBadge: string;
    portraitId: string;
    manifestoLabel: string;
    manifestoQuote: string;
    totalCommits: string;
    framesRendered: string;
    latencyTarget: string;
    disciplinesEyebrow: string;
    disciplinesHeading: string;
    devCards: AboutMindsetCard[];
    editCards: AboutMindsetCard[];
    journeyEyebrow: string;
    journeyHeading: string;
    philosophyEyebrow: string;
    philosophyQuote: string;
    philosophyDescription: string;
    philosophyPillars: string[];
    rigEyebrow: string;
    rigHeading: string;
    rigDescription: string;
    terminalPromptHost: string;
    terminalLinesSynced: string;
    terminalEnterprises: string;
    terminalRouteLabel: string;
    connectEyebrow: string;
    connectHeading: string;
    connectDescription: string;
    githubHandle: string;
    youtubeHandle: string;
    discordHandle: string;
    discordGuildId: string;
    discordInviteCode: string;
    linkedinUrl: string;
    connectButtonText: string;
  };
  speedTestPage: {
    eyebrowLeft: string;
    eyebrowRight: string;
    titleMain: string;
    titleHighlight: string;
    subtitle: string;
    defaultNetworkType: string;
    goButtonText: string;
    againButtonText: string;
  };
  contactPage: {
    backLabel: string;
    breadcrumbLabel: string;
    heading: string;
    description: string;
    slaBadge: string;
    slotsBadge: string;
    channelsEyebrow: string;
    channelsHeading: string;
    email: string;
    githubDisplay: string;
    githubUrl: string;
    discordDisplay: string;
    discordUrl: string;
    youtubeDisplay: string;
    youtubeUrl: string;
    timezone: string;
    location: string;
    systemsShipped: string;
    verificationText: string;
    formEyebrow: string;
    formHeading: string;
    formRoutingText: string;
    submitButtonText: string;
    successTitle: string;
    successMessage: string;
  };
}

export type AdminTabId =
  | 'global'
  | 'home'
  | 'projects'
  | 'creative'
  | 'about'
  | 'speedtest'
  | 'contact'
  | 'inquiries'
  | 'activity';
