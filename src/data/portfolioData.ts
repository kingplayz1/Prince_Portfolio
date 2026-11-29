import { ProjectItem, VideoShowcase, Milestone, RigTool } from '../types';

import realFivemRacing from '../assets/images/real_fivem_racing_1792919119886.jpg';
import realTacticalArena from '../assets/images/real_tactical_arena_1792919135011.jpg';
import realLuxuryWatch from '../assets/images/real_luxury_watch_1792919150815.jpg';
import realServerRack from '../assets/images/real_server_rack_1792919168891.jpg';
import realDevopsMonitor from '../assets/images/real_devops_monitor_1792919186367.jpg';
import realTerminalSetup from '../assets/images/real_terminal_setup_1792919205371.jpg';
import realDriftCinematic from '../assets/images/real_drift_cinematic_1792919230033.jpg';
import realEsportsFps from '../assets/images/real_esports_fps_1792919263279.jpg';
import realEditingSuite from '../assets/images/real_editing_suite_1792919288642.jpg';
import realMotionStudio from '../assets/images/real_motion_studio_1792919314618.jpg';
import realCinematicShowreel from '../assets/images/real_cinematic_showreel_1792919331130.jpg';

export const PROJECTS_DATA: ProjectItem[] = [
  // ==========================================
  // GAME SYSTEMS (6 Projects)
  // ==========================================
  {
    id: 'kingpanel',
    num: '01',
    title: 'KingPanel Control Plane',
    category: 'game',
    categoryLabel: 'FIVEM INFRASTRUCTURE',
    techTags: ['Lua 5.4', 'TypeScript', 'Node.js', 'PostgreSQL', 'Socket.IO'],
    badge: 'CONTROL PLANE',
    badgeType: 'tertiary',
    shortDesc: 'Comprehensive FiveM server management control plane and telemetry dashboard featuring real-time resource lifecycle orchestration, player session diagnostics, and live console streaming.',
    fullDesc: 'FiveM server management requires robust IPC communication between native C++ server cores and external control panels. KingPanel bridges live server events over authenticated WebSocket streams, enabling instant restarts, inventory rollbacks, and permission audits with zero in-game hitching.',
    imageUrl: realTerminalSetup,
    imageAlt: 'High performance developer workstation displaying KingPanel server administration terminal and real-time process monitoring logs',
    stats: {
      label1: 'COMMAND LATENCY',
      val1: '< 3.4ms',
      label2: 'RESOURCE AUDIT',
      val2: '100% REALTIME',
      label3: 'CONCURRENCY',
      val3: '300+ PLAYERS',
    },
    metrics: {
      left: 'COMMAND LATENCY: < 3.4ms',
      right: 'CONCURRENCY: 300+ SESSIONS',
    },
    codeTitle: 'SECURE IPC COMMAND DISPATCHER',
    codeLang: 'TYPESCRIPT & LUA',
    codeSnippet: `// KingPanel Server IPC Bridge
export async function dispatchServerCommand(commandPayload) {
  const token = await verifyAdminSession(commandPayload.sessionToken);
  if (!token.hasPermission('SERVER_MANAGE')) {
    throw new SecurityException('UNAUTHORIZED_CORE_ACTION');
  }
  return socketBridge.emit('fivem:rcon:exec', {
    cmd: commandPayload.cmd,
    timestamp: Date.now()
  });
}`,
    nodes: ['Control Web UI', 'IPC Gateway Hub', 'RCON Bridge', 'PostgreSQL Store'],
    repo: 'https://github.com/kingplayz1/KingPanel',
    version: 'v2.1.0-release',
    status: 'operational',
    lastPingMs: 7
  },
  {
    id: 'fivem-hud',
    num: '02',
    title: 'FiveM Realtime HUD System',
    category: 'game',
    categoryLabel: 'NUI & GRAPHICS',
    techTags: ['Vue 3', 'Tailwind CSS', 'Lua NUI Bridge', 'HTML5 Canvas', 'SVG Gauges'],
    badge: '128 FPS SYNC',
    badgeType: 'tertiary',
    shortDesc: 'Ultra-lightweight vector HUD with dynamic automotive tachometer, microsecond health/armor sync, spatial directional compass, and zero-overhead GPU draw calls.',
    fullDesc: 'Traditional FiveM NUI HUDs suffer from memory leaks and frame drops caused by excessive postMessage event thrashing. This HUD implements a microsecond debounce buffer and decoupled animation loop that renders silky 128 FPS dials while consuming less than 0.02ms resmon CPU time.',
    imageUrl: realFivemRacing,
    imageAlt: 'Photorealistic FiveM cockpit view with glowing neon digital tachometer, speedometer gauges, and dynamic map telemetry',
    stats: {
      label1: 'RESMON COST',
      val1: '0.01ms CPU',
      label2: 'REFRESH RATE',
      val2: '128 FPS LOCKED',
      label3: 'PAYLOAD SIZE',
      val3: '420 KB ASSETS',
    },
    metrics: {
      left: 'RESMON: 0.01ms CPU',
      right: 'REFRESH: 128 FPS LOCKED',
    },
    codeTitle: 'THROTTLED NUI TELEMETRY DISPATCH',
    codeLang: 'LUA 5.4',
    codeSnippet: `-- Throttled Tachometer Event Streamer
CreateThread(function()
  while true do
    local ped = PlayerPedId()
    if IsPedInAnyVehicle(ped, false) then
      local veh = GetVehiclePedIsIn(ped, false)
      SendNUIMessage({
        action = "updateSpeedo",
        speed = math.floor(GetEntitySpeed(veh) * 2.236936),
        gear = GetVehicleCurrentGear(veh),
        rpm = GetVehicleCurrentRpm(veh)
      })
      Wait(15) -- 66Hz UI loop
    else
      Wait(500)
    end
  end
end)`,
    nodes: ['Native Game Loop', 'IPC NUI Bridge', 'Vue Reactive Dials', 'Hardware Canvas'],
    repo: 'https://github.com/kingplayz1/Fivem-HUD',
    version: 'v3.0.4',
    status: 'operational',
    lastPingMs: 6
  },
  {
    id: 'enemyx',
    num: '03',
    title: 'EnemyX Tactical Combat AI',
    category: 'game',
    categoryLabel: 'AI & ENTITY BEHAVIOR',
    techTags: ['Lua JIT', 'Pathfinding Mesh', 'State Machines', 'Behavior Trees'],
    badge: 'DYNAMIC FLANK',
    badgeType: 'secondary',
    shortDesc: 'High-difficulty tactical enemy AI combat framework with line-of-sight raycasts, dynamic flank maneuvers, cooperative squad communication, and suppressive fire logic.',
    fullDesc: 'Default game AI relies on simplistic chase routines. EnemyX introduces an asynchronous squad behavior tree where hostile NPCs analyze cover point availability, coordinate crossfire angles, advance under suppressive fire, and retreat when suppressed.',
    imageUrl: realTacticalArena,
    imageAlt: 'Photorealistic tactical CQB arena scenario with laser sights, ballistic dust, and dynamic tactical AI squad maneuvering',
    stats: {
      label1: 'PATH RESOLUTION',
      val1: '< 0.8ms NAV',
      label2: 'SQUAD COHESION',
      val2: '99.2% COOP',
      label3: 'ACTIVE AGENTS',
      val3: '64 HOSTILES',
    },
    metrics: {
      left: 'PATH RESOLUTION: < 0.8ms',
      right: 'SQUAD COHESION: 99.2%',
    },
    codeTitle: 'SQUAD FLANK COORDINATION LOOP',
    codeLang: 'LUA JIT',
    codeSnippet: `-- Dynamic Squad Flank Calculation
function SquadTree:CoordinateManeuver(squadId, targetCoords)
  local members = self:GetSquadMembers(squadId)
  local coverPoints = FindCoverPointsInRadius(targetCoords, 35.0)
  
  for idx, agent in ipairs(members) do
    if idx == 1 then
      agent:TaskSuppressTarget(targetCoords)
    else
      agent:TaskFlankToCover(coverPoints[idx])
    end
  end
end`,
    nodes: ['Navmesh Sampler', 'Behavior Evaluator', 'Cover Node Grid', 'Replication State'],
    repo: 'https://github.com/kingplayz1/EnemyX',
    version: 'v1.4.2',
    status: 'operational',
    lastPingMs: 9
  },
  {
    id: 'herobrine-plugins',
    num: '04',
    title: 'Herobrine Plugins Engine',
    category: 'game',
    categoryLabel: 'MULTIPLAYER LOGIC',
    techTags: ['Java 21', 'PaperMC', 'Spigot API', 'Custom NBT', 'Event Listeners'],
    badge: 'EVENT ENGINE',
    badgeType: 'primary',
    shortDesc: 'Custom multiplayer game server event system with dynamic entity manifestation, atmospheric environmental triggers, sound spatialization, and thread-safe world manipulation.',
    fullDesc: 'Engineered high-concurrency event plugin for multiplayer servers, featuring asynchronous world chunk manipulation, randomized atmospheric lightning choreography, and deterministic spectator interaction loops that maintain steady 20.0 TPS under heavy player load.',
    imageUrl: realEsportsFps,
    imageAlt: 'Atmospheric high-resolution gaming environment showing dynamic lighting, particle effects, and server event overlays',
    stats: {
      label1: 'TICK STABILITY',
      val1: '20.0 TPS LOCKED',
      label2: 'CHUNK MUTATION',
      val2: '0.4ms ASYNC',
      label3: 'ACTIVE THREADS',
      val3: '16 WORKERS',
    },
    metrics: {
      left: 'SERVER TICKS: 20.0 TPS',
      right: 'MUTATION LAG: 0.4ms',
    },
    codeTitle: 'ASYNC WORLD EVENT INJECTOR',
    codeLang: 'JAVA 21',
    codeSnippet: `// Thread-Safe Atmospheric Manifestation
public CompletableFuture<Void> triggerEventChoreography(Location targetLoc) {
    return CompletableFuture.runAsync(() -> {
        World world = targetLoc.getWorld();
        world.strikeLightningEffect(targetLoc);
        SoundManager.playSpatialAtmosphere(targetLoc, Sound.AMBIENT_CAVE, 1.2f);
    }, asyncWorkerPool);
}`,
    nodes: ['PaperMC Event Hook', 'Async Worker Pool', 'Spatial Audio Node', 'Packet Compressor'],
    repo: 'https://github.com/kingplayz1/Herobrine_Plugins',
    version: 'v1.8.0',
    status: 'operational',
    lastPingMs: 11
  },
  {
    id: 'erp-adminmenu',
    num: '05',
    title: 'ERP Admin Menu & Moderation',
    category: 'game',
    categoryLabel: 'ADMINISTRATION SUITE',
    techTags: ['Lua 5.4', 'Vue 3', 'Discord Webhooks', 'MySQL', 'Permission RBAC'],
    badge: 'RBAC AUDIT',
    badgeType: 'tertiary',
    shortDesc: 'Complete server administrative suite with hierarchical RBAC permission enforcement, player teleports, inventory inspection, ban reason logging, and live Discord webhook audit records.',
    fullDesc: 'Server administrators need immediate, non-intrusive tools to resolve griefing and inspect player inventories during live roleplay. ERP Admin Menu delivers instantaneous NUI controls with cryptographic server-side validation preventing privilege escalation.',
    imageUrl: realDevopsMonitor,
    imageAlt: 'Dual-monitor developer workstation displaying real-time server administration dashboard with player tables and security logs',
    stats: {
      label1: 'ACTION AUDIT',
      val1: '100% LOGGED',
      label2: 'NUI RENDER',
      val2: '< 1.1ms UI',
      label3: 'PERMISSION TIERS',
      val3: '8 RBAC LEVELS',
    },
    metrics: {
      left: 'ACTION AUDIT: 100% DISCORD',
      right: 'NUI RENDER: < 1.1ms',
    },
    codeTitle: 'SERVER-SIDE RBAC VALIDATOR',
    codeLang: 'LUA 5.4',
    codeSnippet: `-- Cryptographic Action Authorization
RegisterNetEvent('erp_admin:executeAction', function(targetId, actionType, params)
    local src = source
    if not AdminCore:HasPermission(src, actionType) then
        Security:FlagExploitAttempt(src, "UNAUTHORIZED_ADMIN_EXECUTION")
        return DropPlayer(src, "Security violation: Unauthorized action")
    end
    AdminCore:PerformAction(src, targetId, actionType, params)
end)`,
    nodes: ['Admin NUI Vue', 'RBAC Token Store', 'Audit Webhook Engine', 'MySQL Entity Table'],
    repo: 'https://github.com/kingplayz1/erp_adminmenu',
    version: 'v2.5.1',
    status: 'operational',
    lastPingMs: 8
  },
  {
    id: 'blackwoods',
    num: '06',
    title: 'Blackwoods RP Platform',
    category: 'game',
    categoryLabel: 'COMMUNITY & WEB PORTAL',
    techTags: ['Next.js', 'React', 'Tailwind CSS', 'Vercel Edge', 'FiveM CFX API'],
    badge: 'LIVE PORTAL',
    badgeType: 'primary',
    shortDesc: 'Official community web portal and live whitelist registration hub for the Blackwoods FiveM server, featuring real-time player counts, rules database, and Discord OAuth integration.',
    fullDesc: 'A responsive community portal designed for seamless player onboarding. Features live CFX server status polling, automated whitelist applications, rules navigation, and Discord-based role synchronization.',
    imageUrl: realDriftCinematic,
    imageAlt: 'High-speed sports car drifting around urban corners at twilight with headlights cutting through smoke',
    stats: {
      label1: 'EDGE RESPONSE',
      val1: '< 18ms EDGE',
      label2: 'LIGHTHOUSE',
      val2: '98% PERF',
      label3: 'WHITELIST QUEUE',
      val3: 'AUTOMATED',
    },
    metrics: {
      left: 'DEPLOYMENT: VERCEL EDGE',
      right: 'CFX POLLING: 30s INTERVAL',
    },
    codeTitle: 'CFX SERVER STATUS FETCHER',
    codeLang: 'TYPESCRIPT EDGE',
    codeSnippet: `// Edge-cached FiveM Server Telemetry
export async function fetchServerStatus(endpoint) {
  const res = await fetch(\`https://servers-frontend.fivem.net/api/servers/single/\${endpoint}\`, {
    next: { revalidate: 30 }
  });
  const data = await res.json();
  return {
    online: Boolean(data?.Data?.clients),
    players: data?.Data?.clients || 0,
    maxPlayers: data?.Data?.sv_maxclients || 128
  };
}`,
    nodes: ['Next.js Edge', 'CFX Master API', 'Discord OAuth', 'Tailwind Layout'],
    liveUrl: 'https://blackwoods.vercel.app/',
    version: 'blackwoods.live',
    status: 'operational',
    lastPingMs: 14
  },

  // ==========================================
  // WEB & UI (8 Projects)
  // ==========================================
  {
    id: 'vrindavan-guide',
    num: '07',
    title: 'Vrindavan Mathura Guide',
    category: 'web',
    categoryLabel: 'TOURISM & PILGRIMAGE',
    techTags: ['Next.js', 'React', 'Tailwind CSS', 'SEO Optimization', 'Interactive Maps'],
    badge: 'PRODUCTION WEB',
    badgeType: 'primary',
    shortDesc: 'Comprehensive spiritual tourism and pilgrimage travel guide covering temple schedules, darshan timings, historical heritage trails, and curated local navigation in Mathura and Vrindavan.',
    fullDesc: 'Engineered a lightning-fast, mobile-first guide for millions of annual visitors. Built with structured Schema.org JSON-LD, localized caching, high-contrast readability under bright sunlight, and offline-accessible temple itineraries.',
    imageUrl: realEditingSuite,
    imageAlt: 'High fidelity web platform mockup displaying pilgrimage guides, rich temple architecture photography, and travel route maps',
    stats: {
      label1: 'ORGANIC SEO',
      val1: 'PAGE 1 RANK',
      label2: 'MOBILE SPEED',
      val2: '< 1.4s FCP',
      label3: 'DAILY VISITORS',
      val3: '50K+ PEAK',
    },
    metrics: {
      left: 'LOAD TIME: < 1.4s FCP',
      right: 'SEO SCORE: 100/100',
    },
    codeTitle: 'STRUCTURED PLACE SCHEMA INJECTOR',
    codeLang: 'TYPESCRIPT / REACT',
    codeSnippet: `// Rich Tourism Schema Generation
export function generateTempleSchema(templeData) {
  return {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    "name": templeData.name,
    "description": templeData.history,
    "openingHours": templeData.darshanHours,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Vrindavan",
      "addressRegion": "Uttar Pradesh"
    }
  };
}`,
    nodes: ['Edge CDN', 'Static HTML Cache', 'Mobile Touch Nav', 'Schema Metadata'],
    liveUrl: 'https://www.vrindavanmathuraguide.com/',
    version: 'prod-2026',
    status: 'operational',
    lastPingMs: 18
  },
  {
    id: 'trip-my-vrindavan',
    num: '08',
    title: 'Trip My Vrindavan',
    category: 'web',
    categoryLabel: 'BOOKING & HOSPITALITY',
    techTags: ['React', 'Next.js', 'Tailwind CSS', 'Booking Flow', 'WhatsApp API'],
    badge: 'LIVE BOOKINGS',
    badgeType: 'secondary',
    shortDesc: 'Dedicated spiritual tour booking portal offering curated Vrindavan packages, verified cab transfers, VIP temple darshan coordination, and seamless WhatsApp booking integration.',
    fullDesc: 'Modern tourism booking experience featuring real-time package pricing calculators, custom itinerary builders, verified driver contact routes, and lightning-fast mobile checkouts.',
    imageUrl: realMotionStudio,
    imageAlt: 'Modern web UI showcase showing curated spiritual tour packages, pricing breakdown cards, and customer booking workflow',
    stats: {
      label1: 'BOOKING TIME',
      val1: '< 45s TOTAL',
      label2: 'LIGHTHOUSE',
      val2: '99% PERFORMANCE',
      label3: 'TRANVERSION',
      val3: '14.2% RATE',
    },
    metrics: {
      left: 'LIGHTHOUSE: 99%',
      right: 'CONVERSION: 14.2%',
    },
    codeTitle: 'INSTANT WHATSAPP LEAD INTAKE',
    codeLang: 'TYPESCRIPT',
    codeSnippet: `// Form-to-WhatsApp Booking Link Dispatcher
export function formatBookingPayload(lead) {
  const text = encodeURIComponent(
    \`*NEW BOOKING INQUIRY*\nName: \${lead.name}\nPackage: \${lead.package}\nDate: \${lead.travelDate}\nPassengers: \${lead.pax}\`
  );
  return \`https://wa.me/91XXXXXXXXXX?text=\${text}\`;
}`,
    nodes: ['React Vercel App', 'Dynamic Pricing Calc', 'WhatsApp API Bridge', 'Analytics Edge'],
    liveUrl: 'https://tripmyvrindavan.com/',
    version: 'v2.2-release',
    status: 'operational',
    lastPingMs: 16
  },
  {
    id: 'princeportfolio-v1',
    num: '09',
    title: 'PRINCE // DEV.SYS Archive V1',
    category: 'web',
    categoryLabel: 'SYSTEMS PORTFOLIO',
    techTags: ['Next.js', 'Framer Motion', 'Tailwind CSS', 'Cyberpunk HUD', 'Vercel'],
    badge: 'ARCHIVE V1',
    badgeType: 'tertiary',
    shortDesc: 'The original cyberpunk terminal portfolio for Prince Bhakta, establishing the signature dark monospace design language, low-latency benchmarks, and interactive system dossiers.',
    fullDesc: 'The foundation of the Prince Bhakta identity. Built with custom CRT scanline shaders, interactive terminal emulators, audio click sound design, and an uncompromising systems-engineering motif.',
    imageUrl: realCinematicShowreel,
    imageAlt: 'Dark cyberpunk website interface featuring neon borders, monospaced system telemetry, and high-tech typography',
    stats: {
      label1: 'ARCHIVE STACK',
      val1: 'NEXT.JS 14',
      label2: 'THEME PALETTE',
      val2: 'CYBERPUNK HUD',
      label3: 'GLOBAL REACH',
      val3: 'VERCEL EDGE',
    },
    metrics: {
      left: 'SYSTEM: ARCHIVE V1',
      right: 'UPTIME: 100% CONTINUOUS',
    },
    codeTitle: 'TERMINAL BUFFER STREAMER',
    codeLang: 'REACT / TYPESCRIPT',
    codeSnippet: `// Monospace Log Dispatcher
export function appendDiagnosticStream(logMessage) {
  return setLogs(prev => [
    ...prev.slice(-30),
    \`[\${new Date().toISOString().slice(11,19)}] \${logMessage}\`
  ]);
}`,
    nodes: ['Next.js Framework', 'Framer Motion Core', 'Scanline Shaders', 'Vercel Edge Network'],
    liveUrl: 'https://princeportfolio-blush.vercel.app/',
    version: 'archive.v1.0',
    status: 'operational',
    lastPingMs: 12
  },
  {
    id: 'kingplayz-websites',
    num: '10',
    title: 'KingPlayz Web Studio Directory',
    category: 'web',
    categoryLabel: 'MULTI-PROJECT SHOWCASE',
    techTags: ['React', 'Tailwind CSS', 'Vercel Edge', 'Interactive Cards', 'Lucide'],
    badge: 'STUDIO HUB',
    badgeType: 'primary',
    shortDesc: 'Centralized directory showcasing the complete web development portfolio created by KingPlayz, featuring live previews, categorized technology tags, and direct client access.',
    fullDesc: 'Unified directory curating over a dozen web applications, enterprise dashboards, and landing pages developed for clients globally with instantaneous categorization and responsive previews.',
    imageUrl: realEditingSuite,
    imageAlt: 'Multiple responsive devices showing clean web application layouts, responsive grids, and design portfolios',
    stats: {
      label1: 'PROJECTS INDEXED',
      val1: '14 APPS',
      label2: 'AVG SPEED',
      val2: '0.8s RENDER',
      label3: 'TECH STACK',
      val3: 'REACT/NEXT/TAILWIND',
    },
    metrics: {
      left: 'INDEXED SITES: 14 APPS',
      right: 'EDGE SPEED: 0.8s',
    },
    codeTitle: 'DYNAMIC CATEGORY FILTER HOOK',
    codeLang: 'REACT TYPESCRIPT',
    codeSnippet: `// Instant Category Switcher
export function useProjectFilter(projects, activeCategory) {
  return useMemo(() => {
    if (activeCategory === 'ALL') return projects;
    return projects.filter(p => p.category === activeCategory);
  }, [projects, activeCategory]);
}`,
    nodes: ['React Vercel Node', 'Tailwind Grid Engine', 'Image Optimizer', 'Live Route Bridge'],
    liveUrl: 'https://kingplayz-websites.vercel.app/',
    version: 'directory.prod',
    status: 'operational',
    lastPingMs: 14
  },
  {
    id: 'oneframe',
    num: '11',
    title: 'OneFrame Cyan Motion Studio',
    category: 'web',
    categoryLabel: 'CREATIVE AGENCY',
    techTags: ['React', 'Framer Motion', 'Tailwind CSS', 'Video Showcases', 'Vercel'],
    badge: 'CREATIVE STUDIO',
    badgeType: 'secondary',
    shortDesc: 'Avant-garde creative agency web experience highlighting high-velocity video editing, 3D motion graphics, brand identity packages, and esports cinematic reels.',
    fullDesc: 'Built to deliver cinematic gravitas. Features seamless full-bleed video players, buttery smooth parallax scroll interactions, custom typography scales, and a bespoke dark mode aesthetic.',
    imageUrl: realMotionStudio,
    imageAlt: 'Modern dark creative agency website featuring cyan neon accents, video showreel previews, and typographic motion art',
    stats: {
      label1: 'VIDEO FRAMERATE',
      val1: '60 FPS LOCKED',
      label2: 'ANIMATION SPEED',
      val2: 'SPRING PHYSICS',
      label3: 'SATISFACTION',
      val3: '100% 5-STAR',
    },
    metrics: {
      left: 'MOTION: 60 FPS LOCKED',
      right: 'COLOR PROFILE: ACEScg',
    },
    codeTitle: 'SMOOTH SPRING SCROLL PHYSICS',
    codeLang: 'FRAMER MOTION',
    codeSnippet: `// Inertia-Based Smooth Parallax
const { scrollYProgress } = useScroll();
const smoothProgress = useSpring(scrollYProgress, {
  stiffness: 100,
  damping: 30,
  restDelta: 0.001
});`,
    nodes: ['React Core', 'Framer Motion Springs', 'Video CDN Cache', 'Vercel Edge Host'],
    liveUrl: 'https://oneframe-cyan.vercel.app/',
    version: 'oneframe.v2',
    status: 'operational',
    lastPingMs: 13
  },
  {
    id: 'darkbeat-web-app',
    num: '12',
    title: 'DarkBeat V2 Web Controller',
    category: 'web',
    categoryLabel: 'AUDIO BOT DASHBOARD',
    techTags: ['React', 'Next.js', 'Discord OAuth2', 'WebSocket', 'Tailwind CSS'],
    badge: 'BOT DASHBOARD',
    badgeType: 'tertiary',
    shortDesc: 'Web controller and live soundboard dashboard for the DarkBeat V2 Discord audio bot, allowing server members to queue tracks, adjust equalizers, and monitor active voice nodes.',
    fullDesc: 'Direct interactive companion to the DarkBeat music bot. Provides real-time synchronized playback controls, audio waveform visualizers, playlist curation, and Discord OAuth authentication.',
    imageUrl: realServerRack,
    imageAlt: 'High-tech dark user interface displaying audio waveforms, song queue lists, and equalizer controls',
    stats: {
      label1: 'QUEUE SYNC',
      val1: '< 15ms WS',
      label2: 'AUDIO CODEC',
      val2: 'OPUS 48KHZ',
      label3: 'GUILD SESSIONS',
      val3: 'REALTIME SYNC',
    },
    metrics: {
      left: 'WEBSOCKET SYNC: < 15ms',
      right: 'AUDIO CODEC: OPUS 48KHZ',
    },
    codeTitle: 'DISCORD WEBSOCKET AUDIO SYNC',
    codeLang: 'TYPESCRIPT',
    codeSnippet: `// Web-to-Voice Playback Command
export async function sendPlaybackCommand(guildId, command, payload) {
  return wsClient.send(JSON.stringify({
    event: 'PLAYER_COMMAND',
    guildId,
    cmd: command,
    payload,
    timestamp: Date.now()
  }));
}`,
    nodes: ['React Web NUI', 'WebSocket Gateway', 'Discord OAuth2', 'Lavalink Controller'],
    liveUrl: 'https://dark-beat-v2-web.vercel.app/',
    repo: 'https://github.com/kingplayz1/DarkBeat-V2-Web',
    version: 'v2.3.0',
    status: 'operational',
    lastPingMs: 10
  },
  {
    id: 'red-lion-ppt',
    num: '13',
    title: 'Red Lion Interactive Deck',
    category: 'web',
    categoryLabel: 'INTERACTIVE PRESENTATION',
    techTags: ['React', 'Tailwind CSS', 'Keyboard Controls', 'Vercel', 'Animation'],
    badge: 'INTERACTIVE DECK',
    badgeType: 'primary',
    shortDesc: 'Dynamic, high-impact web-based pitch deck and interactive keynote presentation designed with slick slide transitions, embedded charts, and keyboard shortcuts.',
    fullDesc: 'Replacing static PDF and PowerPoint presentations with a high-fidelity interactive web experience. Features full keyboard navigation, fullscreen presentation mode, and animated data infographics.',
    imageUrl: realLuxuryWatch,
    imageAlt: 'Bold red and obsidian modern presentation slide deck on high resolution widescreen monitor',
    stats: {
      label1: 'NAV LATENCY',
      val1: 'INSTANT SLIDE',
      label2: 'COMPATIBILITY',
      val2: 'ALL BROWSERS',
      label3: 'LIGHTHOUSE',
      val3: '100% SCORE',
    },
    metrics: {
      left: 'PRESENTATION: INTERACTIVE WEB',
      right: 'LIGHTHOUSE: 100/100',
    },
    codeTitle: 'KEYBOARD SLIDE CONTROLLER',
    codeLang: 'REACT TYPESCRIPT',
    codeSnippet: `// Keydown Slide Navigator
useEffect(() => {
  const handleKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'Space') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  };
  window.addEventListener('keydown', handleKey);
  return () => window.removeEventListener('keydown', handleKey);
}, [currentSlide]);`,
    nodes: ['React State Machine', 'Slide Transition Engine', 'Fullscreen Hook', 'Vercel Deployment'],
    liveUrl: 'https://red-lion-ppt.vercel.app/',
    version: 'v1.1',
    status: 'operational',
    lastPingMs: 15
  },
  {
    id: 'soochi',
    num: '14',
    title: 'Soochi Modern Catalog',
    category: 'web',
    categoryLabel: 'PRODUCT & INVENTORY',
    techTags: ['React', 'Next.js', 'Tailwind CSS', 'Fuzzy Search', 'Vercel'],
    badge: 'CLEAN CATALOG',
    badgeType: 'secondary',
    shortDesc: 'Streamlined product catalog and inventory showcase web app featuring instantaneous fuzzy search, multi-attribute filtering, and high-contrast responsive product grids.',
    fullDesc: 'A minimalist, blisteringly fast inventory exploration experience. Features client-side fuzzy searching over thousands of items, sub-second route changes, and a pristine editorial layout.',
    imageUrl: realLuxuryWatch,
    imageAlt: 'Minimalist product catalog interface on high resolution display with clean typography and organized grids',
    stats: {
      label1: 'SEARCH LATENCY',
      val1: '< 2ms FUZZY',
      label2: 'FIRST CONTENTFUL',
      val2: '0.6s PAINT',
      label3: 'PAYLOAD',
      val3: '< 180 KB GZIP',
    },
    metrics: {
      left: 'SEARCH LATENCY: < 2ms',
      right: 'ASSET PAYLOAD: < 180 KB',
    },
    codeTitle: 'HIGH-SPEED CLIENT FUZZY SEARCH',
    codeLang: 'TYPESCRIPT',
    codeSnippet: `// Instant Memory Search Filter
export function searchCatalog(query, items) {
  if (!query) return items;
  const q = query.toLowerCase();
  return items.filter(item => 
    item.title.toLowerCase().includes(q) ||
    item.tags.some(tag => tag.toLowerCase().includes(q))
  );
}`,
    nodes: ['React SPA', 'Client Search Index', 'Tailwind Layout Engine', 'Vercel Edge Host'],
    liveUrl: 'https://soochi.vercel.app/',
    version: 'soochi.v1.0',
    status: 'operational',
    lastPingMs: 12
  },

  // ==========================================
  // BACKEND & BOTS (5 Projects)
  // ==========================================
  {
    id: 'darkbeat-v2-web-repo',
    num: '15',
    title: 'DarkBeat-V2-Web Platform',
    category: 'backend',
    categoryLabel: 'AUDIO & WEB CONTROL',
    techTags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'REST API', 'Socket.IO'],
    badge: 'BOT FRONTEND',
    badgeType: 'primary',
    shortDesc: 'Full web frontend and API proxy for the DarkBeat-V2 audio bot ecosystem, managing server playlists, track voting, volume limiting, and node health telemetry.',
    fullDesc: 'Open-source web dashboard engineered to control distributed DarkBeat instances. Features secure token storage, responsive guild selection, and real-time audio state synchronizer.',
    imageUrl: realServerRack,
    imageAlt: 'Enterprise server rack datacenter with blue glowing LEDs, cable management, and active audio streaming nodes',
    stats: {
      label1: 'IPC LATENCY',
      val1: '8.4ms WS',
      label2: 'AUDIO QUALITY',
      val2: '320 KBPS HIGH',
      label3: 'REPOSITORIES',
      val3: 'OPEN SOURCE',
    },
    metrics: {
      left: 'IPC LATENCY: 8.4ms',
      right: 'AUDIO QUALITY: 320 KBPS',
    },
    codeTitle: 'TRACK PLAYLOAD QUEUE PUSH',
    codeLang: 'TYPESCRIPT / NODE',
    codeSnippet: `// Push Track to Distributed Queue
export async function queueTrack(guildId, trackUrl, requestedBy) {
  const lavalinkNode = getOptimalNodeForGuild(guildId);
  return lavalinkNode.resolveAndQueue({
    identifier: trackUrl,
    requester: requestedBy,
    priority: false
  });
}`,
    nodes: ['Next.js Gateway', 'Socket.IO Dispatcher', 'Lavalink Orchestrator', 'Redis Token Cache'],
    repo: 'https://github.com/kingplayz1/DarkBeat-V2-Web',
    liveUrl: 'https://dark-beat-v2-web.vercel.app/',
    version: 'v2.4.0',
    status: 'operational',
    lastPingMs: 9
  },
  {
    id: 'darkbeat-v2-core',
    num: '16',
    title: 'DarkBeat-V2 Core Engine',
    category: 'backend',
    categoryLabel: 'DISCORD MUSIC DAEMON',
    techTags: ['Node.js', 'Discord.js v14', 'Lavalink v4', 'Opus Codec', 'Docker'],
    badge: 'HIGH CONCURRENCY',
    badgeType: 'secondary',
    shortDesc: 'Production-grade Discord music daemon engineered for 200+ concurrent guilds with multi-node Lavalink clustering, zero-stutter audio streams, and automated failover.',
    fullDesc: 'Core audio daemon powering DarkBeat. Features intelligent auto-reconnection to backup audio nodes if a primary Lavalink node encounters high network packet loss or crashes, sustaining uninterrupted music.',
    imageUrl: realDevopsMonitor,
    imageAlt: 'Developer monitors displaying multi-region Lavalink node latency stats and Discord voice gateway clusters',
    stats: {
      label1: 'LAVALINK NODES',
      val1: '6 DISTRIBUTED',
      label2: 'UPTIME SLA',
      val2: '99.98% RECORD',
      label3: 'PACKET LOSS',
      val3: '< 0.01% OPUS',
    },
    metrics: {
      left: 'ACTIVE NODES: 6 CLUSTERS',
      right: 'UPTIME SLA: 99.98%',
    },
    codeTitle: 'DYNAMIC AUDIO NODE FAILOVER',
    codeLang: 'JAVASCRIPT / NODE.JS',
    codeSnippet: `// Lavalink Node Auto-Failover
manager.on('nodeError', async (node, error) => {
  logger.error(\`Node \${node.options.identifier} down! Re-routing...\`);
  const healthyNode = manager.nodes.filter(n => n.connected).first();
  const affectedPlayers = manager.players.filter(p => p.node.options.identifier === node.options.identifier);
  
  for (const player of affectedPlayers.values()) {
    player.moveNode(healthyNode);
  }
});`,
    nodes: ['Discord Voice Gateway', 'Lavalink Cluster', 'Node Health Watcher', 'Docker Swarm'],
    repo: 'https://github.com/kingplayz1/DarkBeat-V2',
    version: 'v2.2.8-prod',
    status: 'operational',
    lastPingMs: 8
  },
  {
    id: 'musicgirl',
    num: '17',
    title: 'MUSICGIRL Audio Bot',
    category: 'backend',
    categoryLabel: 'STREAMING PIPELINE',
    techTags: ['Node.js', 'Discord.js', 'FFmpeg', 'YouTube API', 'Spotify API'],
    badge: 'AUDIO ENGINE',
    badgeType: 'primary',
    shortDesc: 'Feature-rich high-fidelity music streaming bot with 24/7 radio loops, custom equalizer filters (bass boost, nightcore, 8D audio), and multi-source playlist ingestion.',
    fullDesc: 'High-performance audio streaming daemon supporting YouTube, Spotify, and SoundCloud metadata resolution with client-side audio DSP filters that transform voice channels into virtual concert halls.',
    imageUrl: realServerRack,
    imageAlt: 'Enterprise server rack datacenter with glowing blue indicators for continuous audio streaming pipelines',
    stats: {
      label1: 'DSP FILTERS',
      val1: '12 AUDIO MODES',
      label2: 'RADIO LOOPS',
      val2: '24/7 STREAMING',
      label3: 'RESOLUTION',
      val3: '< 180ms METADATA',
    },
    metrics: {
      left: 'AUDIO MODES: 12 PRESETS',
      right: 'METADATA RESOLVE: < 180ms',
    },
    codeTitle: 'DSP EQUALIZER FILTER PIPELINE',
    codeLang: 'TYPESCRIPT',
    codeSnippet: `// Apply Real-Time 8D Audio Filter
export function applySpatialFilter(player, filterName) {
  const filterMap = {
    bassboost: { equalizer: [{ band: 0, gain: 0.25 }, { band: 1, gain: 0.2 }] },
    nightcore: { timescale: { speed: 1.25, pitch: 1.25, rate: 1.0 } },
    eightD: { rotation: { rotationHz: 0.2 } }
  };
  return player.setFilters(filterMap[filterName] || {});
}`,
    nodes: ['Discord Client', 'FFmpeg DSP Filter', 'Spotify Resolver', 'Metadata Cache'],
    repo: 'https://github.com/kingplayz1/MUSICGIRL-',
    version: 'v1.6.4',
    status: 'operational',
    lastPingMs: 10
  },
  {
    id: 'dg-status-bot',
    num: '18',
    title: 'DG-STATUS-BOT Monitor',
    category: 'backend',
    categoryLabel: 'TELEMETRY & SRE BOT',
    techTags: ['Node.js', 'Discord.js', 'Ping Probes', 'Webhook Dispatcher', 'Cron'],
    badge: 'SRE TELEMETRY',
    badgeType: 'tertiary',
    shortDesc: 'Automated infrastructure monitoring bot querying server ports, website HTTP responses, and bot status every 60 seconds with live embed status message updates.',
    fullDesc: 'Monitors mission-critical servers 24/7. Automatically refreshes pinned Discord channel embeds with live health statuses, outage alerts, average latencies, and incident reports.',
    imageUrl: realDevopsMonitor,
    imageAlt: 'Multiple ultrawide monitors displaying Grafana incident dashboards, server heartbeats, and network graphs',
    stats: {
      label1: 'PROBE FREQUENCY',
      val1: '60s REALTIME',
      label2: 'OUTAGE ALERT',
      val2: '< 3s WEBHOOK',
      label3: 'MONITORED ENDPOINTS',
      val3: '24 TARGETS',
    },
    metrics: {
      left: 'PROBE FREQUENCY: 60s INTERVAL',
      right: 'OUTAGE ALERT: < 3s WEBHOOK',
    },
    codeTitle: 'PERIODIC HEALTH PROBE RUNNER',
    codeLang: 'TYPESCRIPT / NODE.JS',
    codeSnippet: `// Automated 60-Second Edge Ping Runner
cron.schedule('*/1 * * * *', async () => {
  const report = await runSyntheticCheckAllTargets();
  const embed = generateLiveStatusEmbed(report);
  
  await statusChannel.messages.fetch(pinnedStatusMessageId).then(msg => {
    msg.edit({ embeds: [embed] });
  });
});`,
    nodes: ['Edge Cron Worker', 'TCP Ping Engine', 'HTTP Status Checker', 'Discord Webhook Client'],
    repo: 'https://github.com/kingplayz1/DG-STATUS-BOT',
    version: 'v2.0.1',
    status: 'operational',
    lastPingMs: 7
  },
  {
    id: 'dg-status-page-repo',
    num: '19',
    title: 'DG-Status-Page Engine',
    category: 'backend',
    categoryLabel: 'PUBLIC STATUS DASHBOARD',
    techTags: ['Next.js', 'Edge Runtime', 'Tailwind CSS', 'REST API', 'Vercel'],
    badge: 'LIVE DASHBOARD',
    badgeType: 'primary',
    shortDesc: 'Public status page web application displaying aggregated real-time system metrics, historical 90-day uptime charts, and incident timeline history.',
    fullDesc: 'Clean, transparent status dashboard providing real-time visibility into game server availability, Discord bot clusters, and API gateways for thousands of community members.',
    imageUrl: realDevopsMonitor,
    imageAlt: 'Clean status dashboard web application showing green uptime bars and latency graphs',
    stats: {
      label1: 'HISTORICAL LOGS',
      val1: '90-DAY UPTIME',
      label2: 'CACHING SLA',
      val2: '15s STALE-WHILE',
      label3: 'RELIABILITY',
      val3: '99.98% HEALTH',
    },
    metrics: {
      left: 'UPTIME HISTORY: 90 DAYS',
      right: 'RESPONSE CACHE: 15s SWR',
    },
    codeTitle: '90-DAY UPTIME BAR GENERATOR',
    codeLang: 'TYPESCRIPT EDGE',
    codeSnippet: `// 90-Day Uptime Daily Aggregator
export function calculateDailySLA(incidentHistory, days = 90) {
  return Array.from({ length: days }, (_, i) => {
    const dayIncidents = incidentHistory.filter(inc => isSameDay(inc.date, i));
    const outageMinutes = dayIncidents.reduce((acc, curr) => acc + curr.duration, 0);
    return {
      uptimePct: (((1440 - outageMinutes) / 1440) * 100).toFixed(2),
      status: outageMinutes === 0 ? 'OPERATIONAL' : 'DEGRADED'
    };
  });
}`,
    nodes: ['Edge Runtime Node', 'SWR Cache Layer', 'Uptime Chart Engine', 'Tailwind Design'],
    repo: 'https://github.com/kingplayz1/DG-status-page',
    version: 'v1.4.0',
    status: 'operational',
    lastPingMs: 9
  }
];

export const VIDEOS_DATA: VideoShowcase[] = [
  {
    id: 'tokyo-drift',
    title: 'TOKYO MIDNIGHT — FIVEM 4K',
    category: 'fivem',
    categoryLabel: 'FIVEM CINEMATIC',
    tag1: 'FIVEM CAMTOOL',
    tag2: 'ACESCG COLOR',
    duration: '01:42',
    imageUrl: realDriftCinematic,
    imageAlt: 'Cinematic wide frame of a midnight street drift sequence with realistic smoke particles and neon lighting',
    software: 'DaVinci Resolve Studio · FiveM CamTool · After Effects',
    description: 'High-speed urban drift showcase captured in FiveM at 60 FPS utilizing custom dynamic focal tracking. Engineered in ACEScg color space with custom camera shake algorithms.',
    impressions: '180K+ VIEWS',
    specs: {
      res: '3840 x 2160 (4K DCI)',
      fps: '60.00 FPS Locked',
      render: 'ProRes 422 HQ / H.265 10-Bit',
      color: 'ACEScg Wide Gamut to Rec.709',
      workflow: 'CamTool Keyframes → DaVinci Studio → AE Sound Design',
      stack: ['DaVinci Resolve', 'CamTool', 'After Effects', 'FabFilter Pro']
    }
  },
  {
    id: 'radiant-frag',
    title: 'RADIANT ASCENT — VALORANT EDIT',
    category: 'valorant',
    categoryLabel: 'ESPORTS SHOWCASE',
    tag1: 'VELOCITY PACING',
    tag2: 'FLOW SOUND DESIGN',
    duration: '02:18',
    imageUrl: realEsportsFps,
    imageAlt: 'High-contrast esports FPS montage frame with sharp muzzle flash and dynamic motion blur',
    software: 'Adobe Premiere Pro · After Effects · Boris FX Sapphire',
    description: 'Precision velocity sync matched to heavy sub-bass kick transitions. Frame-accurate bullet impact masking, dynamic camera zoom snapbacks, and immersive 3D spatial Foley audio layers.',
    impressions: '320K+ VIEWS',
    specs: {
      res: '2560 x 1440 (2K QHD)',
      fps: '120 FPS Re-sampled to 60 FPS',
      render: 'H.264 MainConcept 45 Mbps',
      color: 'Custom High-Contrast LUT / Film Grain',
      workflow: 'Velocity Splining → Mask Tracking → Impact Audio EQ',
      stack: ['Premiere Pro', 'After Effects', 'Boris FX', 'iZotope Ozone']
    }
  },
  {
    id: 'server-breakdown',
    title: '128-TICK ARCHITECTURE BREAKDOWN',
    category: 'dev',
    categoryLabel: 'SYSTEMS WALKTHROUGH',
    tag1: 'SYSTEMS BREAKDOWN',
    tag2: 'LIVE TELEMETRY',
    duration: '04:15',
    imageUrl: realEditingSuite,
    imageAlt: 'Ultrawide editor timeline showing complex audio tracks, motion titles, and video cuts in DaVinci Resolve',
    software: 'OBS Studio · DaVinci Resolve · Figma Motion Assets',
    description: 'Deep technical walkthrough explaining state-rewind hit registration, dead-reckoning telemetry, and network drift mitigation in competitive multiplayer server environments.',
    impressions: '45K+ VIEWS',
    specs: {
      res: '1920 x 1080 (Full HD)',
      fps: '60.00 FPS',
      render: 'H.264 High Profile 25 Mbps',
      color: 'Rec.709 Clean Corporate Master',
      workflow: 'OBS Lossless Capture → DaVinci Cut & Voice De-noise',
      stack: ['DaVinci Resolve', 'OBS Studio', 'Figma', 'Audacity']
    }
  },
  {
    id: 'brand-reveal',
    title: 'NEXUS BRAND IDENTITY & 3D MOTION',
    category: 'mograph',
    categoryLabel: '3D MOTION GRAPHICS',
    tag1: 'THREE.JS / BLENDER',
    tag2: 'DYNAMIC CAMERA',
    duration: '00:54',
    imageUrl: realMotionStudio,
    imageAlt: 'Futuristic 3D motion graphics brand reveal with metallic refractive surfaces and volumetric light beams',
    software: 'Blender 4.2 · After Effects · Octane Render',
    description: 'Kinetic 3D typography and metallic logo emergence with simulated physical caustics, volumetric haze, and micro-particle disintegration for a next-generation tech brand.',
    impressions: '95K+ VIEWS',
    specs: {
      res: '3840 x 2160 (4K)',
      fps: '30.00 FPS Mastered to 60 FPS',
      render: 'OpenEXR 32-bit Float Multi-pass',
      color: 'AgX High-Dynamic Range Tone Map',
      workflow: 'Blender Geometry Nodes → Octane Pass Render → AE Composite',
      stack: ['Blender', 'Octane', 'After Effects', 'Soundly']
    }
  }
];

export const MILESTONES_DATA: Milestone[] = [
  {
    id: 'era-2023',
    era: '2023 — 2024',
    title: 'Network Foundation & Low-Level Lua',
    badge: '128-TICK PIONEER',
    shortDesc: 'Authored first proprietary FiveM netcode loops and low-overhead NUI interfaces, reducing desync in high-speed racing leagues.',
    status: 'PRODUCTION DEPLOYED',
    breakthrough: 'Eliminated vehicle ghosting at 200+ MPH using client-side dead-reckoning extrapolation and 7.8ms tick reconciliations.',
    techTags: ['Lua 5.4', 'C#', 'Vue 3 NUI', 'PostgreSQL', 'Redis State'],
    lesson: 'Engine ticks are precious; never run heavy allocations inside frame loops.'
  },
  {
    id: 'era-2024',
    era: '2024 — 2025',
    title: 'Distributed Audio & Microservices',
    badge: '200+ GUILDS REACH',
    shortDesc: 'Scaled DarkBeat-V2 and MUSICGIRL Discord bots across multi-node Lavalink clusters with sub-10ms packet dispatching and zero-stutter streams.',
    status: 'OPTIMIZED & RUNNING',
    breakthrough: 'Engineered auto-fallback node router migrating live voice players in under 300ms without playback pauses.',
    techTags: ['Node.js', 'Lavalink v4', 'Discord.js', 'Docker', 'WebSockets'],
    lesson: 'Network partitions are inevitable; design every distributed node for graceful degradation.'
  },
  {
    id: 'era-2025',
    era: '2025 — 2026',
    title: 'Full-Stack Web & Creative Direction',
    badge: 'REALTIME ECOSYSTEM',
    shortDesc: 'Merged systems engineering with cinematic video direction, creating high-impact digital experiences like OneFrame Cyan, Vrindavan Guide, and KingPanel.',
    status: 'ACTIVE HORIZON',
    breakthrough: 'Built seamless integration between game server telemetry, edge monitoring, and responsive WebGL applications.',
    techTags: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'DaVinci ACEScg', 'Edge Runtime'],
    lesson: 'Technical perfection without emotional visual impact leaves half the potential on the table.'
  },
  {
    id: 'era-2026',
    era: '2026 — BEYOND',
    title: 'High-Fidelity Cyber Ecosystems & RCON Planes',
    badge: '19 ACTIVE SYSTEMS',
    shortDesc: 'Operating high-availability FiveM infrastructure, edge pilgrimage portals with 50k+ daily visitors, and interactive 3D command HUD environments.',
    status: 'ACTIVE PRODUCTION',
    breakthrough: 'Architected unified telemetry mesh synchronizing FiveM 128-tick game servers with real-time web administration suites and sub-millisecond IPC dispatchers.',
    techTags: ['Three.js', 'Socket.IO', 'Next.js 15', 'Lua JIT', 'PostgreSQL'],
    lesson: 'Hardware-accelerated performance combined with intuitive spatial HUDs represents the frontier of modern software engineering.'
  }
];

export const RIG_TOOLS_DATA: RigTool[] = [
  {
    name: 'DaVinci Resolve Studio',
    tier: 'PRIMARY COLOR & CUT',
    desc: 'Hardware-accelerated color grading in ACEScg, Fairlight audio mixing, and multi-track pacing.',
    spec: 'Studio 19 · Dual GPU Decode · Fairlight FX',
    status: 'DAILY DRIVER',
    icon: 'palette',
    category: 'creative'
  },
  {
    name: 'Neovim / VS Code',
    tier: 'PRIMARY RUNTIME EDITORS',
    desc: 'Fine-tuned modal editing with Lua/TypeScript LSP treesitter configurations and minimal latency.',
    spec: 'Custom Config · Treesitter · Telescope',
    status: 'INSTANT ACCEL',
    icon: 'terminal',
    category: 'dev'
  },
  {
    name: 'Lavalink v4 Cluster',
    tier: 'AUDIO INFRASTRUCTURE',
    desc: 'Multi-node high-concurrency audio decoding daemon handling Opus streams for 200+ Discord guilds.',
    spec: 'Distributed Nodes · 48kHz Opus · Docker',
    status: 'PRODUCTION CLOUD',
    icon: 'dns',
    category: 'hardware'
  },
  {
    name: 'FiveM 128Hz Harness',
    tier: 'MULTIPLAYER SANDBOX',
    desc: 'Local testing bed with virtual tick acceleration, synthetic packet loss injection, and resmon profiling.',
    spec: 'FXServer · Profiler · Packet Injector',
    status: 'STABLE CORE',
    icon: 'sports_esports',
    category: 'dev'
  }
];

export const RIG_TOOLS = RIG_TOOLS_DATA;

export const TECH_STACK_ITEMS = [
  { name: 'TypeScript', cat: 'Language', icon: 'code', meta: 'Strict contracts · Zero-Any policy · Full type safety' },
  { name: 'Lua 5.4 JIT', cat: 'Game Engine', icon: 'sports_esports', meta: 'Microsecond netcode · NUI IPC · State buffers' },
  { name: 'Node.js', cat: 'Backend & Bots', icon: 'dns', meta: 'Discord.js v14 · Lavalink clusters · Event loops' },
  { name: 'React & Next.js', cat: 'Frontend', icon: 'web', meta: 'Edge runtime · Tailwind CSS · Fast FCP' },
  { name: 'Three.js / WebGL', cat: 'Interactive 3D', icon: 'view_in_ar', meta: 'Custom GLSL shaders · PBR textures · 60FPS' },
  { name: 'DaVinci Resolve', cat: 'Video Direction', icon: 'movie', meta: 'ACEScg wide gamut · 4K60 master · Pacing' },
  { name: 'PostgreSQL & Redis', cat: 'Data Layer', icon: 'database', meta: 'In-memory state · Persistent transactional logs' },
  { name: 'Docker & Linux', cat: 'DevOps / SRE', icon: 'terminal', meta: 'Microservices · Automated CI · Edge deployment' },
];
