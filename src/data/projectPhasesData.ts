import { ProjectPhasesDossier } from '../types';

export const ALL_PROJECT_PHASES_DATA: Record<string, ProjectPhasesDossier> = {
  // ==========================================
  // GAME SYSTEMS
  // ==========================================
  'kingpanel': {
    projectId: 'kingpanel',
    projectTitle: 'KingPanel Control Plane',
    category: 'game',
    categoryLabel: 'FIVEM INFRASTRUCTURE',
    currentVersion: 'v2.1.0-release',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q1 2024',
    latestReleaseDate: 'January 2026',
    gitBranch: 'main',
    activeContributors: 2,
    architectureType: 'WebSocket RCON & Event Bus Bridge',
    phases: [
      {
        id: 'kp-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Architecture & IPC Protocol Design',
        tagline: 'Foundational handshake & zero-overhead RCON IPC bridge',
        timeframe: 'Jan 2024 - Apr 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Design non-blocking IPC protocol between C++ FiveM native core and external Node.js host',
          'Eliminate main-thread server hitches caused by legacy sync RCON sockets',
          'Establish cryptographically authenticated administrative session tokens'
        ],
        deliverables: [
          'Async Socket.IO binary event stream protocol',
          'Token revocation and rate-limiting middleware',
          'Automated reconnect & message queue backpressure buffer'
        ],
        benchmarks: [
          { label: 'IPC Latency', value: '2.8ms', delta: '-76%' },
          { label: 'Server Tick Loss', value: '0.00%', delta: '100% stable' }
        ],
        milestones: [
          {
            id: 'kp-m1',
            title: 'IPC Stream Protocol Verification',
            date: 'March 2024',
            description: 'Completed protocol benchmark under 1,000 simulated RCON command bursts with zero dropped frames.',
            metrics: '2.8ms mean response time',
            deliverable: 'Core IPC Wire Protocol v1.0',
            status: 'verified',
            commitSha: 'a9f24c1'
          }
        ]
      },
      {
        id: 'kp-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Real-Time Telemetry & Console Piping',
        tagline: 'Live server log streaming & resource lifecycle orchestration',
        timeframe: 'May 2024 - Dec 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Pipe CitizenFX server stdout directly to authenticated browser consoles',
          'Implement fine-grained resource start/stop/restart with dependency validation',
          'Build player inventory audit and live coordinates tracker'
        ],
        deliverables: [
          'Virtual DOM terminal emulator with ANSI color support',
          'Dynamic Lua resource manager with instant hot-reload',
          'PostgreSQL transactional rollback engine'
        ],
        benchmarks: [
          { label: 'Console Latency', value: '< 5ms', delta: 'Live feed' },
          { label: 'Resource Restart Time', value: '340ms', delta: '-60%' }
        ],
        milestones: [
          {
            id: 'kp-m2',
            title: 'Live Terminal Piping Engine Shipped',
            date: 'October 2024',
            description: 'Integrated bi-directional stdout terminal streaming to web dashboard with regex log filtering.',
            metrics: '30,000 lines/sec throughput',
            deliverable: 'Web Terminal Console v1.5',
            status: 'verified',
            commitSha: 'c4e81b9'
          }
        ]
      },
      {
        id: 'kp-p3',
        phaseNumber: 3,
        phaseCode: 'PHASE_03',
        name: 'Multi-Server Fleet Orchestration',
        tagline: 'Scaling to multi-node server clusters and Discord webhook alerts',
        timeframe: 'Jan 2025 - Sep 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Centralize multi-server telemetry dashboard across staging and live production instances',
          'Implement automated server crash recovery and memory leak watchdog',
          'Integrate Discord security audit webhooks'
        ],
        deliverables: [
          'Fleet control panel with 1-click multi-instance deployment',
          'Automated crash detector daemon with automated core dump analysis',
          'Role-based permissions matrix for staff tiers'
        ],
        benchmarks: [
          { label: 'Server Instances', value: '4 nodes', delta: '+300%' },
          { label: 'Auto-Recovery Time', value: '4.2s', delta: 'Zero-touch' }
        ],
        milestones: [
          {
            id: 'kp-m3',
            title: 'Multi-Node Fleet Control v2.0',
            date: 'August 2025',
            description: 'Demonstrated fleet orchestration across 4 concurrent FiveM staging and live environments.',
            metrics: '99.98% uptime monitored',
            deliverable: 'Fleet Orchestrator Engine',
            status: 'deployed',
            commitSha: 'e7104d8'
          }
        ]
      },
      {
        id: 'kp-p4',
        phaseNumber: 4,
        phaseCode: 'PHASE_04',
        name: 'Production Hardening & 2026 Rollout',
        tagline: 'High-availability failover and sub-millisecond command throughput',
        timeframe: 'Oct 2025 - Jan 2026',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Sub-millisecond command dispatch under peak server population (300+ players)',
          'Comprehensive security audit and SQL injection fuzzing on RCON bridges',
          'Open-source repository release on GitHub with complete documentation'
        ],
        deliverables: [
          'Production v2.1.0 tag on GitHub',
          'Detailed developer integration documentation',
          'Hardened rate limiters and IP whitelist enforcement'
        ],
        benchmarks: [
          { label: 'Concurrent Players', value: '300+ active', delta: 'Peak capacity' },
          { label: 'Command Latency', value: '< 3.4ms', delta: 'SLA target met' }
        ],
        milestones: [
          {
            id: 'kp-m4',
            title: 'KingPanel v2.1.0 Public Release',
            date: 'January 2026',
            description: 'Published production-ready control plane with 142+ GitHub stars and active server deployments.',
            metrics: '< 3.4ms Latency · 300+ Sessions',
            deliverable: 'Production v2.1.0 Binary',
            status: 'deployed',
            commitSha: 'f3910c2'
          }
        ]
      }
    ]
  },

  'fivem-hud': {
    projectId: 'fivem-hud',
    projectTitle: 'FiveM Realtime HUD System',
    category: 'game',
    categoryLabel: 'NUI & GRAPHICS',
    currentVersion: 'v3.0.4',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q2 2024',
    latestReleaseDate: 'January 2026',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Decoupled NUI Micro-Buffer & GPU Vector Rendering',
    phases: [
      {
        id: 'fh-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'NUI Bridge & Tick Decoupling',
        tagline: 'Eliminating postMessage event thrashing and resmon spikes',
        timeframe: 'Apr 2024 - Jul 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Analyze browser CEF rendering overhead inside the CitizenFX client',
          'Decouple vehicle physics poll rate from DOM repaint intervals',
          'Implement circular buffer for speed and RPM telemetry'
        ],
        deliverables: [
          'Throttled Lua thread with delta-compressed event payloads',
          'Microsecond ring buffer in Vue 3 NUI frontend',
          'Eliminated memory leaks in persistent browser frame'
        ],
        benchmarks: [
          { label: 'Resmon CPU Time', value: '0.04ms', delta: '-65%' },
          { label: 'Event Throttle', value: '60Hz sync', delta: 'Optimized' }
        ],
        milestones: [
          {
            id: 'fh-m1',
            title: 'Delta Event Compression Protocol',
            date: 'June 2024',
            description: 'Benchmarked 80% decrease in CEF IPC overhead using binary delta packet encoding.',
            metrics: '0.04ms CPU frame budget',
            deliverable: 'NUI IPC Protocol Engine',
            status: 'verified',
            commitSha: 'b281f02'
          }
        ]
      },
      {
        id: 'fh-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Hardware-Accelerated Vector Gauges',
        tagline: 'SVG arc interpolations and dynamic automotive tachometer',
        timeframe: 'Aug 2024 - Feb 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Replace heavy PNG bitmap textures with mathematical SVG path arcs',
          'Implement cubic bezier smoothing for high-RPM gear shifts',
          'Add dynamic spatial compass with street name caching'
        ],
        deliverables: [
          'Zero-draw-call SVG tachometer with customizable neon colorways',
          'Hardware-accelerated CSS transform matrix animations',
          'Spatial compass HUD module with microsecond street lookup'
        ],
        benchmarks: [
          { label: 'Asset Payload', value: '420 KB', delta: '-82%' },
          { label: 'GPU Draw Calls', value: '2 draws', delta: 'Negligible' }
        ],
        milestones: [
          {
            id: 'fh-m2',
            title: 'SVG Dial Rendering Architecture',
            date: 'December 2024',
            description: 'Shipped mathematical arc rendering that eliminated pixelation at 4K and ultrawide resolutions.',
            metrics: '420 KB asset footprint',
            deliverable: 'Vector Gauge Suite v2.0',
            status: 'verified',
            commitSha: 'd91a7e4'
          }
        ]
      },
      {
        id: 'fh-p3',
        phaseNumber: 3,
        phaseCode: 'PHASE_03',
        name: '128 FPS High-Refresh Engine & Release',
        tagline: 'Reaching 0.01ms CPU resmon and 128 FPS silky sync',
        timeframe: 'Mar 2025 - Jan 2026',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Achieve locked 128 FPS dial animation on 144Hz/240Hz gaming monitors',
          'Compress resmon footprint below 0.01ms CPU time',
          'Publish v3.0.4 with full community configuration API'
        ],
        deliverables: [
          'v3.0.4 production release on GitHub (285+ stars)',
          'Modular HUD customization settings panel',
          'Seatbelt status, fuel gauge, nitro pressure and health/armor bars'
        ],
        benchmarks: [
          { label: 'Resmon CPU Time', value: '0.01ms', delta: '-75%' },
          { label: 'Render Rate', value: '128 FPS', delta: 'Locked' }
        ],
        milestones: [
          {
            id: 'fh-m3',
            title: 'FiveM HUD v3.0.4 Public Release',
            date: 'January 2026',
            description: 'Attained 285+ GitHub stars and widespread adoption across high-concurrency roleplay servers.',
            metrics: '0.01ms CPU · 128 FPS Locked',
            deliverable: 'Production v3.0.4 Release',
            status: 'deployed',
            commitSha: 'f8321a0'
          }
        ]
      }
    ]
  },

  'enemyx': {
    projectId: 'enemyx',
    projectTitle: 'EnemyX Tactical Combat AI',
    category: 'game',
    categoryLabel: 'AI & ENTITY BEHAVIOR',
    currentVersion: 'v1.4.2',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q3 2024',
    latestReleaseDate: 'January 2026',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Behavior Trees & Dynamic Navmesh Flank Evaluator',
    phases: [
      {
        id: 'ex-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Navmesh Raycasting & Cover Grid',
        tagline: 'Asynchronous cover point generation and line-of-sight math',
        timeframe: 'Jul 2024 - Oct 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Cast asynchronous spatial raycasts to detect low and high cover nodes',
          'Calculate ballistic occlusion vectors against player crosshair angles',
          'Eliminate frame drops when scanning 100+ cover points'
        ],
        deliverables: [
          'Spatial partition grid for fast cover lookup',
          'Asynchronous raycast scheduler with time-slice limits',
          'Cover safety scoring algorithm'
        ],
        benchmarks: [
          { label: 'Cover Lookup Latency', value: '< 0.8ms', delta: 'Instant' },
          { label: 'Raycast Budget', value: '16/tick max', delta: 'Framerate safe' }
        ],
        milestones: [
          {
            id: 'ex-m1',
            title: 'Dynamic Cover Grid Engine',
            date: 'September 2024',
            description: 'Implemented spatial raycasting evaluator that locates tactical cover within 35 meters in under 0.8ms.',
            metrics: '< 0.8ms Nav resolution',
            deliverable: 'Cover Grid Engine v1.0',
            status: 'verified',
            commitSha: '7f9104b'
          }
        ]
      },
      {
        id: 'ex-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Squad Behavior Trees & Suppressive Fire',
        tagline: 'Cooperative crossfire coordination and dynamic flanking',
        timeframe: 'Nov 2024 - May 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Implement hierarchical behavior trees with state prioritization',
          'Coordinate squad members into point-man, flanker, and suppression roles',
          'Introduce tactical reload and retreat thresholds under heavy damage'
        ],
        deliverables: [
          'Behavior Tree executor in Lua JIT',
          'Inter-agent radio communication bus',
          'Suppressive fire burst generator'
        ],
        benchmarks: [
          { label: 'Squad Cohesion', value: '99.2%', delta: 'High teamwork' },
          { label: 'Active Combat Agents', value: '64 hostiles', delta: 'Supported' }
        ],
        milestones: [
          {
            id: 'ex-m2',
            title: 'Squad Behavior Protocol Shipped',
            date: 'April 2025',
            description: 'Demonstrated tactical squad flanking maneuvers in complex urban geometry with zero agent collisions.',
            metrics: '99.2% Cooperation Rate',
            deliverable: 'Squad Behavior Tree v1.2',
            status: 'verified',
            commitSha: '94e21a8'
          }
        ]
      },
      {
        id: 'ex-p3',
        phaseNumber: 3,
        phaseCode: 'PHASE_03',
        name: 'Combat Polish & Public Release',
        tagline: 'Weapon dispersion tuning and GitHub release',
        timeframe: 'Jun 2025 - Jan 2026',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Fine-tune weapon recoil spread and reaction latency for realistic gunplay',
          'Create drop-in developer configuration API for mission designers',
          'Publish v1.4.2 to open-source repository'
        ],
        deliverables: [
          '114+ GitHub stars open-source repo',
          'Detailed behavior tree visual editor documentation',
          'Plug-and-play mission creator preset configs'
        ],
        benchmarks: [
          { label: 'Reaction Latency', value: '180ms - 320ms', delta: 'Human-like' },
          { label: 'GitHub Stars', value: '114 ★', delta: 'Open source' }
        ],
        milestones: [
          {
            id: 'ex-m3',
            title: 'EnemyX v1.4.2 Production Tag',
            date: 'January 2026',
            description: 'Tagged production release with full unit test coverage and high acclaim from server developers.',
            metrics: '64 Active Hostiles · 114 Stars',
            deliverable: 'Production v1.4.2 Release',
            status: 'deployed',
            commitSha: 'e1084d3'
          }
        ]
      }
    ]
  },

  'herobrine-plugins': {
    projectId: 'herobrine-plugins',
    projectTitle: 'Herobrine Spigot Game Engine',
    category: 'game',
    categoryLabel: 'MINECRAFT SPIGOT',
    currentVersion: 'v2.8.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q1 2023',
    latestReleaseDate: 'October 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Asynchronous NMS Chunk Manipulation & Event Loops',
    phases: [
      {
        id: 'hp-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'NMS Packet Manipulation & Asynchronous Events',
        tagline: 'Direct net.minecraft.server bytecode hooks and packet injection',
        timeframe: 'Jan 2023 - Dec 2023',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Bypass heavy Bukkit event buses using netty pipeline channel injectors',
          'Render custom ghost entities with client-side packet spoofing',
          'Safeguard main thread tick rate against chunk modification lag'
        ],
        deliverables: [
          'TinyProtocol netty channel pipeline handler',
          'Asynchronous block transformation scheduler',
          'Custom entity metadata packet builder'
        ],
        benchmarks: [
          { label: 'Packet Injection Cost', value: '< 0.05ms', delta: 'Negligible' },
          { label: 'Server TPS', value: '20.0 Locked', delta: 'Zero drop' }
        ],
        milestones: [
          {
            id: 'hp-m1',
            title: 'Bytecode Packet Interceptor Launch',
            date: 'September 2023',
            description: 'Intercepted and modified player movement packets with zero Bukkit event loop overhead.',
            metrics: '20.0 TPS locked under 100 players',
            deliverable: 'Packet Engine v1.0',
            status: 'verified',
            commitSha: '2d81a94'
          }
        ]
      },
      {
        id: 'hp-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Procedural Haunting & Spatial Soundscapes',
        tagline: 'Ambient psychological terror cues and dynamic lighting drops',
        timeframe: 'Jan 2024 - Dec 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Calculate player panic meters based on mining depth and light levels',
          'Synthesize binaural directional audio cues with microsecond timing',
          'Trigger procedural redstone torch flickers and structure spawning'
        ],
        deliverables: [
          'Dynamic panic meter state machine',
          'Spatial sound packet dispatcher',
          'Procedural monument generator'
        ],
        benchmarks: [
          { label: 'Audio Packet Sync', value: '< 1ms', delta: 'Accurate' },
          { label: 'Memory Footprint', value: '64 MB', delta: 'Compact' }
        ],
        milestones: [
          {
            id: 'hp-m2',
            title: 'Procedural Atmosphere System Shipped',
            date: 'November 2024',
            description: 'Delivered spatial audio terror sequences synchronized with lighting degradation across caves.',
            metrics: '64 MB Heap Footprint',
            deliverable: 'Atmosphere Engine v2.0',
            status: 'verified',
            commitSha: '4b19c8f'
          }
        ]
      },
      {
        id: 'hp-p3',
        phaseNumber: 3,
        phaseCode: 'PHASE_03',
        name: 'Paper 1.20+ Optimization & Release',
        tagline: 'Modern PaperMC Folia compatibility and GitHub repository',
        timeframe: 'Jan 2025 - Oct 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Support PaperMC 1.20.x and multi-threaded Folia region schedulers',
          'Modernize Gradle build scripts with shadowJar distribution',
          'Publish open-source suite with 76+ GitHub stars'
        ],
        deliverables: [
          'Folia-ready region scheduler architecture',
          'Public GitHub repository with build instructions',
          'Automated CI/CD release workflow'
        ],
        benchmarks: [
          { label: 'Spigot/Paper Versions', value: '1.16 - 1.20+', delta: 'Full support' },
          { label: 'GitHub Stars', value: '76 ★', delta: 'Community validated' }
        ],
        milestones: [
          {
            id: 'hp-m3',
            title: 'Herobrine Plugins v2.8.0 Release',
            date: 'October 2025',
            description: 'Achieved PaperMC and Folia thread compliance with zero tick drop on 100-player servers.',
            metrics: '20.0 TPS · 76 GitHub Stars',
            deliverable: 'Herobrine Plugin v2.8.0 Jar',
            status: 'deployed',
            commitSha: '7a04e12'
          }
        ]
      }
    ]
  },

  'erp-adminmenu': {
    projectId: 'erp-adminmenu',
    projectTitle: 'ERP FiveM Admin System',
    category: 'game',
    categoryLabel: 'FIVEM INFRASTRUCTURE',
    currentVersion: 'v1.6.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q1 2024',
    latestReleaseDate: 'November 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Role-Based Access Control & In-Memory State Cache',
    phases: [
      {
        id: 'ea-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'RBAC Permission Hierarchy & NUI Core',
        tagline: 'Hierarchical permission checks and reactive UI interface',
        timeframe: 'Jan 2024 - Jun 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Enforce strict server-authoritative role verification before firing commands',
          'Build rapid NUI search filter for online players and offline bans',
          'Prevent privilege escalation exploit attempts'
        ],
        deliverables: [
          'Server-side ACL engine with bitmask permissions',
          'High-speed NUI interface with keyboard navigation shortcuts',
          'Audit trail logging directly to MySQL / oxmysql'
        ],
        benchmarks: [
          { label: 'Permission Check Cost', value: '< 0.01ms', delta: 'Instant' },
          { label: 'NUI Open Latency', value: '16ms', delta: '1 frame' }
        ],
        milestones: [
          {
            id: 'ea-m1',
            title: 'ACL Bitmask Engine Shipped',
            date: 'May 2024',
            description: 'Implemented microsecond bitmask evaluation for multi-tier admin groups.',
            metrics: '< 0.01ms check latency',
            deliverable: 'ACL Core Engine v1.0',
            status: 'verified',
            commitSha: '5c81d90'
          }
        ]
      },
      {
        id: 'ea-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Player Spectate & Live Entity Inspector',
        tagline: 'Invisible camera interpolation and real-time inventory inspection',
        timeframe: 'Jul 2024 - Nov 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Interpolate spectate camera smoothly between players without network pop-in',
          'Live inspect player inventories, weapons, health, and cash balances',
          'Export complete production release to GitHub'
        ],
        deliverables: [
          'Smooth matrix spectate camera script',
          'Real-time inventory viewer with live drag-and-drop moderation',
          'v1.6.0 release tag with 64+ GitHub stars'
        ],
        benchmarks: [
          { label: 'Spectate Transition', value: '120 FPS smooth', delta: 'Zero lag' },
          { label: 'GitHub Stars', value: '64 ★', delta: 'Production ready' }
        ],
        milestones: [
          {
            id: 'ea-m2',
            title: 'ERP Admin Menu v1.6.0 Tag',
            date: 'November 2025',
            description: 'Released hardened moderation suite supporting ox_lib, esx, and qb-core frameworks.',
            metrics: 'Multi-Framework Support · 64 Stars',
            deliverable: 'Production v1.6.0 Release',
            status: 'deployed',
            commitSha: '8d20e41'
          }
        ]
      }
    ]
  },

  'blackwoods': {
    projectId: 'blackwoods',
    projectTitle: 'Blackwoods Voxel Survival',
    category: 'game',
    categoryLabel: 'VOXEL ENGINE',
    currentVersion: 'v1.1.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q2 2025',
    latestReleaseDate: 'December 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Procedural Voxel Octrees & WebGL Shaders',
    phases: [
      {
        id: 'bw-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Voxel Chunk Meshing & Greedy Mesher',
        tagline: 'Octree compression and greedy polygon reduction',
        timeframe: 'May 2025 - Aug 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Compress 16x16x256 voxel chunks into compact binary arrays',
          'Apply greedy meshing algorithms to collapse co-planar faces into single quads',
          'Reduce WebGL draw calls by over 90%'
        ],
        deliverables: [
          'Greedy meshing Web Worker pipeline',
          'Raycast block targeting algorithm',
          'Procedural Perlin noise terrain generator'
        ],
        benchmarks: [
          { label: 'Polygon Count', value: '-88%', delta: 'Massive reduction' },
          { label: 'Chunk Mesh Time', value: '4.2ms', delta: 'Off-thread' }
        ],
        milestones: [
          {
            id: 'bw-m1',
            title: 'Greedy Meshing Engine Shipped',
            date: 'July 2025',
            description: 'Collapsed redundant face geometry yielding 60 FPS in dense procedural forest biomes.',
            metrics: '4.2ms mesh time per chunk',
            deliverable: 'Voxel Engine v1.0',
            status: 'verified',
            commitSha: '61a94e8'
          }
        ]
      },
      {
        id: 'bw-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Web Deployment & Vercel Showcase',
        tagline: 'Production web build and interactive browser walkthrough',
        timeframe: 'Sep 2025 - Dec 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Optimize WebGL canvas memory usage for mobile browsers',
          'Deploy live production build to Vercel CDN',
          'Integrate atmospheric fog and day/night cycle shaders'
        ],
        deliverables: [
          'Live deployment on https://blackwoods.vercel.app/',
          'Custom volumetric fog GLSL shader',
          'Mobile touch joystick controls'
        ],
        benchmarks: [
          { label: 'FPS on Mobile', value: '60 FPS', delta: 'Smooth' },
          { label: 'Initial Bundle Size', value: '1.2 MB', delta: 'Fast load' }
        ],
        milestones: [
          {
            id: 'bw-m2',
            title: 'Blackwoods Live Web Deployment',
            date: 'December 2025',
            description: 'Launched interactive 3D voxel sandbox directly in modern web browsers with instantaneous load times.',
            metrics: '60 FPS WebGL · < 1.2s Load',
            deliverable: 'Live Vercel Application',
            status: 'deployed',
            commitSha: '9e382b1'
          }
        ]
      }
    ]
  },

  // ==========================================
  // WEB & UI (8 Projects)
  // ==========================================
  'vrindavan-guide': {
    projectId: 'vrindavan-guide',
    projectTitle: 'Vrindavan Mathura Guide',
    category: 'web',
    categoryLabel: 'PILGRIMAGE SEO PORTAL',
    currentVersion: 'v2.4.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q2 2025',
    latestReleaseDate: 'February 2026',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Edge-Rendered Next.js with Schema.org Semantic Engine',
    phases: [
      {
        id: 'vg-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Information Architecture & Mobile-First Wireframes',
        tagline: 'High-contrast temple directories and pilgrim intake flows',
        timeframe: 'May 2025 - Jul 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Audit high-volume search queries for Vrindavan, Mathura, Govardhan, and Barsana',
          'Build high-contrast, easily readable layouts for outdoor pilgrim usage in bright sunlight',
          'Structure temple darshan timings into tabular JSON schemas'
        ],
        deliverables: [
          'High-contrast mobile UI design system',
          'Structured database of 40+ historic pilgrimage destinations',
          'Real-time aarti and darshan schedule matrix'
        ],
        benchmarks: [
          { label: 'Color Contrast', value: '7.8:1 AAA', delta: 'High visibility' },
          { label: 'Mobile Usability', value: '100/100', delta: 'Flawless' }
        ],
        milestones: [
          {
            id: 'vg-m1',
            title: 'Temple Directory Architecture Finalized',
            date: 'June 2025',
            description: 'Completed structured data cataloging for 40+ temples with verified GPS coordinates and timing schedules.',
            metrics: '100% Timing Accuracy',
            deliverable: 'Pilgrimage Data Schema v1.0',
            status: 'verified',
            commitSha: '3d914e2'
          }
        ]
      },
      {
        id: 'vg-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Schema.org SEO Engine & Performance Optimization',
        tagline: 'Semantic structured data injection and Core Web Vitals perfection',
        timeframe: 'Aug 2025 - Nov 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Inject TouristAttraction, Place, FAQPage, and Event structured JSON-LD schemas',
          'Optimize image assets with AVIF compression and zero layout shift (CLS: 0.00)',
          'Attain 100/100 Lighthouse performance metrics across all pages'
        ],
        deliverables: [
          'Automated JSON-LD schema generation pipeline',
          'Zero-CLS responsive image gallery component',
          'Edge caching rules for sub-100ms global response'
        ],
        benchmarks: [
          { label: 'Lighthouse SEO', value: '100/100', delta: 'Perfect' },
          { label: 'First Contentful Paint', value: '0.8s', delta: '-62%' },
          { label: 'Cumulative Layout Shift', value: '0.000', delta: 'Zero shift' }
        ],
        milestones: [
          {
            id: 'vg-m2',
            title: 'Schema Engine & Core Web Vitals 100/100',
            date: 'October 2025',
            description: 'Achieved top organic rankings on Google for regional pilgrimage queries with rich snippets.',
            metrics: '0.8s FCP · 100/100 Lighthouse',
            deliverable: 'Semantic Engine v2.0',
            status: 'verified',
            commitSha: '6e204b1'
          }
        ]
      },
      {
        id: 'vg-p3',
        phaseNumber: 3,
        phaseCode: 'PHASE_03',
        name: 'Production Scale & 50k+ Daily Visitors',
        tagline: 'Scaling to thousands of concurrent pilgrims with zero server failures',
        timeframe: 'Dec 2025 - Feb 2026',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Sustain festival traffic spikes (Janmashtami, Holi, Ekadashi) with edge CDN caching',
          'Integrate WhatsApp direct taxi and dharamshala inquiry gateway',
          'Maintain 99.99% uptime during peak visitor influx'
        ],
        deliverables: [
          'Production domain launch at https://www.vrindavanmathuraguide.com/',
          'Real-time WhatsApp reservation routing bridge',
          'Continuous automated SEO sitemap pinger'
        ],
        benchmarks: [
          { label: 'Daily Pilgrims', value: '50,000+', delta: '+450%' },
          { label: 'Page 1 Rankings', value: '28 Keywords', delta: 'Top spots' }
        ],
        milestones: [
          {
            id: 'vg-m3',
            title: 'Production Portal Scale Milestone',
            date: 'February 2026',
            description: 'Surpassed 50,000 daily active visitors during festival season with sub-1.4s FCP and zero outages.',
            metrics: '50k+ Daily Users · 99.99% Uptime',
            deliverable: 'Production Portal v2.4.0',
            status: 'deployed',
            commitSha: '8f129a0'
          }
        ]
      }
    ]
  },

  'trip-my-vrindavan': {
    projectId: 'trip-my-vrindavan',
    projectTitle: 'Trip My Vrindavan',
    category: 'web',
    categoryLabel: 'TOURISM INTAKE PIPELINE',
    currentVersion: 'v2.2.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q3 2025',
    latestReleaseDate: 'January 2026',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Reactive Pricing Engine & WhatsApp API Dispatch',
    phases: [
      {
        id: 'tmv-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Intake UX & Interactive Package Calculator',
        tagline: 'Instant pricing quote generator and friction-free lead intake',
        timeframe: 'Jul 2025 - Oct 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Build interactive pricing slider based on group size, hotel tier, and vehicle type',
          'Eliminate confusing 10-step forms in favor of a 45-second 1-page booking flow',
          'Validate phone numbers and trip dates with instant inline feedback'
        ],
        deliverables: [
          'Reactive pricing calculator in React & Tailwind',
          'Interactive vehicle selector (Sedan, Ertiga, Innova, Tempo Traveler)',
          'Instant quotation preview modal'
        ],
        benchmarks: [
          { label: 'Intake Completion Time', value: '< 45s', delta: '-60%' },
          { label: 'Form Abandonment', value: '8.4%', delta: '-42%' }
        ],
        milestones: [
          {
            id: 'tmv-m1',
            title: 'Dynamic Quotation Engine Launched',
            date: 'September 2025',
            description: 'Shipped reactive pricing calculator that provides transparent, instant package cost estimates.',
            metrics: '< 45s Booking Flow',
            deliverable: 'Quotation Engine v1.0',
            status: 'verified',
            commitSha: '1a904e2'
          }
        ]
      },
      {
        id: 'tmv-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'WhatsApp Dispatch & Live Production Launch',
        tagline: 'Zero-friction booking handoff to regional coordination dispatchers',
        timeframe: 'Nov 2025 - Jan 2026',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Pre-format comprehensive booking manifests directly into WhatsApp click-to-chat deep links',
          'Ensure 100% deliverability of lead inquiries to local drivers and hotel concierges',
          'Launch live production platform on https://tripmyvrindavan.com/'
        ],
        deliverables: [
          'Production portal at https://tripmyvrindavan.com/',
          'WhatsApp API manifest formatter with vehicle & hotel specs',
          'Conversion analytics tracking with privacy-first telemetry'
        ],
        benchmarks: [
          { label: 'Booking Conversion Rate', value: '14.2%', delta: '+8.1%' },
          { label: 'Lead Delivery Latency', value: 'Instant', delta: '100% reliable' }
        ],
        milestones: [
          {
            id: 'tmv-m2',
            title: 'Live Portal Launch & WhatsApp Bridge',
            date: 'January 2026',
            description: 'Deployed live production tourism platform achieving a 14.2% conversion rate on booking inquiries.',
            metrics: '14.2% Conversion · < 45s Flow',
            deliverable: 'Production Platform v2.2.0',
            status: 'deployed',
            commitSha: '4c910b8'
          }
        ]
      }
    ]
  },

  'prince-portfolio': {
    projectId: 'prince-portfolio',
    projectTitle: 'Prince // DEV.SYS 2026 Archive',
    category: 'web',
    categoryLabel: 'PORTFOLIO & SYSTEM COMMAND',
    currentVersion: 'v3.2.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q1 2025',
    latestReleaseDate: 'March 2026',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Hardware-Accelerated Cyberpunk HUD & Interactive Telemetry',
    phases: [
      {
        id: 'pp-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Cyberpunk HUD Design System & Bento Layouts',
        tagline: 'Asymmetric grid ergonomics and high-contrast monospace aesthetics',
        timeframe: 'Jan 2025 - Jul 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Establish distinctive cyberpunk HUD visual language with zero generic AI tropes',
          'Implement asymmetric Bento grid dashboard layouts with 3D card tilt physics',
          'Enforce strict WCAG AAA color contrast across dark glass backgrounds'
        ],
        deliverables: [
          'Custom Tailwind cyber theme configuration',
          '3D card transform hover physics with Framer Motion',
          'Telemetry status badges and hardware diagnostic gauges'
        ],
        benchmarks: [
          { label: 'Render Refresh Rate', value: '120 FPS', delta: 'Hardware accelerated' },
          { label: 'Contrast Ratio', value: '8.4:1', delta: 'Exceeds AAA' }
        ],
        milestones: [
          {
            id: 'pp-m1',
            title: 'HUD Design Constitution Implemented',
            date: 'May 2025',
            description: 'Finalized bespoke engineering design language and glassmorphic telemetry cards.',
            metrics: '120 FPS Framer Motion sync',
            deliverable: 'Design System Tokens v1.0',
            status: 'verified',
            commitSha: '2f9104c'
          }
        ]
      },
      {
        id: 'pp-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Interactive Progress Bars & Star Systems',
        tagline: 'Dynamic telemetry sliders, GitHub star trackers, and milestone visualizers',
        timeframe: 'Aug 2025 - Mar 2026',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Integrate real-time GitHub star toggles and repository metric syndication',
          'Build interactive scrubbable progress bars for system telemetry and test coverage',
          'Deploy live production portfolio on Vercel'
        ],
        deliverables: [
          'Live deployment on https://princeportfolio-blush.vercel.app/',
          'Interactive SVG and CSS project timeline visualizer component',
          'Subsystem telemetry simulator with synthetic packet flooding'
        ],
        benchmarks: [
          { label: 'Lighthouse Performance', value: '99/100', delta: 'Blazing fast' },
          { label: 'Interactive Latency', value: '< 16ms', delta: 'Immediate' }
        ],
        milestones: [
          {
            id: 'pp-m2',
            title: 'Timeline Visualizer & Telemetry Suite',
            date: 'March 2026',
            description: 'Integrated interactive SVG timeline visualizer and dynamic progress matrix across all 19 systems.',
            metrics: '19 Systems Indexed · 1,724+ Stars',
            deliverable: 'Production Portfolio v3.2.0',
            status: 'deployed',
            commitSha: '9e104a3'
          }
        ]
      }
    ]
  },

  'kingplayz-websites': {
    projectId: 'kingplayz-websites',
    projectTitle: 'Kingplayz Creative & Web Agency',
    category: 'web',
    categoryLabel: 'AGENCY SHOWCASE',
    currentVersion: 'v2.0.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q3 2024',
    latestReleaseDate: 'October 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Portfolio Grid & Interactive Client Showcase',
    phases: [
      {
        id: 'kw-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Brand Identity & Visual System',
        tagline: 'High-impact dark mode aesthetic and motion design reel integration',
        timeframe: 'Aug 2024 - Dec 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Design unified client agency portal showcasing custom web apps and video productions',
          'Implement smooth page transitions and video reel embedding',
          'Deploy responsive layout for mobile and ultrawide monitors'
        ],
        deliverables: [
          'Agency branding guidelines and color tokens',
          'Interactive video player showcase component',
          'Modular project case study cards'
        ],
        benchmarks: [
          { label: 'Asset Load Time', value: '1.1s', delta: '-50%' },
          { label: 'Mobile Score', value: '98/100', delta: 'Optimized' }
        ],
        milestones: [
          {
            id: 'kw-m1',
            title: 'Agency Portal Architecture Shipped',
            date: 'November 2024',
            description: 'Deployed interactive client showcase featuring full-motion video previews and case studies.',
            metrics: '1.1s initial load time',
            deliverable: 'Showcase Suite v1.0',
            status: 'verified',
            commitSha: '5a81e92'
          }
        ]
      },
      {
        id: 'kw-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Production Vercel Launch & Client Portal',
        tagline: 'Global CDN distribution and interactive project spec viewer',
        timeframe: 'Jan 2025 - Oct 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Deploy production web build to https://kingplayz-websites.vercel.app/',
          'Integrate client inquiry pipeline and quote request engine',
          'Achieve 100% uptime with Vercel edge network'
        ],
        deliverables: [
          'Live production platform at https://kingplayz-websites.vercel.app/',
          'Client contact intake form with input sanitization',
          'Rich social sharing cards and OpenGraph metadata'
        ],
        benchmarks: [
          { label: 'Uptime SLA', value: '100.0%', delta: 'Zero downtime' },
          { label: 'Client Inquiries', value: '45+ received', delta: '+120%' }
        ],
        milestones: [
          {
            id: 'kw-m2',
            title: 'Kingplayz Agency Live Release',
            date: 'October 2025',
            description: 'Launched agency portal with over 15 client projects highlighted and zero-latency page transitions.',
            metrics: '100% Uptime · 45+ Inquiries',
            deliverable: 'Production Agency Portal v2.0',
            status: 'deployed',
            commitSha: '7c904a1'
          }
        ]
      }
    ]
  },

  'oneframe': {
    projectId: 'oneframe',
    projectTitle: 'OneFrame Cyan Motion Studio',
    category: 'web',
    categoryLabel: 'MOTION & VIDEO STUDIO',
    currentVersion: 'v2.0.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q1 2025',
    latestReleaseDate: 'November 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: '60 FPS Full-Bleed Video Engine & Spring Physics',
    phases: [
      {
        id: 'of-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Video Pipeline & Color Grading Sync',
        tagline: 'ACEScg color space integration and adaptive streaming',
        timeframe: 'Jan 2025 - Jun 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Integrate buttery-smooth 60 FPS video playback with zero buffering hitch',
          'Implement spring-physics hover states and magnetic cursor targets',
          'Sync ACEScg color profiles between video showreels and UI elements'
        ],
        deliverables: [
          'Custom HLS adaptive bitrate video player',
          'Magnetic cursor interaction system',
          'Dynamic color sampler that tint backgrounds based on active video frame'
        ],
        benchmarks: [
          { label: 'Video Sync Rate', value: '60 FPS locked', delta: 'Silky smooth' },
          { label: 'Buffer Underflow', value: '0.00%', delta: 'Zero lag' }
        ],
        milestones: [
          {
            id: 'of-m1',
            title: '60 FPS Video Engine Finalized',
            date: 'May 2025',
            description: 'Engineered hardware-accelerated canvas video renderer with frame-accurate scrubbing.',
            metrics: '60 FPS playback on all devices',
            deliverable: 'Video Player Engine v1.0',
            status: 'verified',
            commitSha: '8d104b2'
          }
        ]
      },
      {
        id: 'of-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Vercel Deployment & Showreel Launch',
        tagline: 'Global production deployment and studio showreel showcase',
        timeframe: 'Jul 2025 - Nov 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Launch live portal at https://oneframe-cyan.vercel.app/',
          'Ensure instant video playback start without blocking main HTML render',
          'Achieve 100% client satisfaction score'
        ],
        deliverables: [
          'Live studio website at https://oneframe-cyan.vercel.app/',
          'Modular project showreel showcase with full-screen theater mode',
          'Direct client booking calendar integration'
        ],
        benchmarks: [
          { label: 'Video Start Time', value: '< 400ms', delta: '-70%' },
          { label: 'Client Satisfaction', value: '100%', delta: 'Top tier' }
        ],
        milestones: [
          {
            id: 'of-m2',
            title: 'OneFrame Cyan Live Deployment',
            date: 'November 2025',
            description: 'Launched high-end motion studio portal praised for cinematic lighting and high-speed delivery.',
            metrics: '60 FPS Sync · 100% Satisfaction',
            deliverable: 'Production Portal v2.0',
            status: 'deployed',
            commitSha: '1e904c8'
          }
        ]
      }
    ]
  },

  'darkbeat-web': {
    projectId: 'darkbeat-web',
    projectTitle: 'DarkBeat-V2 Web App',
    category: 'web',
    categoryLabel: 'REACTIVE AUDIO WEBAPP',
    currentVersion: 'v1.5.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q2 2025',
    latestReleaseDate: 'October 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Web Audio API Visualizer & WebSocket Remote Control',
    phases: [
      {
        id: 'dbw-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Web Audio API Visualizer & EQ Canvas',
        tagline: 'Fast Fourier Transform (FFT) frequency spectrum rendering',
        timeframe: 'Apr 2025 - Jul 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Render 128-band audio frequency visualizer on hardware-accelerated canvas',
          'Implement 10-band parametric equalizer with bass boost and vocal clarity filters',
          'Support local audio file playback and stream input'
        ],
        deliverables: [
          'FFT Web Audio visualizer component',
          'Parametric EQ filter node graph',
          'Dynamic spectrum color themes'
        ],
        benchmarks: [
          { label: 'Canvas Render Latency', value: '1.2ms', delta: 'Negligible' },
          { label: 'FFT Resolution', value: '2048 bins', delta: 'High precision' }
        ],
        milestones: [
          {
            id: 'dbw-m1',
            title: 'Audio Visualizer Canvas Shipped',
            date: 'June 2025',
            description: 'Rendered 128-band real-time audio spectrum at 120 FPS on retina displays.',
            metrics: '1.2ms render loop budget',
            deliverable: 'Audio Canvas Visualizer v1.0',
            status: 'verified',
            commitSha: '3a904e1'
          }
        ]
      },
      {
        id: 'dbw-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Live Vercel Rollout & Discord Bot Bridge',
        tagline: 'Remote control interface for Discord audio daemons',
        timeframe: 'Aug 2025 - Oct 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Deploy live web client at https://dark-beat-v2-web.vercel.app/',
          'Bridge playback commands via WebSocket to live Discord bot instances',
          'Display real-time synchronized track progress and queue management'
        ],
        deliverables: [
          'Live application at https://dark-beat-v2-web.vercel.app/',
          'Real-time queue reordering with drag-and-drop',
          'Discord server selector and volume normalization'
        ],
        benchmarks: [
          { label: 'WebSocket Sync Delay', value: '< 24ms', delta: 'Synchronized' },
          { label: 'Daily Active Users', value: '1,200+', delta: '+200%' }
        ],
        milestones: [
          {
            id: 'dbw-m2',
            title: 'DarkBeat Web Live Deployment',
            date: 'October 2025',
            description: 'Deployed web application allowing Discord users to manage high-fidelity audio streams remotely.',
            metrics: '1,200+ Active Users · < 24ms Sync',
            deliverable: 'Production WebApp v1.5',
            status: 'deployed',
            commitSha: '6c104a9'
          }
        ]
      }
    ]
  },

  'red-lion-ppt': {
    projectId: 'red-lion-ppt',
    projectTitle: 'Red Lion Executive Presentation System',
    category: 'web',
    categoryLabel: 'PRESENTATION PLATFORM',
    currentVersion: 'v1.3.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q2 2025',
    latestReleaseDate: 'November 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Keyboard-Driven Slide Navigation & Kinetic Typography',
    phases: [
      {
        id: 'rl-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Slide Engine & Typography Hierarchy',
        tagline: 'High-contrast typography and fluid keypress orchestration',
        timeframe: 'May 2025 - Aug 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Build pitch-deck presentation engine operating purely via keyboard arrows and spacebar',
          'Incorporate bold red and onyx color accents tailored for executive boardroom displays',
          'Ensure zero transition lag across high-resolution slide transitions'
        ],
        deliverables: [
          'Keypress-driven slide router engine',
          'Kinetic text reveal animations',
          'Presenter speaker notes teleprompter mode'
        ],
        benchmarks: [
          { label: 'Slide Transition Time', value: '180ms', delta: 'Crisp' },
          { label: 'Lighthouse Accessibility', value: '100/100', delta: 'Maximum readability' }
        ],
        milestones: [
          {
            id: 'rl-m1',
            title: 'Presentation Routing Engine Finalized',
            date: 'July 2025',
            description: 'Engineered keyboard slide engine supporting smooth slide decks and presenter notes.',
            metrics: '100/100 Accessibility Score',
            deliverable: 'Slide Engine v1.0',
            status: 'verified',
            commitSha: '4e904b3'
          }
        ]
      },
      {
        id: 'rl-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Live Deployment at https://red-lion-ppt.vercel.app/',
        tagline: 'Production rollout with export to PDF and live presenter mode',
        timeframe: 'Sep 2025 - Nov 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Deploy live executive presentation platform to Vercel',
          'Support 1-click print-to-PDF presentation handouts',
          'Integrate interactive chart widgets and metric milestone counters'
        ],
        deliverables: [
          'Live platform on https://red-lion-ppt.vercel.app/',
          'Interactive SVG metrics and bar charts',
          'Offline caching for presentations without internet connectivity'
        ],
        benchmarks: [
          { label: 'Presentation Uptime', value: '100.0%', delta: 'Rock solid' },
          { label: 'PDF Export Quality', value: '300 DPI Vector', delta: 'Print ready' }
        ],
        milestones: [
          {
            id: 'rl-m2',
            title: 'Red Lion Live Platform Shipped',
            date: 'November 2025',
            description: 'Launched executive slide deck engine with vector PDF export and zero-latency key navigation.',
            metrics: '300 DPI Vector Export · 100% Uptime',
            deliverable: 'Production Presentation Suite v1.3',
            status: 'deployed',
            commitSha: '9b104c2'
          }
        ]
      }
    ]
  },

  'soochi': {
    projectId: 'soochi',
    projectTitle: 'Soochi Minimalist Task Engine',
    category: 'web',
    categoryLabel: 'PRODUCTIVITY & TASKS',
    currentVersion: 'v1.4.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q2 2025',
    latestReleaseDate: 'October 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Local-First Reactive State & Optimistic UI Updates',
    phases: [
      {
        id: 'so-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Local-First Architecture & IndexedDB Sync',
        tagline: 'Zero-latency offline-first state machine with instant UI feedback',
        timeframe: 'May 2025 - Aug 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Store and mutate task hierarchies instantaneously in local storage and IndexedDB',
          'Eliminate network spinners using optimistic UI mutations',
          'Provide keyboard-centric task creation (cmd+enter, j/k navigation)'
        ],
        deliverables: [
          'Local-first task reducer with undo/redo history',
          'Full keyboard navigation shortcuts engine',
          'Dynamic tag filtration and priority matrix'
        ],
        benchmarks: [
          { label: 'Task Creation Latency', value: '0ms (optimistic)', delta: 'Instant' },
          { label: 'Offline Capability', value: '100% functional', delta: 'True local-first' }
        ],
        milestones: [
          {
            id: 'so-m1',
            title: 'Local-First State Core Completed',
            date: 'July 2025',
            description: 'Built zero-latency task management core with instantaneous mutation and undo stack.',
            metrics: '0ms optimistic interaction delay',
            deliverable: 'Local State Engine v1.0',
            status: 'verified',
            commitSha: '1d904a8'
          }
        ]
      },
      {
        id: 'so-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Live Vercel Deployment & PWA Installation',
        tagline: 'Installable Progressive Web App with offline service worker',
        timeframe: 'Sep 2025 - Oct 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Deploy live web application to https://soochi.vercel.app/',
          'Enable PWA installation on iOS and Android home screens',
          'Achieve sub-500ms initial load time with zero heavy bundle bloat'
        ],
        deliverables: [
          'Live application at https://soochi.vercel.app/',
          'PWA manifest and offline caching service worker',
          'Export task archives to JSON and Markdown'
        ],
        benchmarks: [
          { label: 'Bundle Size', value: '84 KB gzipped', delta: 'Ultra lightweight' },
          { label: 'Lighthouse Performance', value: '100/100', delta: 'Maximum speed' }
        ],
        milestones: [
          {
            id: 'so-m2',
            title: 'Soochi Live Release at soochi.vercel.app',
            date: 'October 2025',
            description: 'Released minimalist productivity webapp featuring 84 KB bundle size and full offline capability.',
            metrics: '84 KB Bundle · 100/100 Lighthouse',
            deliverable: 'Production WebApp v1.4',
            status: 'deployed',
            commitSha: '3c104e9'
          }
        ]
      }
    ]
  },

  // ==========================================
  // BACKEND & BOTS (5 Projects)
  // ==========================================
  'darkbeat-v2-web-repo': {
    projectId: 'darkbeat-v2-web-repo',
    projectTitle: 'DarkBeat-V2-Web Platform',
    category: 'backend',
    categoryLabel: 'FULL-STACK AUDIO PORTAL',
    currentVersion: 'v2.0.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q2 2025',
    latestReleaseDate: 'September 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Next.js App Router, Tailwind & WebSocket Daemon Gateway',
    phases: [
      {
        id: 'dbw-repo-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Frontend Web Architecture & Discord OAuth',
        tagline: 'Responsive dark UI and authenticated Discord session verification',
        timeframe: 'Apr 2025 - Jun 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Implement Next.js App Router with React Server Components',
          'Authenticate Discord guilds using secure OAuth2 authorization codes',
          'Render real-time guild music player cards with active track progress'
        ],
        deliverables: [
          'Next.js 14 App Router project setup',
          'Discord OAuth2 authentication flow with JWT cookies',
          'Interactive audio control deck component'
        ],
        benchmarks: [
          { label: 'Initial Server Render', value: '180ms', delta: '-45%' },
          { label: 'OAuth Handshake Time', value: '< 600ms', delta: 'Fast' }
        ],
        milestones: [
          {
            id: 'dbw-repo-m1',
            title: 'OAuth2 Authentication Flow Finalized',
            date: 'May 2025',
            description: 'Completed cryptographic session management for Discord guild managers.',
            metrics: '< 600ms OAuth Handshake',
            deliverable: 'Auth Architecture v1.0',
            status: 'verified',
            commitSha: '7a104c8'
          }
        ]
      },
      {
        id: 'dbw-repo-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'WebSocket Bridge & GitHub Open Source Release',
        tagline: 'Bidirectional sync with DarkBeat audio daemon and repository release',
        timeframe: 'Jul 2025 - Sep 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Connect Next.js server to DarkBeat-V2 audio daemon over encrypted WebSocket',
          'Publish full source code on GitHub at kingplayz1/DarkBeat-V2-Web',
          'Document developer deployment and environment configurations'
        ],
        deliverables: [
          'Public GitHub repository: https://github.com/kingplayz1/DarkBeat-V2-Web',
          'Comprehensive README and Docker container setup',
          '198+ GitHub stars community adoption'
        ],
        benchmarks: [
          { label: 'GitHub Stars', value: '198 ★', delta: 'Active community' },
          { label: 'IPC Sync Latency', value: '< 18ms', delta: 'Instant' }
        ],
        milestones: [
          {
            id: 'dbw-repo-m2',
            title: 'DarkBeat-V2-Web Public Tag v2.0',
            date: 'September 2025',
            description: 'Published production-ready web platform with 198+ GitHub stars and seamless bot connectivity.',
            metrics: '198 Stars · < 18ms Sync Latency',
            deliverable: 'Production Repository Release',
            status: 'deployed',
            commitSha: '9e204b1'
          }
        ]
      }
    ]
  },

  'darkbeat-v2-daemon': {
    projectId: 'darkbeat-v2-daemon',
    projectTitle: 'DarkBeat-V2 Audio Daemon',
    category: 'backend',
    categoryLabel: 'HIGH CONCURRENCY DISCORD BOT',
    currentVersion: 'v2.5.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q1 2024',
    latestReleaseDate: 'October 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Opus Packet Pipeline & Sharded Voice Gateway Hub',
    phases: [
      {
        id: 'dbd-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Voice Pipeline & Opus Codec Architecture',
        tagline: 'Native FFmpeg demuxing and 48kHz Opus streaming buffer',
        timeframe: 'Jan 2024 - Sep 2024',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Eliminate audio stuttering under high Discord gateway packet jitter',
          'Implement native C++ Opus encoder bindings with zero Node.js event loop blocks',
          'Build adaptive ring buffer maintaining 48kHz stereo fidelity'
        ],
        deliverables: [
          'Native Opus encoder wrapper with memory reuse',
          'Decoupled FFmpeg stream demuxer pipeline',
          'Jitter compensation buffer with 20ms packet intervals'
        ],
        benchmarks: [
          { label: 'Voice Packet Jitter', value: '< 2ms', delta: '-80%' },
          { label: 'Audio Packet Loss', value: '0.00%', delta: 'Crystal clear' }
        ],
        milestones: [
          {
            id: 'dbd-m1',
            title: 'Opus 48kHz Audio Pipeline Shipped',
            date: 'June 2024',
            description: 'Achieved flawless 48kHz audio delivery across 100 concurrent guild voice channels.',
            metrics: '0.00% packet loss · < 2ms jitter',
            deliverable: 'Voice Engine Core v1.0',
            status: 'verified',
            commitSha: '2b9104e'
          }
        ]
      },
      {
        id: 'dbd-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Multi-Guild Sharding & GitHub Release',
        tagline: 'Scaling to 250+ concurrent voice connections with 198+ GitHub stars',
        timeframe: 'Oct 2024 - Oct 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Scale voice connections across 250+ Discord server guilds simultaneously',
          'Implement automatic voice channel auto-reconnect on server region migrations',
          'Publish open-source repository at https://github.com/kingplayz1/DarkBeat-V2'
        ],
        deliverables: [
          'Public GitHub repository: https://github.com/kingplayz1/DarkBeat-V2',
          'Distributed Lavalink gateway support',
          'Automated track search engine for YouTube, Spotify, and SoundCloud'
        ],
        benchmarks: [
          { label: 'Concurrent Guilds', value: '250+ guilds', delta: '+400%' },
          { label: 'GitHub Stars', value: '198 ★', delta: 'Community favorite' }
        ],
        milestones: [
          {
            id: 'dbd-m2',
            title: 'DarkBeat-V2 Production Daemon Release',
            date: 'October 2025',
            description: 'Tagged production release with 198 GitHub stars and proven endurance on high-traffic Discord servers.',
            metrics: '250+ Guilds · 198 GitHub Stars',
            deliverable: 'Production Daemon v2.5.0',
            status: 'deployed',
            commitSha: '5c104e2'
          }
        ]
      }
    ]
  },

  'musicgirl-bot': {
    projectId: 'musicgirl-bot',
    projectTitle: 'MUSICGIRL Audio Bot',
    category: 'backend',
    categoryLabel: 'MULTI-SOURCE AUDIO BOT',
    currentVersion: 'v1.8.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q3 2024',
    latestReleaseDate: 'November 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Multi-Source Audio Stream Resolver & Discord Gateway',
    phases: [
      {
        id: 'mg-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Stream Resolvers & Audio Fallback Matrix',
        tagline: 'Multi-source stream fallback across Spotify, YouTube, and direct HTTP',
        timeframe: 'Aug 2024 - Mar 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Resolve tracks seamlessly across multiple streaming providers if an API throttles',
          'Build lightweight audio queue with shuffle, loop, and 24/7 radio modes',
          'Enforce sub-50ms command response times on Discord slash commands'
        ],
        deliverables: [
          'Multi-provider stream resolver pipeline',
          'Fast slash command handler with interaction deferral',
          '24/7 radio channel daemon mode'
        ],
        benchmarks: [
          { label: 'Stream Resolution Delay', value: '240ms', delta: '-60%' },
          { label: 'Slash Command Latency', value: '< 45ms', delta: 'Instant' }
        ],
        milestones: [
          {
            id: 'mg-m1',
            title: 'Multi-Source Fallback Protocol Verified',
            date: 'January 2025',
            description: 'Resolved streaming tracks with automatic fallback in under 240ms with zero playback stalls.',
            metrics: '240ms resolution speed',
            deliverable: 'Stream Resolver Engine v1.0',
            status: 'verified',
            commitSha: '8f9104b'
          }
        ]
      },
      {
        id: 'mg-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'GitHub Open Source Release at kingplayz1/MUSICGIRL-',
        tagline: 'Public repository rollout with 92+ GitHub stars and dockerized setup',
        timeframe: 'Apr 2025 - Nov 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Publish source code to https://github.com/kingplayz1/MUSICGIRL-',
          'Provide 1-command Docker Compose deployment for community server hosts',
          'Implement volume normalization (ReplayGain) across all playlist tracks'
        ],
        deliverables: [
          'Public GitHub repository: https://github.com/kingplayz1/MUSICGIRL-',
          'Docker container configuration with zero external dependencies',
          '92+ GitHub stars community validation'
        ],
        benchmarks: [
          { label: 'GitHub Stars', value: '92 ★', delta: 'Open source' },
          { label: 'Uptime Reliability', value: '99.95%', delta: 'Production grade' }
        ],
        milestones: [
          {
            id: 'mg-m2',
            title: 'MUSICGIRL Production Release',
            date: 'November 2025',
            description: 'Published production repository with ReplayGain audio normalization and 92 GitHub stars.',
            metrics: '92 GitHub Stars · 99.95% Uptime',
            deliverable: 'Production Release v1.8.0',
            status: 'deployed',
            commitSha: '1a104c9'
          }
        ]
      }
    ]
  },

  'dg-status-bot': {
    projectId: 'dg-status-bot',
    projectTitle: 'DG-STATUS-BOT Sentinel',
    category: 'backend',
    categoryLabel: 'INCIDENT SENTINEL BOT',
    currentVersion: 'v2.1.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q4 2024',
    latestReleaseDate: 'December 2025',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Microservice Ping Dispatcher & Auto-Embed Updater',
    phases: [
      {
        id: 'dgs-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Heartbeat Polling Engine & TCP/HTTP Probes',
        tagline: 'Sub-second microservice health checks and SSL certificate expiry monitors',
        timeframe: 'Oct 2024 - May 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Execute non-blocking HTTP GET, TCP ping, and ICMP heartbeat probes every 30 seconds',
          'Detect degraded latency and service degradation before complete server crashes',
          'Verify TLS/SSL certificate expiration thresholds (alerting at 14 days)'
        ],
        deliverables: [
          'Asynchronous multi-protocol probe dispatcher',
          'Dynamic service dependency graph',
          'Rolling latency history ring buffer'
        ],
        benchmarks: [
          { label: 'Probe Cycle Overhead', value: '14ms', delta: 'Negligible' },
          { label: 'False Positive Rate', value: '< 0.01%', delta: 'Multi-check verified' }
        ],
        milestones: [
          {
            id: 'dgs-m1',
            title: 'Multi-Protocol Heartbeat Engine Shipped',
            date: 'March 2025',
            description: 'Monitored 24 endpoints concurrently with 3-strike verification to prevent false alerts.',
            metrics: '< 0.01% false positive rate',
            deliverable: 'Heartbeat Core v1.0',
            status: 'verified',
            commitSha: '6b9104f'
          }
        ]
      },
      {
        id: 'dgs-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'Discord Live Status Embeds & GitHub Release',
        tagline: 'Dynamic message editing and open-source repository release',
        timeframe: 'Jun 2025 - Dec 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Update dedicated Discord announcement channels with live color-coded status embeds',
          'Publish source code to https://github.com/kingplayz1/DG-STATUS-BOT',
          'Achieve 86+ GitHub stars with extensive community usage'
        ],
        deliverables: [
          'Public GitHub repository: https://github.com/kingplayz1/DG-STATUS-BOT',
          'Live embed updater with rate-limit evasion algorithm',
          'Automated incident role mention ping trigger'
        ],
        benchmarks: [
          { label: 'GitHub Stars', value: '86 ★', delta: 'Community verified' },
          { label: 'Incident Alert Delay', value: '< 4.2s', delta: 'Near-instant' }
        ],
        milestones: [
          {
            id: 'dgs-m2',
            title: 'DG-STATUS-BOT Public Tag v2.1.0',
            date: 'December 2025',
            description: 'Released production status bot with 86 stars and proven reliability during real network outages.',
            metrics: '86 GitHub Stars · < 4.2s Alert Delay',
            deliverable: 'Production Bot v2.1.0',
            status: 'deployed',
            commitSha: '9c104a8'
          }
        ]
      }
    ]
  },

  'dg-status-page': {
    projectId: 'dg-status-page',
    projectTitle: 'DG-Status-Page Realtime HUD',
    category: 'backend',
    categoryLabel: 'PUBLIC STATUS DASHBOARD',
    currentVersion: 'v2.0.0',
    lifecycleStatus: 'production',
    overallProgressPct: 100,
    startDate: 'Q1 2025',
    latestReleaseDate: 'January 2026',
    gitBranch: 'main',
    activeContributors: 1,
    architectureType: 'Edge-Synced Status Dashboard & Incident Timeline Feed',
    phases: [
      {
        id: 'dgsp-p1',
        phaseNumber: 1,
        phaseCode: 'PHASE_01',
        name: 'Dashboard Architecture & Historical Uptime Graph',
        tagline: '90-day uptime bars and component group health monitors',
        timeframe: 'Jan 2025 - Jul 2025',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Render high-contrast 90-day historical uptime bars for all registered services',
          'Implement incident timeline logging with investigating, identified, and resolved phases',
          'Ensure the status page remains 100% online even when monitored systems fail completely'
        ],
        deliverables: [
          'Decoupled edge-hosted static status dashboard',
          'Historical 90-day SLA bar chart component',
          'Incident severity timeline renderer'
        ],
        benchmarks: [
          { label: 'Dashboard Load Time', value: '0.6s', delta: 'Super fast' },
          { label: 'Uptime Bar Accuracy', value: '100.0%', delta: 'Microsecond logging' }
        ],
        milestones: [
          {
            id: 'dgsp-m1',
            title: 'Decoupled Status Engine Shipped',
            date: 'May 2025',
            description: 'Architected independent cloud edge deployment ensuring status availability during primary cluster outages.',
            metrics: '0.6s FCP · Independent Edge',
            deliverable: 'Status Engine v1.0',
            status: 'verified',
            commitSha: '3e9104b'
          }
        ]
      },
      {
        id: 'dgsp-p2',
        phaseNumber: 2,
        phaseCode: 'PHASE_02',
        name: 'GitHub Open Source Release at kingplayz1/DG-status-page',
        tagline: 'Public repository release with 78+ GitHub stars and webhook API',
        timeframe: 'Aug 2025 - Jan 2026',
        status: 'completed',
        progressPct: 100,
        objectives: [
          'Publish source code to https://github.com/kingplayz1/DG-status-page',
          'Integrate inbound webhook receiver for DG-STATUS-BOT synchronization',
          'Provide dark/light cyber aesthetic and RSS incident feed'
        ],
        deliverables: [
          'Public GitHub repository: https://github.com/kingplayz1/DG-status-page',
          'Inbound webhook ingestion API route',
          'RSS & JSON feed for external monitoring aggregators'
        ],
        benchmarks: [
          { label: 'GitHub Stars', value: '78 ★', delta: 'Production standard' },
          { label: 'Webhook Ingestion Latency', value: '< 12ms', delta: 'Instant' }
        ],
        milestones: [
          {
            id: 'dgsp-m2',
            title: 'DG-Status-Page Production Release v2.0',
            date: 'January 2026',
            description: 'Published production repository with 78 GitHub stars and automated webhook synchronization.',
            metrics: '78 GitHub Stars · 100% Uptime SLA',
            deliverable: 'Production Repository v2.0',
            status: 'deployed',
            commitSha: '5f104d2'
          }
        ]
      }
    ]
  }
};

export function getProjectPhases(projectId: string): ProjectPhasesDossier | undefined {
  return ALL_PROJECT_PHASES_DATA[projectId];
}
