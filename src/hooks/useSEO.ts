import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'profile';
  twitterCard?: 'summary' | 'summary_large_image';
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  canonical?: string;
  noindex?: boolean;
  nofollow?: boolean;
  structuredData?: object;
}

const DEFAULT_OG_IMAGE = 'https://princeportfolio-blush.vercel.app/og-image.png';
const DEFAULT_TWITTER_HANDLE = '@KINGPLAYZ008';
const BASE_URL = 'https://princeportfolio-blush.vercel.app';

function setMetaTag(name: string, content: string, property = false): void {
  if (typeof document === 'undefined') return;
  const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  let tag = document.querySelector(selector) as HTMLMetaElement;
  if (!tag) {
    tag = document.createElement('meta');
    if (property) {
      tag.setAttribute('property', name);
    } else {
      tag.setAttribute('name', name);
    }
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setLinkTag(rel: string, href: string, otherAttrs?: Record<string, string>): void {
  if (typeof document === 'undefined') return;
  let tag = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
  if (otherAttrs) {
    Object.entries(otherAttrs).forEach(([key, value]) => tag.setAttribute(key, value));
  }
}

function setStructuredData(data: object): void {
  if (typeof document === 'undefined') return;
  const id = 'dynamic-structured-data';
  let script = document.getElementById(id) as HTMLScriptElement;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data, null, 2);
}

function removeStructuredData(): void {
  if (typeof document === 'undefined') return;
  const script = document.getElementById('dynamic-structured-data');
  if (script) script.remove();
}

export function useSEO(seo: SEOProps): void {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const fullTitle = seo.title
      ? `${seo.title} | Prince Bhakta (KingPlayz)`
      : 'Prince Bhakta (KingPlayz) — Systems Engineer & Creative Technologist';

    // Title
    document.title = fullTitle;

    // Basic Meta
    setMetaTag('description', seo.description || 'Portfolio and production systems archive of Prince Bhakta (KingPlayz). Low-latency multiplayer engines (FiveM 128-tick), real-time audio bot orchestration, full-stack web applications, and cinematic visual direction.');
    if (seo.keywords) setMetaTag('keywords', seo.keywords);

    // Canonical
    const canonicalUrl = seo.canonical || BASE_URL;
    setLinkTag('canonical', canonicalUrl);

    // Robots
    if (seo.noindex || seo.nofollow) {
      const robotsContent = [
        seo.noindex ? 'noindex' : 'index',
        seo.nofollow ? 'nofollow' : 'follow',
      ].join(', ');
      setMetaTag('robots', robotsContent);
    } else {
      setMetaTag('robots', 'index, follow');
    }

    // OpenGraph
    setMetaTag('og:site_name', 'Prince Bhakta Portfolio Archive', true);
    setMetaTag('og:type', seo.ogType || 'website', true);
    setMetaTag('og:url', canonicalUrl, true);
    setMetaTag('og:title', seo.ogTitle || fullTitle, true);
    setMetaTag('og:description', seo.ogDescription || seo.description || 'Production systems archive: FiveM 128-tick multiplayer architectures, high-concurrency audio bots, full-stack web portals, and cinematic creative direction.', true);
    setMetaTag('og:image', seo.ogImage || DEFAULT_OG_IMAGE, true);
    setMetaTag('og:image:width', '1200', true);
    setMetaTag('og:image:height', '630', true);
    setMetaTag('og:image:type', 'image/png', true);
    setMetaTag('og:locale', 'en_US', true);

    // Twitter
    setMetaTag('twitter:card', seo.twitterCard || 'summary_large_image');
    setMetaTag('twitter:site', DEFAULT_TWITTER_HANDLE);
    setMetaTag('twitter:creator', DEFAULT_TWITTER_HANDLE);
    setMetaTag('twitter:title', seo.twitterTitle || seo.ogTitle || fullTitle);
    setMetaTag('twitter:description', seo.twitterDescription || seo.ogDescription || seo.description || 'Explore real-time multiplayer systems, audio bots, web portals, and video engineering by Prince Bhakta.');
    setMetaTag('twitter:image', seo.twitterImage || seo.ogImage || DEFAULT_OG_IMAGE);
    setMetaTag('twitter:image:alt', seo.title || 'Prince Bhakta Portfolio');

    // Structured Data
    if (seo.structuredData) {
      setStructuredData(seo.structuredData);
    } else {
      removeStructuredData();
    }

    // Cleanup function
    return () => {
      // Note: We don't remove meta tags on cleanup as they might be needed by next page
      // The next useSEO call will overwrite them
    };
  }, [
    seo.title,
    seo.description,
    seo.keywords,
    seo.ogTitle,
    seo.ogDescription,
    seo.ogImage,
    seo.ogType,
    seo.twitterCard,
    seo.twitterTitle,
    seo.twitterDescription,
    seo.twitterImage,
    seo.canonical,
    seo.noindex,
    seo.nofollow,
    seo.structuredData,
  ]);
}

// Predefined SEO configs for each page
export const pageSEO = {
  home: {
    title: 'Home',
    description: 'Portfolio and production systems archive of Prince Bhakta (KingPlayz). Low-latency multiplayer engines (FiveM 128-tick), real-time audio bot orchestration, full-stack web applications, and cinematic visual direction.',
    keywords: 'Prince Bhakta, KingPlayz, Systems Engineer, FiveM Developer, Lua, TypeScript, React, Next.js, Discord Bots, Lavalink, WebGL, Creative Editor',
    canonical: `${BASE_URL}/`,
    ogType: 'website' as const,
  },
  work: {
    title: 'Selected Work',
    description: 'Explore 19 production systems across Game Systems, Web & UI, and Backend & Bots. Featuring FiveM 128-tick multiplayer engines, Lavalink audio clusters, Discord bot frameworks, and full-stack web portals.',
    keywords: 'FiveM 128-tick, Lavalink Cluster, Discord Bot Framework, Game Systems, Web Development, Backend Engineering, Portfolio Projects',
    canonical: `${BASE_URL}/#work`,
    ogType: 'website' as const,
  },
  creative: {
    title: 'Creative Studio',
    description: 'Cinematic video production and motion design showcase. 4K 60FPS renders, ACEScg color pipeline, DaVinci Resolve workflows, and creative direction for technical narratives.',
    keywords: 'Video Production, DaVinci Resolve, 4K 60FPS, ACEScg, Motion Design, Cinematic Color Grading, Creative Portfolio',
    canonical: `${BASE_URL}/#creative`,
    ogType: 'website' as const,
  },
  about: {
    title: 'About & Journey',
    description: 'Learn about Prince Bhakta (KingPlayz) — Systems Engineer & Creative Director. From 2023 roots in FiveM scripting to 2026 production systems architect. Milestones, rig tools, and engineering philosophy.',
    keywords: 'Prince Bhakta Biography, KingPlayz, Systems Engineer Background, FiveM Developer Journey, Creative Director, Engineering Philosophy',
    canonical: `${BASE_URL}/#about`,
    ogType: 'profile' as const,
  },
  speedtest: {
    title: 'Network Speed Test',
    description: 'Test your network performance with multi-threaded download/upload, jitter measurement, bufferbloat detection, and global server selection. Powered by custom 4-thread parallel engine.',
    keywords: 'Network Speed Test, Bandwidth Test, Latency Test, Jitter Measurement, Bufferbloat, Mumbai Server, Cloudflare Anycast',
    canonical: `${BASE_URL}/#speedtest`,
    ogType: 'website' as const,
    noindex: true,
  },
  contact: {
    title: 'Contact & Collaboration',
    description: 'Get in touch with Prince Bhakta for engineering collaborations, creative projects, or technical consultations. Direct handshake — no bots, no forms, just honest conversation.',
    keywords: 'Contact Prince Bhakta, Engineering Collaboration, Creative Consulting, Freelance Developer, Systems Engineer Hire',
    canonical: `${BASE_URL}/#contact`,
    ogType: 'website' as const,
  },
  admin: {
    title: 'Admin Panel',
    description: 'Administrative dashboard for portfolio management. Access restricted to authorized Discord accounts.',
    canonical: `${BASE_URL}/admin`,
    noindex: true,
    nofollow: true,
    ogType: 'website' as const,
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'Privacy policy for Prince Bhakta Portfolio. How we collect, use, and protect your personal information.',
    canonical: `${BASE_URL}/privacy`,
    noindex: true,
    ogType: 'website' as const,
  },
  terms: {
    title: 'Terms of Service',
    description: 'Terms and conditions for using Prince Bhakta Portfolio website.',
    canonical: `${BASE_URL}/terms`,
    noindex: true,
    ogType: 'website' as const,
  },
} as const;

export type PageSEOKey = keyof typeof pageSEO;