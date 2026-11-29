export type NavPage = 'home' | 'work' | 'creative' | 'about' | 'speedtest' | 'contact' | 'admin';

export type SpeedTestPhase = 'idle' | 'server-select' | 'ping' | 'download' | 'upload' | 'complete';

export interface SpeedTestResult {
  id: string;
  timestamp: number;
  downloadMbps: number;
  peakDownloadMbps: number;
  uploadMbps: number;
  peakUploadMbps: number;
  pingMs: number;
  minPingMs?: number;
  maxPingMs?: number;
  downloadPingMs: number;
  uploadPingMs: number;
  jitterMs: number;
  packetLoss: number;
  serverName: string;
  serverLocation: string;
  ispName: string;
  clientIp: string;
  networkType: string;
}

export interface SpeedTestServer {
  id: string;
  name: string;
  sponsor: string;
  location: string;
  country: string;
  flag: string;
  pingUrl: string;
  downloadUrl: string;
  uploadUrl: string;
  distanceKm: number;
}

export interface ProjectTimelineMilestone {
  date: string;
  title: string;
  desc: string;
  version?: string;
  tag?: string;
}

export interface ProjectItem {
  id: string;
  num: string;
  title: string;
  category: 'game' | 'web' | 'backend';
  categoryLabel: string;
  techTags: string[];
  badge: string;
  badgeType?: 'tertiary' | 'primary' | 'secondary';
  shortDesc: string;
  fullDesc: string;
  imageUrl: string;
  imageAlt: string;
  stats: {
    label1: string;
    val1: string;
    label2: string;
    val2: string;
    label3: string;
    val3: string;
  };
  metrics: {
    left: string;
    right: string;
  };
  codeTitle: string;
  codeLang: string;
  codeSnippet: string;
  nodes?: string[];
  repo?: string;
  liveUrl?: string;
  version?: string;
  status?: 'operational' | 'nominal' | 'active' | 'synced';
  lastPingMs?: number;
  stars?: number;
  forks?: number;
  lastCommit?: string;
  // Extended Project Stats & Timelines
  year?: string;
  quarter?: string;
  startDate?: string;
  completedDate?: string;
  locMetric?: string;
  commitsCount?: number;
  starsCount?: number;
  activeUsers?: string;
  completionPct?: number;
  stabilityPct?: number;
  coveragePct?: number;
  timeline?: ProjectTimelineMilestone[];
}

export interface VideoShowcase {
  id: string;
  title: string;
  category: 'fivem' | 'valorant' | 'dev' | 'mograph';
  categoryLabel: string;
  tag1: string;
  tag2: string;
  duration: string;
  imageUrl: string;
  imageAlt: string;
  software: string;
  description: string;
  impressions: string;
  specs: {
    res: string;
    fps: string;
    render: string;
    color: string;
    workflow: string;
    stack: string[];
  };
}

export interface Milestone {
  id: string;
  era: string;
  title: string;
  badge: string;
  shortDesc: string;
  status: string;
  breakthrough: string;
  techTags: string[];
  lesson: string;
}

export interface RigTool {
  name: string;
  tier: string;
  desc: string;
  spec: string;
  status: string;
  icon: string;
  category: 'dev' | 'creative' | 'hardware';
}

export interface TelemetryNode {
  id: string;
  name: string;
  category: 'game' | 'web' | 'backend';
  status: 'operational' | 'nominal' | 'active';
  latency: number;
  uptime: string;
  region: string;
  url?: string;
}

export interface CookiePreferences {
  essential: boolean;
  performance: boolean;
  analytics: boolean;
}

export interface ProjectTimelineEvent {
  id: string;
  projectId: string;
  projectTitle: string;
  category: 'game' | 'web' | 'backend';
  categoryLabel: string;
  date: string;
  year: number;
  quarter: string;
  version: string;
  milestoneTitle: string;
  summary: string;
  metricsAchieved: string;
  impactTag: string;
  status: 'production' | 'active' | 'evolving';
  linkUrl?: string;
  repoUrl?: string;
}

export type PhaseStatus = 'completed' | 'in_progress' | 'scheduled' | 'review';

export interface ProjectPhaseMilestoneItem {
  id: string;
  title: string;
  date: string;
  quarter?: string;
  description: string;
  metrics: string;
  deliverable: string;
  status: 'verified' | 'deployed' | 'in_review' | 'active';
  commitSha?: string;
  codeSnippet?: string;
}

export interface ProjectDevelopmentPhase {
  id: string;
  phaseNumber: number;
  phaseCode: string;
  name: string;
  tagline: string;
  timeframe: string;
  status: PhaseStatus;
  progressPct: number;
  objectives: string[];
  deliverables: string[];
  benchmarks: {
    label: string;
    value: string;
    delta?: string;
  }[];
  milestones: ProjectPhaseMilestoneItem[];
}

export interface ProjectPhasesDossier {
  projectId: string;
  projectTitle: string;
  category: 'game' | 'web' | 'backend';
  categoryLabel: string;
  currentVersion: string;
  lifecycleStatus: 'production' | 'active_development' | 'maintained';
  overallProgressPct: number;
  startDate: string;
  latestReleaseDate: string;
  gitBranch: string;
  activeContributors: number;
  architectureType: string;
  phases: ProjectDevelopmentPhase[];
}

