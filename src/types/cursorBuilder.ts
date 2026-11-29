export type CursorAgentId =
  | 'architect'
  | 'typography'
  | 'builder'
  | 'editor'
  | 'interaction'
  | 'finisher'
  | 'designer'
  | 'content';

export type CursorStatus = 'idle' | 'idle-follow' | 'moving' | 'building' | 'handoff' | 'complete' | 'drawing' | 'placing' | 'welding' | 'polishing' | 'docking' | 'docked';

export interface CursorAgent {
  id: CursorAgentId;
  name: string;
  role: string;
  color: string;
  glowColor: string;
  accentBg: string;
  badge: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  activeTask: string;
  state: CursorStatus;
  toolIcon: string;
  history: { x: number; y: number; time: number }[];
}

export type DesignToolType = 'cursor' | 'crosshair' | 'pen' | 'text' | 'ruler' | 'option-drag';

export interface CursorAgentState {
  id: CursorAgentId;
  name: string;
  collaboratorName?: string;
  role: string;
  color: string;
  badge: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  currentSection: string;
  currentTask: string | null;
  activeTask?: string;
  status: CursorStatus;
  targetElementId?: string;
  toolIcon: string;
  toolType?: DesignToolType;
  history: { x: number; y: number; time: number }[];
  rotation?: number;
  scale?: number;
  vx?: number;
  vy?: number;
  ax?: number;
  ay?: number;
  mass?: number;
  idleAnchor?: { x: number; y: number };
}

export interface SwarmRulerGuide {
  id: string;
  orientation: 'horizontal' | 'vertical';
  coordinate: number;
  label: string;
  color: string;
  alpha: number;
  snapped: boolean;
}

export interface SwarmBoxMarquee {
  id: string;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  color: string;
  label: string;
  alpha: number;
  width?: number;
  height?: number;
  aspectRatio?: string;
}

export interface SwarmPenAnchor {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  progress: number;
}

export interface SwarmOptionClone {
  id: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  width: number;
  height: number;
  color: string;
  progress: number;
}

export interface CursorHandoff {
  id: string;
  fromCursor: CursorAgentId;
  toCursor: CursorAgentId;
  section: string;
  targetElement: string;
  taskDescription: string;
  completed: boolean;
  progress: number;
  pathPoints?: { x: number; y: number }[];
}

export interface EnergyLine {
  id: string;
  pathString: string;
  color: string;
  fromCursor: CursorAgentId;
  toCursor: CursorAgentId;
  progress: number; // 0 to 1
  alpha: number;
  active: boolean;
}

export type RevealType =
  | 'stroke'
  | 'clip'
  | 'text'
  | 'image'
  | 'assembly'
  | 'component'
  | 'glass'
  | 'outline-draw'
  | 'glass-extrude'
  | 'typewriter'
  | 'button-solder'
  | 'image-reveal'
  | 'border-seal'
  | 'box-drag'
  | 'pen-draw'
  | 'ruler-snap'
  | 'option-drag'
  | 'color-polish'
  | 'wireframe-draft'
  | 'glass-seal';

export interface ConstructionTarget {
  elementId: string;
  cursorId: CursorAgentId;
  revealType: RevealType;
  duration?: number;
}

export interface ElementCoordinate {
  id: string;
  x: number; // viewport X
  y: number; // viewport Y
  width: number;
  height: number;
  top: number;
  left: number;
  centerX: number;
  centerY: number;
}

// 8 Canonical Construction Stages + backward-compatible aliases
export type ConstructionStage =
  | 'stage_blueprint'
  | 'stage_layout'
  | 'stage_structure'
  | 'stage_typography'
  | 'stage_refinement'
  | 'stage_interaction'
  | 'stage_verification'
  | 'stage_complete'
  | 'stage01_navbar'
  | 'stage02_hero'
  | 'stage03_about'
  | 'stage04_projects'
  | 'stage05_skills'
  | 'stage06_contact'
  | 'stage07_footer'
  | 'stage_live';

export interface ConstructionParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface ConstructionBoundingBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  label: string;
  progress: number;
  alpha: number;
}

export interface StageInfo {
  id: ConstructionStage;
  stepNumber: number;
  name: string;
  targetSectionId: string;
  leadAgent: CursorAgentId;
  description: string;
}
