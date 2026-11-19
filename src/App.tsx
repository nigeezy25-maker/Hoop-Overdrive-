import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Flame,
  Zap,
  Crosshair,
  Star,
  Volume2,
  VolumeX,
  HelpCircle,
  RotateCcw,
  Shield,
  Lock,
  Sparkles,
  Trophy,
  Play,
  X,
} from 'lucide-react';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

type GemColor = 'RED' | 'BLUE' | 'ORANGE' | 'GREEN' | 'PURPLE';

interface Gem {
  id: string;
  color: GemColor;
  row: number;
  col: number;
  lockedBy?: 'PLAYER' | 'CPU' | null;
  isNew?: boolean;
  isMatched?: boolean;
}

interface FloatingText {
  id: string;
  row: number;
  col: number;
  text: string;
  subtext?: string;
  color: string;
}

interface GridLaserBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

interface GridSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
}

interface GridShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

type TurnOwner = 'PLAYER' | 'CPU';

type CourtActionType =
  | 'IDLE'
  | 'DRIBBLE_SETUP'
  | 'JUMPSHOT_2PT'
  | 'DRIVE_LAYUP'
  | 'METEOR_DUNK'
  | 'DEEP_3PT'
  | 'SHOT_CONTEST'
  | 'STEAL_ATTEMPT'
  | 'BLOCK_SHIELD'
  | 'PERIMETER_LOCK'
  | 'ZONE_CHARGE';

type AnimePoseType =
  | 'CROUCH_DRIBBLE'
  | 'FADEAWAY_JUMPER'
  | 'WINDMILL_DUNK'
  | 'SNATCH_BLOCK'
  | 'LOCKDOWN_DEFENSE';

type SlashSpriteKey = 'idle' | 'defense' | 'drive' | 'shoot' | 'dunk' | 'block' | 'steal';

type FighterId = 'SLASH' | 'AKIRA' | 'MIA' | 'JASON' | 'BLAZE' | 'KAITO' | 'TITAN';

interface FighterStats {
  layup: number;
  offense: number;
  defense: number;
  handles: number;
}

interface FighterProfile {
  id: FighterId;
  name: string;
  shortName: string;
  number: string;
  archetype: string;
  auraHex: string;
  accentHex: string;
  auraRgba: string;
  accentRgba: string;
  afterimageStops: [string, string, string];
  zoneTitle: string;
  zoneSubtitle: string;
  signatureMove: string;
  passiveTrait: string;
  stats: FighterStats;
  hasSpriteStrips: boolean;
}

const FIGHTER_CONFIG: Record<FighterId, FighterProfile> = {
  SLASH: {
    id: 'SLASH',
    name: 'SLASH #01',
    shortName: 'SLASH',
    number: '01',
    archetype: 'ELECTRIC SLASHER',
    auraHex: '#00F0FF',
    accentHex: '#38BDF8',
    auraRgba: 'rgba(0, 240, 255, 0.65)',
    accentRgba: 'rgba(56, 189, 248, 0.28)',
    afterimageStops: ['#E0F2FE', '#00F0FF', '#0284C7'],
    zoneTitle: 'SLASH // METEOR OVERDRIVE!',
    zoneSubtitle: '100% SHOT ACCURACY · UNBLOCKABLE +1 PT',
    signatureMove: 'Meteor Overdrive Dunk',
    passiveTrait: 'Electric First Step (+15% Drive Hype)',
    stats: { layup: 94, offense: 93, defense: 88, handles: 95 },
    hasSpriteStrips: true,
  },
  AKIRA: {
    id: 'AKIRA',
    name: 'AKIRA #11',
    shortName: 'AKIRA',
    number: '11',
    archetype: 'THUNDERFLASH RIVAL',
    auraHex: '#FFE600',
    accentHex: '#00F0FF',
    auraRgba: 'rgba(255, 230, 0, 0.65)',
    accentRgba: 'rgba(0, 240, 255, 0.32)',
    afterimageStops: ['#FEF9C3', '#FFE600', '#00F0FF'],
    zoneTitle: 'AKIRA #11 // THUNDERFLASH ZONE!',
    zoneSubtitle: 'LIGHTNING DRIVE · 100% ACCURACY +1 PT',
    signatureMove: 'Thunderflash Tomahawk',
    passiveTrait: 'Volt Reflexes (+15% Steal & Drive Speed)',
    stats: { layup: 92, offense: 95, defense: 91, handles: 96 },
    hasSpriteStrips: true,
  },
  MIA: {
    id: 'MIA',
    name: 'MIA #03',
    shortName: 'MIA',
    number: '03',
    archetype: 'NEON VALKYRIE SNIPER',
    auraHex: '#FF2E93',
    accentHex: '#D946EF',
    auraRgba: 'rgba(255, 46, 147, 0.65)',
    accentRgba: 'rgba(217, 70, 239, 0.32)',
    afterimageStops: ['#FCE7F3', '#FF2E93', '#C026D3'],
    zoneTitle: 'MIA #03 // PHANTOM VALKYRIE ZONE!',
    zoneSubtitle: 'MAGENTA DEADEYE · 100% ACCURACY +1 PT',
    signatureMove: 'Phantom Valkyrie Floater',
    passiveTrait: 'Deadeye Range (+15% Perimeter Touch)',
    stats: { layup: 90, offense: 96, defense: 89, handles: 94 },
    hasSpriteStrips: true,
  },
  JASON: {
    id: 'JASON',
    name: 'JASON #23',
    shortName: 'JASON',
    number: '23',
    archetype: 'ALL-AROUND STREET LEGEND',
    auraHex: '#DC143C',
    accentHex: '#FF2400',
    auraRgba: 'rgba(220, 20, 60, 0.72)',
    accentRgba: 'rgba(255, 36, 0, 0.36)',
    afterimageStops: ['#FFE4E6', '#FF2400', '#DC143C'],
    zoneTitle: 'JASON // REDLINE JELLY OVERDRIVE!',
    zoneSubtitle: 'ELITE JELLY PACKAGE · 100% ACCURACY +1 PT',
    signatureMove: 'Redline Jelly (Ignores Interior Contests + Bonus Zone Hype)',
    passiveTrait: 'Elite Jelly Package (+25% Layup & Finishing · +15% Interior Touch)',
    stats: { layup: 99, offense: 92, defense: 90, handles: 91 },
    hasSpriteStrips: true,
  },
  BLAZE: {
    id: 'BLAZE',
    name: 'BLAZE #09',
    shortName: 'BLAZE',
    number: '09',
    archetype: 'SOLAR IGNITION WING',
    auraHex: '#FF6B00',
    accentHex: '#FACC15',
    auraRgba: 'rgba(255, 107, 0, 0.65)',
    accentRgba: 'rgba(250, 204, 21, 0.28)',
    afterimageStops: ['#FFEDD5', '#FF6B00', '#DC2626'],
    zoneTitle: 'BLAZE #09 // SOLAR FLARE ZONE!',
    zoneSubtitle: 'IGNITION SLAM · 100% ACCURACY +1 PT',
    signatureMove: 'Solar Flare Slam',
    passiveTrait: 'Ignition Streak (+10% Heat Check)',
    stats: { layup: 88, offense: 93, defense: 86, handles: 89 },
    hasSpriteStrips: false,
  },
  KAITO: {
    id: 'KAITO',
    name: 'KAITO #07',
    shortName: 'KAITO',
    number: '07',
    archetype: 'EMERALD LOCKDOWN GUARD',
    auraHex: '#10B981',
    accentHex: '#34D399',
    auraRgba: 'rgba(16, 185, 129, 0.65)',
    accentRgba: 'rgba(52, 211, 153, 0.28)',
    afterimageStops: ['#D1FAE5', '#10B981', '#047857'],
    zoneTitle: 'KAITO #07 // EMERALD PHANTOM ZONE!',
    zoneSubtitle: 'PERIMETER LOCK · 100% ACCURACY +1 PT',
    signatureMove: 'Emerald Clamp Press',
    passiveTrait: 'Perimeter Fortress (+15% Contest Lock)',
    stats: { layup: 86, offense: 88, defense: 96, handles: 92 },
    hasSpriteStrips: false,
  },
  TITAN: {
    id: 'TITAN',
    name: 'TITAN #99',
    shortName: 'TITAN',
    number: '99',
    archetype: 'GRAVITY RIM ENFORCER',
    auraHex: '#A855F7',
    accentHex: '#F43F5E',
    auraRgba: 'rgba(168, 85, 247, 0.65)',
    accentRgba: 'rgba(244, 63, 94, 0.28)',
    afterimageStops: ['#F3E8FF', '#A855F7', '#7E22CE'],
    zoneTitle: 'TITAN #99 // GRAVITY CRUSH ZONE!',
    zoneSubtitle: 'IRON PAINT SLAM · 100% ACCURACY +1 PT',
    signatureMove: 'Gravity Crush Dunk',
    passiveTrait: 'Iron Rim Protector (+15% Paint Presence)',
    stats: { layup: 89, offense: 91, defense: 95, handles: 84 },
    hasSpriteStrips: false,
  },
};

const FIGHTER_ROSTER: FighterProfile[] = [
  FIGHTER_CONFIG.SLASH,
  FIGHTER_CONFIG.AKIRA,
  FIGHTER_CONFIG.MIA,
  FIGHTER_CONFIG.JASON,
  FIGHTER_CONFIG.BLAZE,
  FIGHTER_CONFIG.KAITO,
  FIGHTER_CONFIG.TITAN,
];

interface ProcessedSlashSprite {
  canvas: HTMLCanvasElement;
  cyanCanvas: HTMLCanvasElement;
  impactCanvas: HTMLCanvasElement;
  width: number;
  height: number;
  aspect: number;
  anchorX: number;
  anchorY: number;
  anchorRatioX: number;
  anchorRatioY: number;
  heightScale: number;
}

interface ProcessedSlashStrip {
  frames: [ProcessedSlashSprite, ProcessedSlashSprite, ProcessedSlashSprite];
}

interface SlashSpritesBundle {
  idle?: ProcessedSlashStrip;
  defense?: ProcessedSlashStrip;
  drive?: ProcessedSlashStrip;
  shoot?: ProcessedSlashStrip;
  dunk?: ProcessedSlashStrip;
  block?: ProcessedSlashStrip;
  steal?: ProcessedSlashStrip;
  zoneBanner?: HTMLImageElement;
  loaded: boolean;
}

type FighterSpritesRegistry = Record<'SLASH' | 'AKIRA' | 'MIA' | 'JASON', SlashSpritesBundle>;

interface ZoneBannerSlideState {
  active: boolean;
  fighterId: FighterId;
  startTime: number;
  duration: number; // 900ms (0.9s)
  title: string;
  subtitle: string;
}

interface AthletePoseSnapshot {
  x: number;
  y: number;
  jump: number;
  pose: AnimePoseType;
  phase: number;
  slashKey?: SlashSpriteKey;
  slashFrame?: 0 | 1 | 2;
  tilt?: number;
  flipX?: boolean;
  scaleX?: number;
  scaleY?: number;
}

// Offscreen <canvas> Chroma-Key & Auto-Anchor Processor for a single frame canvas:
// 1. Converts near-white background pixels (r > 238 && g > 238 && b > 238) to alpha = 0
// 2. Feathers anti-aliased light edges and trims transparent margins
// 3. Scans non-transparent pixels to compute the frame's exact bottom-center foot anchor (anchorX, anchorY)
// 4. Builds character-specific aura afterimage silhouette canvas + B&W impact silhouette canvas.
function processChromaKeyFrameCanvas(
  rawCanvas: HTMLCanvasElement,
  afterimageStops: [string, string, string] = ['#E0F2FE', '#00F0FF', '#0284C7']
): ProcessedSlashSprite {
  const srcW = rawCanvas.width;
  const srcH = rawCanvas.height;
  const rawCtx = rawCanvas.getContext('2d')!;

  const imgData = rawCtx.getImageData(0, 0, srcW, srcH);
  const data = imgData.data;

  let minX = srcW;
  let minY = srcH;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < srcH; y++) {
    for (let x = 0; x < srcW; x++) {
      const idx = (y * srcW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      // Required Chroma Key: near-white background pixels -> alpha = 0
      if (r > 238 && g > 238 && b > 238) {
        data[idx + 3] = 0;
      } else if (
        r > 218 &&
        g > 218 &&
        b > 218 &&
        Math.max(r, g, b) - Math.min(r, g, b) < 18
      ) {
        // Feather neutral anti-aliased edge pixels so zero white fringe remains over dark court
        const minChannel = Math.min(r, g, b);
        const featheredAlpha = Math.max(
          0,
          Math.min(255, Math.round(((238 - minChannel) / 20) * 255))
        );
        data[idx + 3] = featheredAlpha;
      }

      if (data[idx + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  rawCtx.putImageData(imgData, 0, 0);

  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = srcW - 1;
    maxY = srcH - 1;
  }

  const trimW = maxX - minX + 1;
  const trimH = maxY - minY + 1;

  // Scan non-transparent pixels in the lower-body / sneaker stance region + core torso
  // to compute the exact bottom-center foot anchor (anchorX, anchorY) so outstretched arms/balls
  // never shift or jitter the character's stance between frames 0, 1, and 2.
  const footBandStartY = Math.max(minY, maxY - Math.max(8, Math.floor(trimH * 0.25)));
  const soleBandStartY = Math.max(minY, maxY - Math.max(4, Math.floor(trimH * 0.12)));
  let footWeightedSumX = 0;
  let footWeightTotal = 0;
  let soleMinX = maxX;
  let soleMaxX = minX;
  let soleCount = 0;

  for (let y = footBandStartY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const alpha = data[(y * srcW + x) * 4 + 3];
      if (alpha > 40) {
        footWeightedSumX += x * alpha;
        footWeightTotal += alpha;
        if (y >= soleBandStartY) {
          if (x < soleMinX) soleMinX = x;
          if (x > soleMaxX) soleMaxX = x;
          soleCount += 1;
        }
      }
    }
  }

  const bboxCenterX = (minX + maxX) * 0.5;
  const lowerStanceCentroidX =
    footWeightTotal > 0 ? footWeightedSumX / footWeightTotal : bboxCenterX;
  const soleMidpointX =
    soleCount > 12 ? (soleMinX + soleMaxX) * 0.5 : lowerStanceCentroidX;
  // Blend lower-stance centroid and sneaker sole midpoint for rock-solid foot anchoring
  const rawAnchorX = lowerStanceCentroidX * 0.55 + soleMidpointX * 0.45;
  const anchorX = Math.max(
    trimW * 0.22,
    Math.min(trimW * 0.78, rawAnchorX - minX)
  );
  const anchorY = trimH; // Bottom-most non-transparent sneaker pixel sits at y = trimH

  // 1. Main Trimmed Cutout Canvas
  const canvas = document.createElement('canvas');
  canvas.width = trimW;
  canvas.height = trimH;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(rawCanvas, minX, minY, trimW, trimH, 0, 0, trimW, trimH);

  // 2. Character Aura Afterimage Silhouette Canvas
  const cyanCanvas = document.createElement('canvas');
  cyanCanvas.width = trimW;
  cyanCanvas.height = trimH;
  const cyanCtx = cyanCanvas.getContext('2d')!;
  cyanCtx.drawImage(canvas, 0, 0);
  cyanCtx.globalCompositeOperation = 'source-in';
  const cyanGrad = cyanCtx.createLinearGradient(0, 0, 0, trimH);
  cyanGrad.addColorStop(0, afterimageStops[0]);
  cyanGrad.addColorStop(0.4, afterimageStops[1]);
  cyanGrad.addColorStop(1, afterimageStops[2]);
  cyanCtx.fillStyle = cyanGrad;
  cyanCtx.fillRect(0, 0, trimW, trimH);

  // 3. High-Contrast Manga Impact Frame Silhouette Canvas
  const impactCanvas = document.createElement('canvas');
  impactCanvas.width = trimW;
  impactCanvas.height = trimH;
  const impactCtx = impactCanvas.getContext('2d')!;
  impactCtx.drawImage(canvas, 0, 0);
  impactCtx.globalCompositeOperation = 'source-in';
  impactCtx.fillStyle = '#020617';
  impactCtx.fillRect(0, 0, trimW, trimH);

  return {
    canvas,
    cyanCanvas,
    impactCanvas,
    width: trimW,
    height: trimH,
    aspect: trimW / Math.max(1, trimH),
    anchorX,
    anchorY,
    anchorRatioX: anchorX / Math.max(1, trimW),
    anchorRatioY: anchorY / Math.max(1, trimH),
    heightScale: 1,
  };
}

// Slices a 3-Frame Horizontal Sprite Sheet (Frame 0 = Wind-Up, Frame 1 = Peak Action, Frame 2 = Follow-Through)
// into 3 equal-width frames (frameWidth = img.naturalWidth / 3, frameHeight = img.naturalHeight),
// runs the offscreen <canvas> chroma-key pass, and computes per-frame bottom-center foot anchors (anchorX, anchorY).
function processChromaKeySpriteStrip(
  img: HTMLImageElement,
  afterimageStops: [string, string, string] = ['#E0F2FE', '#00F0FF', '#0284C7']
): ProcessedSlashStrip {
  const srcW = img.naturalWidth || img.width || 1536;
  const srcH = img.naturalHeight || img.height || 640;

  // If a single-frame fallback image is ever loaded, replicate it across the 3 frames
  if (srcW < srcH * 1.35) {
    const singleCanvas = document.createElement('canvas');
    singleCanvas.width = srcW;
    singleCanvas.height = srcH;
    singleCanvas.getContext('2d')!.drawImage(img, 0, 0, srcW, srcH);
    const singleProcessed = processChromaKeyFrameCanvas(singleCanvas, afterimageStops);
    return {
      frames: [singleProcessed, singleProcessed, singleProcessed],
    };
  }

  const cellW = Math.floor(srcW / 3);
  const processedFrames: ProcessedSlashSprite[] = [];

  for (let i = 0; i < 3; i++) {
    const sx = i * cellW;
    const sw = i === 2 ? srcW - sx : cellW;
    // Trim 2px inner horizontal seam guard so adjacent frames never bleed into each other
    const guardX = i > 0 ? 2 : 0;
    const guardW = Math.max(1, sw - (i < 2 ? 2 : 0) - guardX);

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = guardW;
    sliceCanvas.height = srcH;
    const sliceCtx = sliceCanvas.getContext('2d')!;
    sliceCtx.drawImage(img, sx + guardX, 0, guardW, srcH, 0, 0, guardW, srcH);

    processedFrames.push(processChromaKeyFrameCanvas(sliceCanvas, afterimageStops));
  }

  // Normalize relative frame height scale against the strip's median frame height
  // so a high raised arm in Frame 1 or deep crouch in Frame 0 never shrinks/stretches the character's torso
  const sortedHeights = [...processedFrames.map((f) => f.height)].sort((a, b) => a - b);
  const medianHeight = Math.max(1, sortedHeights[1] || sortedHeights[0] || srcH);
  for (const frame of processedFrames) {
    frame.heightScale = Math.max(0.92, Math.min(1.1, frame.height / medianHeight));
  }

  return {
    frames: [processedFrames[0], processedFrames[1], processedFrames[2]],
  };
}

interface BallTrailPoint {
  x: number;
  y: number;
  angle: number;
}

interface CourtAnimationState {
  active: boolean;
  startTime: number;
  effectiveElapsedMs: number;
  hitStopUntil: number;
  hitStopTriggered?: boolean;
  frame1DunkImpactTriggered?: boolean;
  frame1StealSparkTriggered?: boolean;
  ballReleaseX?: number;
  ballReleaseY?: number;
  ballRotation: number;
  ballTrailHistory: BallTrailPoint[];
  actor: TurnOwner;
  actionType: CourtActionType;
  progress: number; // 0 to 1
  accuracy: number;
  isScored: boolean;
  isBlocked: boolean;
  isStolen: boolean;
  isUnblockable: boolean;
  isZoneShot: boolean;
  pointsAwarded: number;
  calloutText: string;
  calloutSub: string;
  calloutColor: string;
  speedLines: boolean;
  showCutIn: boolean;
  cameraZoom: number;
  cameraTargetX: number; // 0 to 1 normalized
  cameraTargetY: number; // 0 to 1 normalized
  shakeIntensity: number;
  backboardVibration: number;
  impactFrameUntil: number; // performance.now() timestamp for 120ms B&W/Neon flash
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface CollectedMatchInfo {
  color: GemColor;
  length: number;
  isLOrT: boolean;
  centerRow: number;
  centerCol: number;
}

const GRID_SIZE = 7;
const WINNING_SCORE = 15;
const MAX_SHOT_CLOCK = 3;

const GEM_COLORS: GemColor[] = ['RED', 'BLUE', 'ORANGE', 'GREEN', 'PURPLE'];

const GEM_CONFIG: Record<
  GemColor,
  {
    name: string;
    offenseLabel: string;
    defenseLabel: string;
    accentHex: string;
    secondaryHex: string;
    glowRgba: string;
  }
> = {
  RED: {
    name: '2PT Basketball',
    offenseLabel: '2PT Jump Shot',
    defenseLabel: 'Shot Contest (-25%)',
    accentHex: '#FF5500',
    secondaryHex: '#FF1E56',
    glowRgba: 'rgba(255, 85, 0, 0.55)',
  },
  BLUE: {
    name: 'Volt Sneaker',
    offenseLabel: 'Drive Layup (+15% Zone)',
    defenseLabel: 'Steal Attempt',
    accentHex: '#00F0FF',
    secondaryHex: '#0284C7',
    glowRgba: 'rgba(0, 240, 255, 0.55)',
  },
  ORANGE: {
    name: 'Meteor Crown Rim',
    offenseLabel: 'Power Dunk',
    defenseLabel: 'Block Shield (Swat)',
    accentHex: '#FFB800',
    secondaryHex: '#FF1E56',
    glowRgba: 'rgba(255, 184, 0, 0.55)',
  },
  GREEN: {
    name: '3PT Plasma Orb',
    offenseLabel: 'Deep 3-Pointer',
    defenseLabel: 'Lock 3 Rival Gems',
    accentHex: '#10B981',
    secondaryHex: '#34D399',
    glowRgba: 'rgba(16, 185, 129, 0.55)',
  },
  PURPLE: {
    name: 'Zone Star Crystal',
    offenseLabel: 'Charge Zone Meter',
    defenseLabel: 'Charge Zone Meter',
    accentHex: '#E879F9',
    secondaryHex: '#A855F7',
    glowRgba: 'rgba(217, 70, 239, 0.55)',
  },
};

// ============================================================================
// WEB AUDIO SYNTHESIZER (Zero External Assets)
// ============================================================================

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playSwap() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  playInvalid() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.setValueAtTime(120, ctx.currentTime + 0.07);
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  playMatch(comboLevel: number = 1, matchLength: number = 3) {
    const ctx = this.getContext();
    if (!ctx) return;
    const baseFreq = 400 + (comboLevel - 1) * 95 + (matchLength - 3) * 70;
    const notes = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 3 ? 'sine' : 'triangle';
      const startTime = ctx.currentTime + idx * 0.04;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.008, startTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.18);
    });
  }

  playSneakerSqueak() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(2500, now);
    osc.frequency.exponentialRampToValueAtTime(3300, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(1850, now + 0.11);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playSwish() {
    const ctx = this.getContext();
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 0.28;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(920, ctx.currentTime + 0.25);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.27);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    const osc = ctx.createOscillator();
    const cGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime + 0.05);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.13);
    cGain.gain.setValueAtTime(0.15, ctx.currentTime + 0.05);
    cGain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.35);
    osc.connect(cGain);
    cGain.connect(ctx.destination);
    osc.start(ctx.currentTime + 0.05);
    osc.stop(ctx.currentTime + 0.35);
  }

  playDunkSlam() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(34, ctx.currentTime + 0.34);
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
    this.playSwish();
  }

  playRimClank() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc2.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.14);
    osc2.frequency.setValueAtTime(670, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(310, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.008, ctx.currentTime + 0.16);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc2.start();
    osc.stop(ctx.currentTime + 0.16);
    osc2.stop(ctx.currentTime + 0.16);
  }

  playBlockSwat() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  }

  playZoneActivate() {
    const ctx = this.getContext();
    if (!ctx) return;
    const freqs = [261.63, 329.63, 392.0, 523.25, 659.25];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = ctx.currentTime + i * 0.045;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.005, t + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  playBuzzer() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, ctx.currentTime);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  }
}

const sfx = new SoundEngine();

// ============================================================================
// CUSTOM 3D-SHADED ANIME ARCADE GEM TOKENS (ZERO FLAT BOXES!)
// ============================================================================

function ArcadeGemToken({
  color,
  className = 'w-full h-full',
}: {
  color: GemColor;
  className?: string;
}) {
  switch (color) {
    case 'RED':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <radialGradient id="bballGrad" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#FFF7ED" />
              <stop offset="18%" stopColor="#FB923C" />
              <stop offset="55%" stopColor="#EA580C" />
              <stop offset="85%" stopColor="#9A3412" />
              <stop offset="100%" stopColor="#431407" />
            </radialGradient>
            <radialGradient id="bballFireGlow" cx="50%" cy="50%" r="50%">
              <stop offset="60%" stopColor="#FF5500" stopOpacity="0" />
              <stop offset="90%" stopColor="#FF1E56" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FF9E00" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="30" fill="url(#bballFireGlow)" />
          <path
            d="M14 20C11 14 16 8 19 12C18 7 25 4 27 10M48 18C52 13 48 7 44 12"
            stroke="#FF9E00"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          <ellipse cx="32" cy="57" rx="18" ry="4" fill="rgba(0,0,0,0.55)" />
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="url(#bballGrad)"
            stroke="#FED7AA"
            strokeWidth="1.5"
          />
          <path
            d="M9.5 32H54.5M32 9.5V54.5"
            stroke="#1C1917"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M15.5 16C24 23 24 41 15.5 48M48.5 16C40 23 40 41 48.5 48"
            stroke="#1C1917"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse
            cx="23"
            cy="20"
            rx="7"
            ry="3.5"
            transform="rotate(-28 23 20)"
            fill="rgba(255,255,255,0.55)"
          />
          <circle cx="17" cy="26" r="1.8" fill="rgba(255,255,255,0.45)" />
        </svg>
      );

    case 'GREEN':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <radialGradient id="orb3ptGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="25%" stopColor="#34D399" />
              <stop offset="65%" stopColor="#059669" />
              <stop offset="100%" stopColor="#022C22" />
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="18" ry="4" fill="rgba(0,0,0,0.55)" />
          <circle
            cx="32"
            cy="32"
            r="26"
            stroke="#6EE7B7"
            strokeWidth="2"
            strokeDasharray="10 5"
            opacity="0.85"
          />
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="url(#orb3ptGrad)"
            stroke="#A7F3D0"
            strokeWidth="1.8"
          />
          <path
            d="M32 6V13M32 51V58M6 32H13M51 32H58"
            stroke="#A7F3D0"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse
            cx="24"
            cy="19"
            rx="8"
            ry="3.5"
            transform="rotate(-22 24 19)"
            fill="rgba(255,255,255,0.5)"
          />
          <g transform="rotate(-8 32 34)">
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fill="#022C22"
              stroke="#022C22"
              strokeWidth="3.5"
              fontFamily="'Barlow Condensed', sans-serif"
              fontWeight="900"
              fontStyle="italic"
              fontSize="19"
            >
              3PT
            </text>
            <text
              x="32"
              y="37"
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily="'Barlow Condensed', sans-serif"
              fontWeight="900"
              fontStyle="italic"
              fontSize="19"
            >
              3PT
            </text>
          </g>
        </svg>
      );

    case 'BLUE':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <radialGradient id="voltOrbGrad" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="28%" stopColor="#22D3EE" />
              <stop offset="68%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#082F49" />
            </radialGradient>
            <linearGradient
              id="sneakerBody"
              x1="14"
              y1="20"
              x2="50"
              y2="46"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="18" ry="4" fill="rgba(0,0,0,0.55)" />
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="url(#voltOrbGrad)"
            stroke="#A5F3FC"
            strokeWidth="1.8"
          />
          <path
            d="M11 24H21M9 31H18M12 38H20"
            stroke="#CFFAFE"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <g transform="translate(2, 1)">
            <path
              d="M22 25L12 17L25 19L17 12L31 18Z"
              fill="#FDE047"
              stroke="#082F49"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M22 18H33L35 28L48 33C50 34 51 36 51 39H18V22C18 19.5 19.5 18 22 18Z"
              fill="url(#sneakerBody)"
              stroke="#082F49"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M23 29L35 34L45 34"
              stroke="#0284C7"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M33 21H37M34 25H38"
              stroke="#082F49"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M17 39H51.5C52 42 50 43.5 48 43.5H18C16.5 43.5 16 41 17 39Z"
              fill="#00F0FF"
              stroke="#082F49"
              strokeWidth="1.8"
            />
          </g>
          <ellipse
            cx="23"
            cy="17"
            rx="7"
            ry="2.8"
            transform="rotate(-24 23 17)"
            fill="rgba(255,255,255,0.55)"
          />
        </svg>
      );

    case 'ORANGE':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <radialGradient id="dunkCrownGrad" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="30%" stopColor="#F97316" />
              <stop offset="70%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#450A0A" />
            </radialGradient>
            <linearGradient
              id="goldCrown"
              x1="16"
              y1="14"
              x2="48"
              y2="36"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="18" ry="4" fill="rgba(0,0,0,0.55)" />
          <circle
            cx="32"
            cy="32"
            r="25"
            stroke="#FDE047"
            strokeWidth="1.6"
            strokeDasharray="4 6"
          />
          <circle
            cx="32"
            cy="32"
            r="22.5"
            fill="url(#dunkCrownGrad)"
            stroke="#FDE047"
            strokeWidth="2"
          />
          <path
            d="M17 31L20 18L27 25L32 15L37 25L44 18L47 31H17Z"
            fill="url(#goldCrown)"
            stroke="#450A0A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M21 35L24 47M32 36V48M43 35L40 47M22 41H42"
            stroke="#FEF08A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse
            cx="32"
            cy="34"
            rx="15"
            ry="3.5"
            fill="#EA580C"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <ellipse
            cx="23"
            cy="18"
            rx="6.5"
            ry="2.5"
            transform="rotate(-25 23 18)"
            fill="rgba(255,255,255,0.55)"
          />
        </svg>
      );

    case 'PURPLE':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className}>
          <defs>
            <radialGradient id="zoneCrystalGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FDF4FF" />
              <stop offset="28%" stopColor="#E879F9" />
              <stop offset="65%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#3B0764" />
            </radialGradient>
            <linearGradient
              id="starFacet"
              x1="12"
              y1="12"
              x2="52"
              y2="52"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#F0ABFC" />
              <stop offset="100%" stopColor="#C026D3" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="17" ry="4" fill="rgba(0,0,0,0.55)" />
          <path
            d="M12 18L18 22L14 27M52 18L46 23L50 28M16 48L22 44M48 48L42 43"
            stroke="#F0ABFC"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <polygon
            points="32,8 49,15 56,32 49,49 32,56 15,49 8,32 15,15"
            fill="url(#zoneCrystalGrad)"
            stroke="#F5D0FE"
            strokeWidth="1.8"
          />
          <path
            d="M32 11L37.5 26.5L53 32L37.5 37.5L32 53L26.5 37.5L11 32L26.5 26.5L32 11Z"
            fill="url(#starFacet)"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="4.5" fill="#FFFFFF" />
          <ellipse
            cx="24"
            cy="19"
            rx="5.5"
            ry="2.2"
            transform="rotate(-30 24 19)"
            fill="rgba(255,255,255,0.65)"
          />
        </svg>
      );
  }
}

// ============================================================================
// BOARD GENERATION & MATCH-3 LOGIC HELPERS
// ============================================================================

let gemCounter = 0;
function nextGemId(): string {
  gemCounter += 1;
  return `gem_${Date.now()}_${gemCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

function randomGemColor(): GemColor {
  return GEM_COLORS[Math.floor(Math.random() * GEM_COLORS.length)];
}

interface MatchGroup {
  color: GemColor;
  positions: { row: number; col: number }[];
  isLOrTShape: boolean;
}

function findMatches(board: Gem[][]): MatchGroup[] {
  const horizMatches: { color: GemColor; cells: { row: number; col: number }[] }[] = [];
  const vertMatches: { color: GemColor; cells: { row: number; col: number }[] }[] = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    let run: { row: number; col: number }[] = [{ row: r, col: 0 }];
    for (let c = 1; c < GRID_SIZE; c++) {
      if (board[r][c].color === board[r][c - 1].color) {
        run.push({ row: r, col: c });
      } else {
        if (run.length >= 3) {
          horizMatches.push({ color: board[r][c - 1].color, cells: [...run] });
        }
        run = [{ row: r, col: c }];
      }
    }
    if (run.length >= 3) {
      horizMatches.push({ color: board[r][GRID_SIZE - 1].color, cells: [...run] });
    }
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    let run: { row: number; col: number }[] = [{ row: 0, col: c }];
    for (let r = 1; r < GRID_SIZE; r++) {
      if (board[r][c].color === board[r - 1][c].color) {
        run.push({ row: r, col: c });
      } else {
        if (run.length >= 3) {
          vertMatches.push({ color: board[r - 1][c].color, cells: [...run] });
        }
        run = [{ row: r, col: c }];
      }
    }
    if (run.length >= 3) {
      vertMatches.push({ color: board[GRID_SIZE - 1][c].color, cells: [...run] });
    }
  }

  const allRuns = [
    ...horizMatches.map((m) => ({ ...m, dir: 'H' as const })),
    ...vertMatches.map((m) => ({ ...m, dir: 'V' as const })),
  ];

  const visited = new Array(allRuns.length).fill(false);
  const groups: MatchGroup[] = [];

  for (let i = 0; i < allRuns.length; i++) {
    if (visited[i]) continue;
    visited[i] = true;
    const color = allRuns[i].color;
    const cellMap = new Map<string, { row: number; col: number }>();
    let hasH = allRuns[i].dir === 'H';
    let hasV = allRuns[i].dir === 'V';

    const queue = [i];
    while (queue.length > 0) {
      const currIdx = queue.shift()!;
      const currRun = allRuns[currIdx];
      if (currRun.dir === 'H') hasH = true;
      if (currRun.dir === 'V') hasV = true;

      for (const cell of currRun.cells) {
        cellMap.set(`${cell.row},${cell.col}`, cell);
      }

      for (let j = 0; j < allRuns.length; j++) {
        if (visited[j] || allRuns[j].color !== color) continue;
        const sharesCell = allRuns[j].cells.some((c) => cellMap.has(`${c.row},${c.col}`));
        if (sharesCell) {
          visited[j] = true;
          queue.push(j);
        }
      }
    }

    groups.push({
      color,
      positions: Array.from(cellMap.values()),
      isLOrTShape: hasH && hasV,
    });
  }

  return groups;
}

function cloneBoard(board: Gem[][]): Gem[][] {
  return board.map((row) => row.map((g) => ({ ...g })));
}

interface ValidMove {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  maxMatchSize: number;
  primaryColor: GemColor;
  isLOrT: boolean;
}

function findAllValidMoves(board: Gem[][], actor: TurnOwner): ValidMove[] {
  const moves: ValidMove[] = [];
  const dirs = [
    [0, 1],
    [1, 0],
  ];

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (board[r]?.[c]?.lockedBy === actor) continue;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < GRID_SIZE && nc < GRID_SIZE) {
          if (board[nr]?.[nc]?.lockedBy === actor) continue;
          const testBoard = cloneBoard(board);
          const temp = testBoard[r][c];
          testBoard[r][c] = testBoard[nr][nc];
          testBoard[nr][nc] = temp;

          const matches = findMatches(testBoard);
          if (matches.length > 0) {
            let bestGroup = matches[0];
            for (const m of matches) {
              if (m.positions.length > bestGroup.positions.length) {
                bestGroup = m;
              }
            }
            moves.push({
              r1: r,
              c1: c,
              r2: nr,
              c2: nc,
              maxMatchSize: bestGroup.positions.length,
              primaryColor: bestGroup.color,
              isLOrT: matches.some((m) => m.isLOrTShape),
            });
          }
        }
      }
    }
  }
  return moves;
}

function generateInitialBoard(): Gem[][] {
  let board: Gem[][] = [];
  let attempts = 0;
  do {
    board = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row: Gem[] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        let color = randomGemColor();
        while (
          (c >= 2 && row[c - 1].color === color && row[c - 2].color === color) ||
          (r >= 2 && board[r - 1][c].color === color && board[r - 2][c].color === color)
        ) {
          color = randomGemColor();
        }
        row.push({
          id: nextGemId(),
          color,
          row: r,
          col: c,
          lockedBy: null,
          isNew: false,
        });
      }
      board.push(row);
    }
    attempts++;
  } while (
    (findAllValidMoves(board, 'PLAYER').length === 0 ||
      findAllValidMoves(board, 'CPU').length === 0) &&
    attempts < 25
  );

  return board;
}

// ============================================================================
// ACCURACY & MECHANICS CALCULATOR
// ============================================================================

function calculateShotAccuracy(
  color: GemColor,
  matchLen: number,
  isLOrT: boolean,
  cascadeCount: number,
  isZoneActive: boolean,
  isContestDebuffed: boolean,
  fighterId?: FighterId
): { accuracy: number; tierLabel: string; isUnblockable: boolean; grantsExtraTurn: boolean } {
  const effectiveLen = isLOrT ? Math.max(5, matchLen) : matchLen;
  const isJason = fighterId === 'JASON';
  // Jason's "Redline Jelly" & "Elite Jelly Package" (+25% Layup & Finishing accuracy, +15% interior touch, ignores interior contests on Layups/Finishes)
  const isInteriorShot = color === 'BLUE' || color === 'ORANGE';
  const isUnblockable =
    effectiveLen >= 6 ||
    cascadeCount >= 2 ||
    isZoneActive ||
    (isJason && color === 'BLUE' && effectiveLen >= 4);
  const grantsExtraTurn = effectiveLen === 5;

  if (isZoneActive) {
    return {
      accuracy: 100,
      tierLabel: isJason ? 'REDLINE JELLY!' : 'METEOR OVERDRIVE!',
      isUnblockable: true,
      grantsExtraTurn,
    };
  }

  if (effectiveLen >= 6 || cascadeCount >= 2) {
    return {
      accuracy: 100,
      tierLabel: isJason && isInteriorShot ? 'REDLINE JELLY!' : 'UNBLOCKABLE FINISH!',
      isUnblockable: true,
      grantsExtraTurn: false,
    };
  }

  let base = 40;
  let tierLabel = 'MATCH 3';

  if (effectiveLen === 5) {
    base = 92;
    tierLabel = isJason && isInteriorShot ? 'REDLINE JELLY!' : 'HEAT CHECK!';
  } else if (effectiveLen === 4) {
    tierLabel = isJason && isInteriorShot ? 'REDLINE JELLY!' : 'HIGH ELEVATION!';
    if (color === 'BLUE') base = 80;
    else if (color === 'RED' || color === 'ORANGE') base = 70;
    else if (color === 'GREEN') base = 55;
  } else {
    if (color === 'BLUE') base = 55;
    else if (color === 'RED' || color === 'ORANGE') base = 40;
    else if (color === 'GREEN') base = 30;
  }

  // Apply Jason's Passive Trait: "Elite Jelly Package" (+25% Layup & Finishing accuracy and +15% interior touch)
  if (isJason) {
    if (color === 'BLUE') {
      base = Math.min(99, base + 25);
      if (effectiveLen === 3) tierLabel = 'ELITE JELLY +25%';
    } else if (color === 'ORANGE') {
      base = Math.min(98, base + 15);
      if (effectiveLen === 3) tierLabel = 'INTERIOR TOUCH +15%';
    }
  }

  // Jason's Redline Jelly ignores interior contests on Layups & Interior Finishes
  if (isContestDebuffed && !(isJason && isInteriorShot)) {
    base = Math.max(10, base - 25);
  }

  return {
    accuracy: base,
    tierLabel,
    isUnblockable,
    grantsExtraTurn,
  };
}

function calculateStealChance(matchLen: number, isLOrT: boolean, cascadeCount: number): number {
  const effectiveLen = isLOrT ? Math.max(5, matchLen) : matchLen;
  if (effectiveLen >= 6 || cascadeCount >= 2) return 100;
  if (effectiveLen === 5) return 85;
  if (effectiveLen === 4) return 55;
  return 30;
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Game Loop State & Open Fighter Selection (Player 1 vs Rival CPU)
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'GAME_OVER'>('START');
  const [playerFighter, setPlayerFighter] = useState<FighterId>('SLASH');
  const [cpuFighter, setCpuFighter] = useState<FighterId>('AKIRA');
  const [board, setBoard] = useState<Gem[][]>(() => generateInitialBoard());
  const [turn, setTurn] = useState<TurnOwner>('PLAYER');
  // Monotonic turn sequence counter so CPU->CPU or PLAYER->PLAYER extra turns ALWAYS trigger effects
  const [turnSeq, setTurnSeq] = useState<number>(0);
  const [possession, setPossession] = useState<TurnOwner>('PLAYER');
  const [shotClock, setShotClock] = useState<number>(MAX_SHOT_CLOCK);

  // Scores & Zone Meters
  const [playerScore, setPlayerScore] = useState<number>(0);
  const [cpuScore, setCpuScore] = useState<number>(0);
  const [playerZone, setPlayerZone] = useState<number>(0);
  const [cpuZone, setCpuZone] = useState<number>(0);
  const [playerZoneActive, setPlayerZoneActive] = useState<boolean>(false);
  const [cpuZoneActive, setCpuZoneActive] = useState<boolean>(false);

  // Defensive Buffs / Debuffs
  const [playerBlockShield, setPlayerBlockShield] = useState<boolean>(false);
  const [cpuBlockShield, setCpuBlockShield] = useState<boolean>(false);
  const [playerContestDebuff, setPlayerContestDebuff] = useState<boolean>(false);
  const [cpuContestDebuff, setCpuContestDebuff] = useState<boolean>(false);

  // Match Stats for Victory Screen
  const [stats, setStats] = useState({
    playerShotsMade: 0,
    playerShotsAttempted: 0,
    playerThreesMade: 0,
    playerBlocksSteals: 0,
    maxCombo: 1,
  });

  // Interaction & Animation Locking
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [gridShake, setGridShake] = useState<boolean>(false);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [cpuCursor, setCpuCursor] = useState<{
    from: { row: number; col: number };
    to: { row: number; col: number } | null;
  } | null>(null);
  const [invalidPair, setInvalidPair] = useState<string | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [commentary, setCommentary] = useState<string>(
    'TIP OFF! Match Gems on Offense to shoot, or match on Defense to steal, block, and contest!'
  );
  const [muted, setMuted] = useState<boolean>(false);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);

  // Drag Gesture & Turn Processing Locks
  const dragStartRef = useRef<{ row: number; col: number; x: number; y: number } | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const processingStartedAtRef = useRef<number>(0);
  const cpuTurnStartedAtRef = useRef<number>(0);

  // Top Court Canvas & Bottom Grid FX Canvas Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridFxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const gridLasersRef = useRef<GridLaserBeam[]>([]);
  const gridSparksRef = useRef<GridSpark[]>([]);
  const gridShockwavesRef = useRef<GridShockwave[]>([]);

  // 3-Frame Speed Afterimage Buffers for Player 1 and CPU Rival
  const p1AfterimagesRef = useRef<AthletePoseSnapshot[]>([]);
  const cpuAfterimagesRef = useRef<AthletePoseSnapshot[]>([]);

  // Chroma-Keyed 3-Frame Sprite Strip Registry for SLASH, AKIRA, MIA, and JASON (Strictly isolated per character)
  const fighterSpritesRef = useRef<FighterSpritesRegistry>({
    SLASH: { loaded: false },
    AKIRA: { loaded: false },
    MIA: { loaded: false },
    JASON: { loaded: false },
  });
  const courtBgImgRef = useRef<HTMLImageElement | null>(null);
  const zoneBannerRef = useRef<ZoneBannerSlideState>({
    active: false,
    fighterId: 'SLASH',
    startTime: 0,
    duration: 900,
    title: 'SLASH // METEOR OVERDRIVE!',
    subtitle: '100% SHOT ACCURACY · UNBLOCKABLE +1 PT',
  });

  const triggerSlashZoneBanner = useCallback(
    (
      title?: string,
      subtitle?: string,
      fighterId?: FighterId
    ) => {
      const targetId = fighterId || stateRef.current.playerFighter || 'SLASH';
      const profile = FIGHTER_CONFIG[targetId];
      zoneBannerRef.current = {
        active: true,
        fighterId: targetId,
        startTime: performance.now(),
        duration: 900, // 0.9 seconds slide across screen
        title: title || profile.zoneTitle,
        subtitle: subtitle || profile.zoneSubtitle,
      };
    },
    []
  );

  // Preload & Auto-Chroma-Key 3-Frame Horizontal Sprite Strips + Zone Banners for SLASH, AKIRA, MIA, JASON + rooftop_court_bg.jpg
  useEffect(() => {
    const loadImageWithFallback = (urls: string[]): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        let idx = 0;
        const tryLoad = () => {
          if (idx >= urls.length) {
            reject(new Error(`Failed to load sprite from ${urls.join(', ')}`));
            return;
          }
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve(img);
          img.onerror = () => {
            idx += 1;
            tryLoad();
          };
          img.src = urls[idx];
        };
        tryLoad();
      });

    // 0. ROOFTOP HALF-COURT ARENA BACKGROUND (rooftop_court_bg.jpg)
    loadImageWithFallback([
      '/rooftop_court_bg.jpg',
      '/assets/aistudio/rooftop_court_bg.jpg',
    ])
      .then((bgImg) => {
        courtBgImgRef.current = bgImg;
      })
      .catch((err) => {
        console.error('Rooftop court background preload error:', err);
      });

    // 1. SLASH (Electric Cyan #00F0FF aura)
    Promise.all([
      loadImageWithFallback([
        '/assets/aistudio/slash_idle_strip_9f15180a.jpg',
        '/slash_idle_strip.jpg',
        '/slash_idle.png',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/slash_drive_strip_b9a84761.jpg',
        '/slash_drive_strip.jpg',
        '/slash_drive.png',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/slash_shoot_strip_v3_cab83cc1.jpg',
        '/slash_shoot_strip.jpg',
        '/slash_drive.png',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/slash_dunk_strip_70f4539c.jpg',
        '/slash_dunk_strip.jpg',
        '/slash_dunk.png',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/slash_block_strip_3c089736.jpg',
        '/slash_block_strip.jpg',
        '/slash_block.png',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/slash_zone_banner_d5333b6d.jpg',
        '/slash_zone_banner.jpg',
        '/slash_zone.png',
      ]),
    ])
      .then(([idleImg, driveImg, shootImg, dunkImg, blockImg, zoneImg]) => {
        const stops = FIGHTER_CONFIG.SLASH.afterimageStops;
        const processedBlockStrip = processChromaKeySpriteStrip(blockImg, stops);
        // Frame 0 of slash_block_strip.jpg is Slash's ball-free defensive crouch stance;
        // assign all 3 slots of Slash's defense strip to Frame 0 so Slash never holds a ball on Defense!
        const slashBallFreeDefenseStrip: ProcessedSlashStrip = {
          frames: [
            processedBlockStrip.frames[0],
            processedBlockStrip.frames[0],
            processedBlockStrip.frames[0],
          ],
        };
        fighterSpritesRef.current.SLASH = {
          idle: processChromaKeySpriteStrip(idleImg, stops),
          defense: slashBallFreeDefenseStrip,
          drive: processChromaKeySpriteStrip(driveImg, stops),
          shoot: processChromaKeySpriteStrip(shootImg, stops),
          dunk: processChromaKeySpriteStrip(dunkImg, stops),
          block: processedBlockStrip,
          steal: processedBlockStrip,
          zoneBanner: zoneImg,
          loaded: true,
        };
      })
      .catch((err) => {
        console.error('Slash 3-frame sprite strip chroma-key preload error:', err);
      });

    // 2. AKIRA (Neon Yellow #FFE600 / Cyan #00F0FF accents)
    Promise.all([
      loadImageWithFallback([
        '/assets/aistudio/akira_idle_strip_f8d8341f.jpg',
        '/akira_idle_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/akira_defense_strip_e513168b.jpg',
        '/akira_defense_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/akira_drive_strip_a66ed89a.jpg',
        '/akira_drive_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/akira_shoot_strip_8008548c.jpg',
        '/akira_shoot_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/akira_super_strip_1ebf6f76.jpg',
        '/akira_super_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/akira_contest_strip_53cae672.jpg',
        '/akira_contest_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/akira_steal_strip_36f80d05.jpg',
        '/akira_steal_strip.jpg',
        '/assets/aistudio/akira_steal_strip_53cae672.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/akira_zone_banner_f2cf8229.jpg',
        '/akira_zone_banner.jpg',
      ]),
    ])
      .then(([idleImg, defenseImg, driveImg, shootImg, superImg, contestImg, stealImg, zoneImg]) => {
        const stops = FIGHTER_CONFIG.AKIRA.afterimageStops;
        fighterSpritesRef.current.AKIRA = {
          idle: processChromaKeySpriteStrip(idleImg, stops),
          defense: processChromaKeySpriteStrip(defenseImg, stops),
          drive: processChromaKeySpriteStrip(driveImg, stops),
          shoot: processChromaKeySpriteStrip(shootImg, stops),
          dunk: processChromaKeySpriteStrip(superImg, stops),
          block: processChromaKeySpriteStrip(contestImg, stops),
          steal: processChromaKeySpriteStrip(stealImg, stops),
          zoneBanner: zoneImg,
          loaded: true,
        };
      })
      .catch((err) => {
        console.error('Akira 3-frame sprite strip chroma-key preload error:', err);
      });

    // 3. MIA (Neon Pink #FF2E93 / Magenta #D946EF aura)
    Promise.all([
      loadImageWithFallback([
        '/assets/aistudio/mia_idle_strip_b941923d.jpg',
        '/mia_idle_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/mia_defense_strip_69fa9cf2.jpg',
        '/mia_defense_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/mia_drive_strip_8186c72e.jpg',
        '/mia_drive_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/mia_shoot_strip_0168c63c.jpg',
        '/mia_shoot_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/mia_super_strip_a40f0a7e.jpg',
        '/mia_super_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/mia_contest_strip_0a98c59f.jpg',
        '/mia_contest_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/mia_steal_strip_e2c55bd8.jpg',
        '/mia_steal_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/mia_zone_banner_1e61517a.jpg',
        '/mia_zone_banner.jpg',
      ]),
    ])
      .then(([idleImg, defenseImg, driveImg, shootImg, superImg, contestImg, stealImg, zoneImg]) => {
        const stops = FIGHTER_CONFIG.MIA.afterimageStops;
        fighterSpritesRef.current.MIA = {
          idle: processChromaKeySpriteStrip(idleImg, stops),
          defense: processChromaKeySpriteStrip(defenseImg, stops),
          drive: processChromaKeySpriteStrip(driveImg, stops),
          shoot: processChromaKeySpriteStrip(shootImg, stops),
          dunk: processChromaKeySpriteStrip(superImg, stops),
          block: processChromaKeySpriteStrip(contestImg, stops),
          steal: processChromaKeySpriteStrip(stealImg, stops),
          zoneBanner: zoneImg,
          loaded: true,
        };
      })
      .catch((err) => {
        console.error('Mia 3-frame sprite strip chroma-key preload error:', err);
      });

    // 4. JASON (Crimson #DC143C & Fierce Red #FF2400 aura — All-Around Street Legend)
    Promise.all([
      loadImageWithFallback([
        '/assets/aistudio/jason_idle_strip_155b2588.jpg',
        '/jason_idle_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/jason_defense_strip_fcd50f22.jpg',
        '/jason_defense_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/jason_drive_strip_b3755961.jpg',
        '/jason_drive_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/jason_shoot_strip_43b99484.jpg',
        '/jason_shoot_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/jason_super_strip_57e18952.jpg',
        '/jason_super_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/jason_contest_strip_0bcfa2fe.jpg',
        '/jason_contest_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/jason_steal_strip_0373da1a.jpg',
        '/jason_steal_strip.jpg',
      ]),
      loadImageWithFallback([
        '/assets/aistudio/jason_zone_banner_af1dfb8c.jpg',
        '/jason_zone_banner.jpg',
      ]),
    ])
      .then(([idleImg, defenseImg, driveImg, shootImg, superImg, contestImg, stealImg, zoneImg]) => {
        const stops = FIGHTER_CONFIG.JASON.afterimageStops;
        fighterSpritesRef.current.JASON = {
          idle: processChromaKeySpriteStrip(idleImg, stops),
          defense: processChromaKeySpriteStrip(defenseImg, stops),
          drive: processChromaKeySpriteStrip(driveImg, stops),
          shoot: processChromaKeySpriteStrip(shootImg, stops),
          dunk: processChromaKeySpriteStrip(superImg, stops),
          block: processChromaKeySpriteStrip(contestImg, stops),
          steal: processChromaKeySpriteStrip(stealImg, stops),
          zoneBanner: zoneImg,
          loaded: true,
        };
      })
      .catch((err) => {
        console.error('Jason 3-frame sprite strip chroma-key preload error:', err);
      });
  }, []);

  const courtAnimRef = useRef<CourtAnimationState>({
    active: false,
    startTime: 0,
    effectiveElapsedMs: 0,
    hitStopUntil: 0,
    hitStopTriggered: false,
    frame1DunkImpactTriggered: false,
    frame1StealSparkTriggered: false,
    ballReleaseX: undefined,
    ballReleaseY: undefined,
    ballRotation: 0,
    ballTrailHistory: [],
    actor: 'PLAYER',
    actionType: 'IDLE',
    progress: 0,
    accuracy: 0,
    isScored: false,
    isBlocked: false,
    isStolen: false,
    isUnblockable: false,
    isZoneShot: false,
    pointsAwarded: 0,
    calloutText: '',
    calloutSub: '',
    calloutColor: '#00F0FF',
    speedLines: false,
    showCutIn: false,
    cameraZoom: 1,
    cameraTargetX: 0.5,
    cameraTargetY: 0.5,
    shakeIntensity: 0,
    backboardVibration: 0,
    impactFrameUntil: 0,
  });

  // Keep latest state refs for async turn resolution
  const stateRef = useRef({
    board,
    turn,
    turnSeq,
    possession,
    shotClock,
    playerScore,
    cpuScore,
    playerZone,
    cpuZone,
    playerZoneActive,
    cpuZoneActive,
    playerBlockShield,
    cpuBlockShield,
    playerContestDebuff,
    cpuContestDebuff,
    playerFighter,
    cpuFighter,
    gameState,
    isBusy,
  });

  useEffect(() => {
    stateRef.current = {
      board,
      turn,
      turnSeq,
      possession,
      shotClock,
      playerScore,
      cpuScore,
      playerZone,
      cpuZone,
      playerZoneActive,
      cpuZoneActive,
      playerBlockShield,
      cpuBlockShield,
      playerContestDebuff,
      cpuContestDebuff,
      playerFighter,
      cpuFighter,
      gameState,
      isBusy,
    };
  });

  // Helper to spawn floating text over the 7x7 grid
  const addFloatingText = useCallback(
    (row: number, col: number, text: string, color: string, subtext?: string) => {
      const id = `ft_${Date.now()}_${Math.random()}`;
      setFloatingTexts((prev) => [...prev, { id, row, col, text, subtext, color }]);
      setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
      }, 1150);
    },
    []
  );

  // Helper to spawn particles on the top court canvas
  const spawnCanvasParticles = useCallback((x: number, y: number, color: string, count = 28) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.8 + Math.random() * 6.5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 2.5 + Math.random() * 5,
        color,
        alpha: 1,
        life: 0,
        maxLife: 24 + Math.random() * 22,
      });
    }
  }, []);

  // Helper to trigger plasma laser beams & shattering crystal sparks on the 7x7 Gem Grid
  const triggerGridMatchJuice = useCallback((matches: MatchGroup[]) => {
    const canvas = gridFxCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cellW = rect.width / GRID_SIZE;
    const cellH = rect.height / GRID_SIZE;

    setGridShake(true);
    setTimeout(() => setGridShake(false), 220);

    for (const m of matches) {
      const colorHex = GEM_CONFIG[m.color].accentHex;
      for (let i = 0; i < m.positions.length - 1; i++) {
        const p1 = m.positions[i];
        const p2 = m.positions[i + 1];
        gridLasersRef.current.push({
          x1: (p1.col + 0.5) * cellW,
          y1: (p1.row + 0.5) * cellH,
          x2: (p2.col + 0.5) * cellW,
          y2: (p2.row + 0.5) * cellH,
          color: colorHex,
          life: 0,
          maxLife: 18,
        });
      }

      for (const pos of m.positions) {
        const cx = (pos.col + 0.5) * cellW;
        const cy = (pos.row + 0.5) * cellH;

        gridShockwavesRef.current.push({
          x: cx,
          y: cy,
          radius: 4,
          maxRadius: cellW * 0.85,
          color: colorHex,
          life: 0,
          maxLife: 16,
        });

        for (let s = 0; s < 10; s++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.5 + Math.random() * 5.2;
          gridSparksRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 1,
            size: 3 + Math.random() * 4.5,
            color: s % 3 === 0 ? '#FFFFFF' : colorHex,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.3,
            life: 0,
            maxLife: 18 + Math.random() * 12,
          });
        }
      }
    }
  }, []);

  // ============================================================================
  // BOTTOM 7x7 GEM GRID FX CANVAS OVERLAY (PLASMA LASERS & SHATTER PARTICLES)
  // ============================================================================

  useEffect(() => {
    const canvas = gridFxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const renderGridFx = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (
        canvas.width !== Math.floor(rect.width * dpr) ||
        canvas.height !== Math.floor(rect.height * dpr)
      ) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);

      for (let i = gridShockwavesRef.current.length - 1; i >= 0; i--) {
        const sw = gridShockwavesRef.current[i];
        sw.life += 1;
        const p = sw.life / sw.maxLife;
        const r = sw.radius + (sw.maxRadius - sw.radius) * p;
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.lineWidth = 3 * (1 - p);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (sw.life >= sw.maxLife) gridShockwavesRef.current.splice(i, 1);
      }

      for (let i = gridLasersRef.current.length - 1; i >= 0; i--) {
        const beam = gridLasersRef.current[i];
        beam.life += 1;
        const alpha = Math.max(0, 1 - beam.life / beam.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = beam.color;
        ctx.shadowColor = beam.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 8 * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(beam.x1, beam.y1);
        ctx.lineTo(beam.x2, beam.y2);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3 * alpha;
        ctx.beginPath();
        ctx.moveTo(beam.x1, beam.y1);
        ctx.lineTo(beam.x2, beam.y2);
        ctx.stroke();
        ctx.restore();

        if (beam.life >= beam.maxLife) gridLasersRef.current.splice(i, 1);
      }

      for (let i = gridSparksRef.current.length - 1; i >= 0; i--) {
        const sp = gridSparksRef.current[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.22;
        sp.rotation += sp.vRot;
        sp.life += 1;
        const alpha = Math.max(0, 1 - sp.life / sp.maxLife);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sp.x, sp.y);
        ctx.rotate(sp.rotation);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.moveTo(0, -sp.size);
        ctx.lineTo(sp.size * 0.7, 0);
        ctx.lineTo(0, sp.size);
        ctx.lineTo(-sp.size * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        if (sp.life >= sp.maxLife) gridSparksRef.current.splice(i, 1);
      }

      ctx.restore();
      animId = requestAnimationFrame(renderGridFx);
    };

    animId = requestAnimationFrame(renderGridFx);
    return () => cancelAnimationFrame(animId);
  }, []);

  // ============================================================================
  // TOP 42% 2.5D ANIME CINEMA CAMERA & ACTION POSE CANVAS RENDERER
  // ============================================================================

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrameId: number;
    let tick = 0;
    let lastFrameTime = performance.now();
    let currentCamZoom = 1;
    let currentCamPanX = 0;
    let currentCamPanY = 0;

    // Expressive Anime Keyframe Timing, Squash-and-Stretch & Frame Evaluation:
    // - Frame 0 (Anticipation / Crouch): 0ms..140ms (140ms) with subtle wind-up squash (scaleX: 1.05, scaleY: 0.94)
    // - Frame 1 (Peak Action): 140ms..340ms (200ms + 80ms hit-stop at peak contact) with stretch (scaleX: 0.95, scaleY: 1.06)
    // - Frame 2 (Follow-Through / Landing): 340ms..580ms (240ms ease-out) with landing spring settle (scaleY: 0.96 -> 1.0)
    const evaluateAnimeActionTiming = (
      effectiveMs: number
    ): {
      frame: 0 | 1 | 2;
      scaleX: number;
      scaleY: number;
      isFrame1TrailActive: boolean;
    } => {
      if (effectiveMs < 140) {
        // Frame 0 (Anticipation / Crouch): 140ms wind-up squash (scaleX: 1.05, scaleY: 0.94)
        const t0 = Math.min(1, Math.max(0, effectiveMs / 140));
        const ease0 = 1 - Math.pow(1 - t0, 2);
        return {
          frame: 0,
          scaleX: 1 + 0.05 * ease0,
          scaleY: 1 - 0.06 * ease0,
          isFrame1TrailActive: false,
        };
      }
      if (effectiveMs < 340) {
        // Frame 1 (Peak Action): Snap into Frame 1 with stretch (scaleX: 0.95, scaleY: 1.06) & 2-frame afterimage trail
        return {
          frame: 1,
          scaleX: 0.95,
          scaleY: 1.06,
          isFrame1TrailActive: true,
        };
      }
      // Frame 2 (Follow-Through / Landing): Ease out over 240ms with landing spring settle (scaleY: 0.96 -> 1.0)
      const t2 = Math.min(1, Math.max(0, (effectiveMs - 340) / 240));
      const easeOut = 1 - Math.pow(1 - t2, 3);
      return {
        frame: 2,
        scaleX: 1.025 + (1.0 - 1.025) * easeOut,
        scaleY: 0.96 + (1.0 - 0.96) * easeOut,
        isFrame1TrailActive: t2 < 0.35,
      };
    };

    const render = () => {
      tick += 1;
      const now = performance.now();
      const rawDt = Math.min(48, Math.max(1, now - lastFrameTime));
      lastFrameTime = now;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (
        canvas.width !== Math.floor(rect.width * dpr) ||
        canvas.height !== Math.floor(rect.height * dpr)
      ) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }

      const W = rect.width;
      const H = rect.height;
      ctx.save();
      ctx.scale(dpr, dpr);

      const anim = courtAnimRef.current;
      const s = stateRef.current;

      // Advance active court animation using requestAnimationFrame delta-time + 80ms peak-contact Hit-Stop
      if (anim.active) {
        const isHitStopPaused = now < anim.hitStopUntil;
        const effectiveDt = isHitStopPaused ? 0 : rawDt;
        anim.effectiveElapsedMs += effectiveDt;
        anim.ballRotation += rawDt * 0.02;
        anim.progress = Math.min(1, anim.effectiveElapsedMs / 780);

        if (anim.shakeIntensity > 0) {
          anim.shakeIntensity *= Math.pow(0.88, rawDt / 16.67);
        }
        if (anim.backboardVibration > 0) {
          anim.backboardVibration *= Math.pow(0.91, rawDt / 16.67);
        }
      } else {
        p1AfterimagesRef.current = [];
        cpuAfterimagesRef.current = [];
      }

      // Check 120ms High-Contrast B&W / Neon Manga Impact Frame Flash!
      const isMangaImpactFrame = anim.active && now < anim.impactFrameUntil;

      // Determine Athlete Poses, Coordinates, and Dynamic 2.5D Camera Target
      // Aligned to the orange rim on the right side of rooftop_court_bg.jpg (x = 76% W, y = 31% H)
      const hoopX = W * 0.76;
      const hoopY = H * 0.31;
      const floorBaseY = H * 0.83; // Grounded on the asphalt half-court plane (between 78% and 86% H)

      // Subtle breathing/knee-bounce sinusoidal micro-bob (±2px vertical) for idle and defense loops
      const p1IdleMicroBob = Math.sin(now * 0.0085) * 2.0;
      const cpuIdleMicroBob = Math.sin(now * 0.0085 + 1.8) * 2.0;

      const playerOnOffense = s.possession === 'PLAYER';
      const p1FighterId: FighterId = s.playerFighter || 'SLASH';
      const cpuFighterId: FighterId = s.cpuFighter || 'AKIRA';
      const p1Profile = FIGHTER_CONFIG[p1FighterId];
      const cpuProfile = FIGHTER_CONFIG[cpuFighterId];

      // IDLE / DEFENSE PING-PONG LOOP (0 -> 1 -> 2 -> 1 at ~5 FPS = 200ms/step)
      const IDLE_PING_PONG: (0 | 1 | 2)[] = [0, 1, 2, 1];
      const idleLoopFrame: 0 | 1 | 2 = IDLE_PING_PONG[Math.floor(now / 200) % 4];

      // Space Offense (36%–38% W near the 3-point arc) and Defense (52%–54% W guarding the lane)
      let p1X = playerOnOffense ? W * 0.36 : W * 0.54;
      let p1Jump = 0;
      let p1Pose: AnimePoseType = playerOnOffense ? 'CROUCH_DRIBBLE' : 'LOCKDOWN_DEFENSE';
      let p1Phase = (tick * 0.12) % (Math.PI * 2);
      let p1SlashKey: SlashSpriteKey = playerOnOffense ? 'idle' : 'defense';
      let p1SlashFrame: 0 | 1 | 2 = idleLoopFrame;
      let p1Tilt = 0;
      let p1FlipX = !playerOnOffense; // Face right toward hoop on Offense; flip horizontally to face left on Defense
      let p1ScaleX = 1 - Math.sin(now * 0.0085) * 0.012;
      let p1ScaleY = 1 + Math.sin(now * 0.0085) * 0.016;
      let p1TrailActive = false;

      let cpuX = playerOnOffense ? W * 0.52 : W * 0.38;
      let cpuJump = 0;
      let cpuPose: AnimePoseType = !playerOnOffense ? 'CROUCH_DRIBBLE' : 'LOCKDOWN_DEFENSE';
      let cpuPhase = (tick * 0.12 + 1.5) % (Math.PI * 2);
      let cpuSlashKey: SlashSpriteKey = !playerOnOffense ? 'idle' : 'defense';
      let cpuSlashFrame: 0 | 1 | 2 = idleLoopFrame;
      let cpuTilt = 0;
      let cpuFlipX = playerOnOffense; // Face left toward Player 1 when CPU is on Defense; face right toward hoop when CPU is on Offense
      let cpuScaleX = 1 - Math.sin(now * 0.0085 + 1.8) * 0.012;
      let cpuScaleY = 1 + Math.sin(now * 0.0085 + 1.8) * 0.016;
      let cpuTrailActive = false;

      let ballX = playerOnOffense ? p1X + 14 : cpuX + 14;
      let ballY = floorBaseY - 26 + Math.abs(Math.sin(now * 0.011)) * 16;
      let showBallTrail = false;
      const ballHandlerProfile = playerOnOffense ? p1Profile : cpuProfile;
      // 3-frame sprite strips already include the basketball in the character's hands during dribble/wind-up
      let shouldRenderCanvasBall = !ballHandlerProfile.hasSpriteStrips;

      // Default camera target follows ball handler with subtle parallax sway
      let targetZoom = 1.0;
      let targetFocalX = playerOnOffense ? W * 0.45 : W * 0.47;
      let targetFocalY = H * 0.52;

      if (anim.active) {
        const p = anim.progress;
        const elapsedMs = anim.effectiveElapsedMs;
        const isP1Actor = anim.actor === 'PLAYER';
        const actorFighterId = isP1Actor ? p1FighterId : cpuFighterId;
        const actorTiming = evaluateAnimeActionTiming(elapsedMs);
        const defenderTiming = evaluateAnimeActionTiming(Math.max(0, elapsedMs - 25));

        if (
          anim.actionType === 'JUMPSHOT_2PT' ||
          anim.actionType === 'DEEP_3PT' ||
          anim.actionType === 'DRIVE_LAYUP' ||
          anim.actionType === 'METEOR_DUNK'
        ) {
          const startX = isP1Actor
            ? anim.actionType === 'DEEP_3PT'
              ? W * 0.27
              : W * 0.36
            : anim.actionType === 'DEEP_3PT'
            ? W * 0.29
            : W * 0.38;

          const defStartX = startX + W * 0.14;

          if (anim.actionType === 'METEOR_DUNK' || anim.actionType === 'DRIVE_LAYUP') {
            // Continuous Parabolic Drive & Flight Arc into painted key (62%–74% W)
            const driveP = Math.min(1, elapsedMs / 440);
            const smoothDriveP = driveP * driveP * (3 - 2 * driveP);
            const curX = startX + (hoopX - 18 - startX) * smoothDriveP;
            // True parabolic elevation arc: 4 * t * (1 - t) * peakHeight
            const parabola = 4 * driveP * (1 - driveP);
            const peakJump = anim.actionType === 'METEOR_DUNK' ? H * 0.31 : H * 0.21;
            const jumpArc = parabola * peakJump;

            const attackerPose: AnimePoseType =
              driveP < 0.22
                ? 'CROUCH_DRIBBLE'
                : anim.actionType === 'METEOR_DUNK'
                ? 'WINDMILL_DUNK'
                : 'FADEAWAY_JUMPER';

            const defenderPose: AnimePoseType =
              driveP > 0.25 ? 'SNATCH_BLOCK' : 'LOCKDOWN_DEFENSE';

            // Jason uses his signature jason_super_strip.jpg ('dunk') on Redline Jelly Layups (Match 4+/Unblockable/Zone) & Dunks!
            const isJasonRedlineJelly =
              actorFighterId === 'JASON' &&
              anim.actionType === 'DRIVE_LAYUP' &&
              (anim.isUnblockable || anim.isZoneShot || anim.accuracy >= 90);
            const isPowerDunkOrZone =
              anim.actionType === 'METEOR_DUNK' || anim.isZoneShot || isJasonRedlineJelly;
            const activeAttackerKey: SlashSpriteKey = isPowerDunkOrZone ? 'dunk' : 'drive';
            const activeAttackerFrame: 0 | 1 | 2 = actorTiming.frame;

            // Trigger 80ms Dramatic Hit-Stop Freeze at Peak Contact (Dunk Apex or Block Swat in Frame 1!)
            if (
              activeAttackerFrame === 1 &&
              elapsedMs >= 195 &&
              !anim.hitStopTriggered &&
              (isPowerDunkOrZone || anim.isBlocked)
            ) {
              anim.hitStopTriggered = true;
              anim.hitStopUntil = now + 80;
            }

            if (isPowerDunkOrZone && activeAttackerFrame === 1 && !anim.frame1DunkImpactTriggered) {
              anim.frame1DunkImpactTriggered = true;
              anim.impactFrameUntil = now + 120;
              anim.shakeIntensity = 18;
              anim.backboardVibration = 14;
            }
            const activeAttackerTilt =
              activeAttackerFrame === 0 ? 0.06 : activeAttackerFrame === 1 ? -0.03 : 0.03;
            const activeDefenderFrame: 0 | 1 | 2 = defenderTiming.frame;

            const defDriveP = Math.min(1, elapsedMs / 410);
            const defParabola = 4 * defDriveP * (1 - defDriveP);

            if (isP1Actor) {
              p1X = curX;
              p1Jump = jumpArc;
              p1Pose = attackerPose;
              p1Phase = driveP;
              p1SlashKey = activeAttackerKey;
              p1SlashFrame = activeAttackerFrame;
              p1Tilt = activeAttackerTilt;
              p1FlipX = false; // Attacking toward the hoop on the right
              p1ScaleX = actorTiming.scaleX;
              p1ScaleY = actorTiming.scaleY;
              p1TrailActive = actorTiming.isFrame1TrailActive;

              cpuX = defStartX + (hoopX - 26 - defStartX) * defDriveP;
              cpuJump = anim.isBlocked ? jumpArc + 10 : defParabola * (peakJump * 0.65);
              cpuPose = defenderPose;
              cpuPhase = defDriveP;
              cpuSlashKey = 'block';
              cpuSlashFrame = activeDefenderFrame;
              cpuTilt = -0.05;
              cpuFlipX = true; // Defending, facing left toward attacker
              cpuScaleX = defenderTiming.scaleX;
              cpuScaleY = defenderTiming.scaleY;
              cpuTrailActive = anim.isBlocked && defenderTiming.isFrame1TrailActive;
            } else {
              // CPU Rival is driving/dunking; Player 1 leaps to Contest/Block/Rebound!
              cpuX = curX;
              cpuJump = jumpArc;
              cpuPose = attackerPose;
              cpuPhase = driveP;
              cpuSlashKey = activeAttackerKey;
              cpuSlashFrame = activeAttackerFrame;
              cpuTilt = activeAttackerTilt;
              cpuFlipX = false; // Attacking toward the hoop on the right
              cpuScaleX = actorTiming.scaleX;
              cpuScaleY = actorTiming.scaleY;
              cpuTrailActive = actorTiming.isFrame1TrailActive;

              p1X = defStartX + (hoopX - 26 - defStartX) * defDriveP;
              p1Jump = anim.isBlocked ? jumpArc + 12 : defParabola * (peakJump * 0.68);
              p1Pose = defenderPose;
              p1Phase = defDriveP;
              p1SlashKey = 'block';
              p1SlashFrame = activeDefenderFrame;
              p1Tilt = -0.05;
              p1FlipX = true; // Facing left toward attacking Rival
              p1ScaleX = defenderTiming.scaleX;
              p1ScaleY = defenderTiming.scaleY;
              p1TrailActive = anim.isBlocked && defenderTiming.isFrame1TrailActive;
            }

            // 1.36x Dramatic Rim Close-Up Zoom during peak flight & slam!
            if (p > 0.22 && p < 0.85) {
              targetZoom =
                anim.actionType === 'METEOR_DUNK' || anim.isBlocked || anim.isUnblockable
                  ? 1.36
                  : 1.22;
              targetFocalX = hoopX - 18;
              targetFocalY = hoopY + 18;
            } else {
              targetZoom = 1.1;
              targetFocalX = curX + 16;
              targetFocalY = floorBaseY - 38 - jumpArc * 0.5;
            }

            // Launch rotating basketball with aura-colored trail from Frame 1 release point (140ms) to the rim!
            if (elapsedMs < 140) {
              ballX = curX + 14;
              ballY = floorBaseY - H * 0.22 - jumpArc;
              shouldRenderCanvasBall = !(isP1Actor ? p1Profile : cpuProfile).hasSpriteStrips;
            } else if (elapsedMs <= 440) {
              if (anim.ballReleaseX === undefined || anim.ballReleaseY === undefined) {
                anim.ballReleaseX = curX + 14;
                anim.ballReleaseY = floorBaseY - jumpArc - H * 0.28;
              }
              const flightT = Math.min(1, Math.max(0, (elapsedMs - 140) / 300));
              const relX = anim.ballReleaseX;
              const relY = anim.ballReleaseY;
              const arcH = anim.actionType === 'METEOR_DUNK' ? H * 0.14 : H * 0.18;
              ballX = relX + (hoopX - 4 - relX) * flightT;
              ballY =
                relY +
                (hoopY - 2 - relY) * flightT -
                4 * flightT * (1 - flightT) * arcH;
              showBallTrail = true;
              shouldRenderCanvasBall = true;
            } else {
              const postP = Math.min(1, (elapsedMs - 440) / 340);
              shouldRenderCanvasBall = true;
              if (anim.isBlocked) {
                ballX = hoopX - 18 - postP * 140;
                ballY = hoopY - 8 + postP * 82;
                showBallTrail = true;
              } else if (anim.isScored) {
                ballX = hoopX - 4;
                ballY = hoopY + postP * 68;
              } else {
                ballX = hoopX - 8 - postP * 52;
                ballY = hoopY - 4 * postP * (1 - postP) * 32 + postP * 38;
              }
            }
          } else {
            // 2PT Jump Shot / Deep 3-Pointer with Continuous Parabolic Jump & Ball Arc from Frame 1 Release Point!
            const jumpDurationMs = 460;
            const jumpP = Math.min(1, elapsedMs / jumpDurationMs);
            // Continuous parabolic jump arc: 4 * t * (1 - t) * peakHeight
            const jumpHeight = 4 * jumpP * (1 - jumpP) * (H * 0.15);
            const fadebackOffset = Math.sin(jumpP * Math.PI * 0.5) * 10;

            const shooterKey: SlashSpriteKey = anim.isZoneShot ? 'dunk' : 'shoot';
            const shooterFrame: 0 | 1 | 2 = actorTiming.frame;
            if (anim.isZoneShot && shooterFrame === 1 && !anim.frame1DunkImpactTriggered) {
              anim.frame1DunkImpactTriggered = true;
              anim.impactFrameUntil = now + 120;
              anim.shakeIntensity = 18;
              anim.backboardVibration = 14;
              if (!anim.hitStopTriggered) {
                anim.hitStopTriggered = true;
                anim.hitStopUntil = now + 80;
              }
            }
            const shooterTilt = shooterFrame === 0 ? 0.04 : shooterFrame === 1 ? -0.05 : -0.02;
            const contestFrame: 0 | 1 | 2 = defenderTiming.frame;
            const contestJumpP = Math.min(1, Math.max(0, (elapsedMs - 60) / 400));
            const contestJumpHeight = 4 * contestJumpP * (1 - contestJumpP) * (H * 0.13);

            if (isP1Actor) {
              p1X = startX - fadebackOffset;
              p1Jump = jumpHeight;
              p1Pose = jumpP < 0.2 ? 'CROUCH_DRIBBLE' : 'FADEAWAY_JUMPER';
              p1Phase = jumpP;
              p1SlashKey = shooterKey;
              p1SlashFrame = shooterFrame;
              p1Tilt = shooterTilt;
              p1FlipX = false; // Facing right toward hoop
              p1ScaleX = actorTiming.scaleX;
              p1ScaleY = actorTiming.scaleY;
              p1TrailActive = actorTiming.isFrame1TrailActive;

              cpuX = startX + 54 - fadebackOffset * 0.4;
              cpuJump = contestJumpHeight;
              cpuPose = contestJumpP > 0 && contestJumpP < 1 ? 'SNATCH_BLOCK' : 'LOCKDOWN_DEFENSE';
              cpuSlashKey = 'block';
              cpuSlashFrame = contestFrame;
              cpuTilt = -0.04;
              cpuFlipX = true; // Facing left to contest shooter
              cpuScaleX = defenderTiming.scaleX;
              cpuScaleY = defenderTiming.scaleY;
            } else {
              // CPU Rival is shooting a 2PT Jump Shot / 3-Pointer; Player 1 leaps to contest!
              cpuX = startX - fadebackOffset;
              cpuJump = jumpHeight;
              cpuPose = jumpP < 0.2 ? 'CROUCH_DRIBBLE' : 'FADEAWAY_JUMPER';
              cpuPhase = jumpP;
              cpuSlashKey = shooterKey;
              cpuSlashFrame = shooterFrame;
              cpuTilt = shooterTilt;
              cpuFlipX = false; // Facing right toward hoop
              cpuScaleX = actorTiming.scaleX;
              cpuScaleY = actorTiming.scaleY;
              cpuTrailActive = actorTiming.isFrame1TrailActive;

              p1X = startX + 54 - fadebackOffset * 0.4;
              p1Jump = contestJumpHeight;
              p1Pose = contestJumpP > 0 && contestJumpP < 1 ? 'SNATCH_BLOCK' : 'LOCKDOWN_DEFENSE';
              p1SlashKey = 'block';
              p1SlashFrame = contestFrame;
              p1Tilt = -0.04;
              p1FlipX = true; // Flipped horizontally to face left toward shooter
              p1ScaleX = defenderTiming.scaleX;
              p1ScaleY = defenderTiming.scaleY;
            }

            // Camera tracks shooter on release, then pans & zooms into the rim!
            if (elapsedMs < 260) {
              targetZoom = 1.2;
              targetFocalX = startX;
              targetFocalY = floorBaseY - 54;
            } else if (elapsedMs < 680) {
              targetZoom = anim.isUnblockable || anim.actionType === 'DEEP_3PT' ? 1.34 : 1.2;
              targetFocalX = hoopX - 14;
              targetFocalY = hoopY + 12;
            }

            // Launch rotating basketball with aura-colored trail at exact Frame 1 release (elapsedMs >= 140ms) to the rim!
            if (elapsedMs < 140) {
              ballX = (isP1Actor ? p1X : cpuX) + 12;
              ballY = floorBaseY - H * 0.25 - jumpHeight;
              shouldRenderCanvasBall = !(isP1Actor ? p1Profile : cpuProfile).hasSpriteStrips;
            } else if (elapsedMs <= 560) {
              if (anim.ballReleaseX === undefined || anim.ballReleaseY === undefined) {
                const shooterX = isP1Actor ? p1X : cpuX;
                const shooterJump = isP1Actor ? p1Jump : cpuJump;
                anim.ballReleaseX = shooterX + 14;
                anim.ballReleaseY = floorBaseY - shooterJump - H * 0.31;
              }
              const flightP = Math.min(1, Math.max(0, (elapsedMs - 140) / 420));
              const releaseX = anim.ballReleaseX;
              const releaseY = anim.ballReleaseY;
              const targetX = hoopX - 4;
              const targetY = hoopY - 2;

              ballX = releaseX + (targetX - releaseX) * flightP;
              const arcPeak = anim.actionType === 'DEEP_3PT' ? H * 0.34 : H * 0.25;
              // Continuous parabolic basketball flight trajectory: 4 * t * (1 - t) * arcPeak
              ballY =
                releaseY +
                (targetY - releaseY) * flightP -
                4 * flightP * (1 - flightP) * arcPeak;
              showBallTrail = true;
              shouldRenderCanvasBall = true;
            } else {
              const afterP = Math.min(1, (elapsedMs - 560) / 220);
              shouldRenderCanvasBall = true;
              if (anim.isScored) {
                ballX = hoopX - 4;
                ballY = hoopY + afterP * 64;
              } else {
                ballX = hoopX - 6 - afterP * 50;
                ballY = hoopY - 4 * afterP * (1 - afterP) * 34 + afterP * 30;
              }
            }
          }
        } else if (anim.actionType === 'STEAL_ATTEMPT') {
          const lungeP = Math.min(1, elapsedMs / 460);
          const parabola = 4 * lungeP * (1 - lungeP);
          const lunge = parabola * 46;
          targetZoom = 1.22;
          targetFocalX = W * 0.44;
          targetFocalY = floorBaseY - 36;
          const stealFrame = actorTiming.frame;

          // Trigger 80ms Hit-Stop Freeze at Peak Steal Swipe Contact (Frame 1)!
          if (stealFrame === 1 && elapsedMs >= 165 && !anim.hitStopTriggered) {
            anim.hitStopTriggered = true;
            anim.hitStopUntil = now + 80;
          }

          if (isP1Actor) {
            p1X = W * 0.54 - lunge;
            p1Jump = parabola * 10;
            p1Pose = 'CROUCH_DRIBBLE';
            p1SlashKey = stealFrame === 2 && !anim.isStolen ? 'defense' : 'steal';
            p1SlashFrame = stealFrame === 2 && !anim.isStolen ? 0 : stealFrame;
            p1Tilt = stealFrame === 1 ? -0.09 : -0.04;
            p1FlipX = true; // Facing left toward ball-handler
            p1ScaleX = actorTiming.scaleX;
            p1ScaleY = actorTiming.scaleY;
            p1TrailActive = actorTiming.isFrame1TrailActive;

            // Frame 1 triggers the swipe/poke spark burst at contact point!
            if (stealFrame === 1 && !anim.frame1StealSparkTriggered) {
              anim.frame1StealSparkTriggered = true;
              const sparkX = (p1X + W * 0.36) * 0.5;
              const sparkY = floorBaseY - 38;
              spawnCanvasParticles(sparkX, sparkY, p1Profile.auraHex, 24);
              spawnCanvasParticles(sparkX, sparkY, p1Profile.accentHex, 14);
            }

            cpuX = W * 0.36;
            cpuSlashKey = anim.isStolen && stealFrame === 2 ? 'defense' : 'idle';
            cpuSlashFrame = idleLoopFrame;
            cpuFlipX = false;
            if (anim.isStolen && stealFrame === 2) {
              ballX = p1X - 12;
              ballY = floorBaseY - 34;
              shouldRenderCanvasBall = !p1Profile.hasSpriteStrips;
            } else {
              shouldRenderCanvasBall = !cpuProfile.hasSpriteStrips;
            }
          } else {
            cpuX = W * 0.52 - lunge;
            cpuJump = parabola * 10;
            cpuPose = 'CROUCH_DRIBBLE';
            cpuSlashKey = stealFrame === 2 && !anim.isStolen ? 'defense' : 'steal';
            cpuSlashFrame = stealFrame === 2 && !anim.isStolen ? 0 : stealFrame;
            cpuTilt = stealFrame === 1 ? -0.09 : -0.04;
            cpuFlipX = true; // Facing left toward ball-handler Player 1
            cpuScaleX = actorTiming.scaleX;
            cpuScaleY = actorTiming.scaleY;
            cpuTrailActive = actorTiming.isFrame1TrailActive;

            // Frame 1 triggers the swipe/poke spark burst at contact point!
            if (stealFrame === 1 && !anim.frame1StealSparkTriggered) {
              anim.frame1StealSparkTriggered = true;
              const sparkX = (cpuX + W * 0.36) * 0.5;
              const sparkY = floorBaseY - 38;
              spawnCanvasParticles(sparkX, sparkY, cpuProfile.auraHex, 24);
              spawnCanvasParticles(sparkX, sparkY, cpuProfile.accentHex, 14);
            }

            p1X = W * 0.36;
            p1SlashKey = anim.isStolen && stealFrame === 2 ? 'defense' : 'idle';
            p1SlashFrame = idleLoopFrame;
            p1FlipX = false;
            if (anim.isStolen && stealFrame === 2) {
              ballX = cpuX + 14;
              ballY = floorBaseY - 34;
              shouldRenderCanvasBall = !cpuProfile.hasSpriteStrips;
            } else {
              shouldRenderCanvasBall = !p1Profile.hasSpriteStrips;
            }
          }
        } else if (anim.actionType === 'BLOCK_SHIELD' || anim.actionType === 'SHOT_CONTEST') {
          targetZoom = 1.18;
          const blockP = Math.min(1, elapsedMs / 460);
          const blockParabola = 4 * blockP * (1 - blockP);
          const blockFrame = actorTiming.frame;
          if (blockFrame === 1 && elapsedMs >= 170 && !anim.hitStopTriggered) {
            anim.hitStopTriggered = true;
            anim.hitStopUntil = now + 80;
          }
          if (isP1Actor) {
            p1Pose = anim.actionType === 'BLOCK_SHIELD' ? 'SNATCH_BLOCK' : 'LOCKDOWN_DEFENSE';
            p1Jump =
              anim.actionType === 'BLOCK_SHIELD' ? blockParabola * 28 : blockParabola * 14;
            p1SlashKey = 'block';
            p1SlashFrame = blockFrame;
            p1Tilt = -0.05;
            p1FlipX = !playerOnOffense;
            p1ScaleX = actorTiming.scaleX;
            p1ScaleY = actorTiming.scaleY;
            p1TrailActive = actorTiming.isFrame1TrailActive;
            targetFocalX = p1X;
          } else {
            cpuPose = anim.actionType === 'BLOCK_SHIELD' ? 'SNATCH_BLOCK' : 'LOCKDOWN_DEFENSE';
            cpuJump =
              anim.actionType === 'BLOCK_SHIELD' ? blockParabola * 26 : blockParabola * 12;
            cpuSlashKey = 'block';
            cpuSlashFrame = blockFrame;
            cpuTilt = -0.05;
            cpuFlipX = playerOnOffense;
            cpuScaleX = actorTiming.scaleX;
            cpuScaleY = actorTiming.scaleY;
            cpuTrailActive = actorTiming.isFrame1TrailActive;
            targetFocalX = cpuX;
          }
        } else if (anim.actionType === 'DRIBBLE_SETUP' || anim.actionType === 'PERIMETER_LOCK') {
          const crossP = Math.min(1, elapsedMs / 480);
          const cross = Math.sin(crossP * Math.PI * 2) * 22;
          targetZoom = 1.15;
          const stepFrame = actorTiming.frame;
          if (isP1Actor) {
            p1X = (playerOnOffense ? W * 0.36 : W * 0.54) + cross;
            p1Pose = playerOnOffense ? 'CROUCH_DRIBBLE' : 'LOCKDOWN_DEFENSE';
            if (playerOnOffense) {
              p1SlashKey = 'drive';
              p1SlashFrame = stepFrame;
              p1ScaleX = actorTiming.scaleX;
              p1ScaleY = actorTiming.scaleY;
              p1TrailActive = actorTiming.isFrame1TrailActive;
            } else {
              p1SlashKey = 'defense';
              p1SlashFrame = idleLoopFrame;
            }
            p1Tilt = playerOnOffense ? 0.06 : -0.04;
            p1FlipX = !playerOnOffense;
            targetFocalX = p1X;
          } else {
            cpuX = (playerOnOffense ? W * 0.52 : W * 0.38) + cross;
            cpuPose = !playerOnOffense ? 'CROUCH_DRIBBLE' : 'LOCKDOWN_DEFENSE';
            if (!playerOnOffense) {
              cpuSlashKey = 'drive';
              cpuSlashFrame = stepFrame;
              cpuScaleX = actorTiming.scaleX;
              cpuScaleY = actorTiming.scaleY;
              cpuTrailActive = actorTiming.isFrame1TrailActive;
            } else {
              cpuSlashKey = 'defense';
              cpuSlashFrame = idleLoopFrame;
            }
            cpuTilt = !playerOnOffense ? 0.06 : -0.04;
            cpuFlipX = playerOnOffense;
            ballX = (playerOnOffense ? p1X : cpuX) + 14;
            targetFocalX = cpuX;
          }
        } else if (anim.actionType === 'ZONE_CHARGE') {
          const chargeP = Math.min(1, elapsedMs / 500);
          const chargeParabola = 4 * chargeP * (1 - chargeP);
          if (isP1Actor) {
            if (s.playerZoneActive) {
              p1SlashKey = 'dunk';
              p1SlashFrame = actorTiming.frame;
              p1ScaleX = actorTiming.scaleX;
              p1ScaleY = actorTiming.scaleY;
              p1TrailActive = actorTiming.isFrame1TrailActive;
              if (p1SlashFrame === 1 && !anim.frame1DunkImpactTriggered) {
                anim.frame1DunkImpactTriggered = true;
                anim.impactFrameUntil = now + 120;
                anim.shakeIntensity = 16;
              }
            } else {
              p1SlashKey = playerOnOffense ? 'idle' : 'defense';
              p1SlashFrame = idleLoopFrame;
            }
            p1Jump = s.playerZoneActive ? chargeParabola * 22 : 0;
            p1FlipX = !playerOnOffense;
          } else {
            if (s.cpuZoneActive) {
              cpuSlashKey = 'dunk';
              cpuSlashFrame = actorTiming.frame;
              cpuScaleX = actorTiming.scaleX;
              cpuScaleY = actorTiming.scaleY;
              cpuTrailActive = actorTiming.isFrame1TrailActive;
              if (cpuSlashFrame === 1 && !anim.frame1DunkImpactTriggered) {
                anim.frame1DunkImpactTriggered = true;
                anim.impactFrameUntil = now + 120;
                anim.shakeIntensity = 16;
              }
            } else {
              cpuSlashKey = !playerOnOffense ? 'idle' : 'defense';
              cpuSlashFrame = idleLoopFrame;
            }
            cpuJump = s.cpuZoneActive ? chargeParabola * 22 : 0;
            cpuFlipX = playerOnOffense;
          }
        }

        // Record 2-Frame Translucent Aura-Tinted Afterimage Trail during Frame 1 Peak Action!
        if (tick % 2 === 0) {
          if (p1TrailActive) {
            p1AfterimagesRef.current.unshift({
              x: p1X,
              y: floorBaseY,
              jump: p1Jump,
              pose: p1Pose,
              phase: p1Phase,
              slashKey: p1SlashKey,
              slashFrame: p1SlashFrame,
              tilt: p1Tilt,
              flipX: p1FlipX,
              scaleX: p1ScaleX,
              scaleY: p1ScaleY,
            });
            if (p1AfterimagesRef.current.length > 2) p1AfterimagesRef.current.pop();
          } else if (p1AfterimagesRef.current.length > 0) {
            p1AfterimagesRef.current.pop();
          }

          if (cpuTrailActive) {
            cpuAfterimagesRef.current.unshift({
              x: cpuX,
              y: floorBaseY,
              jump: cpuJump,
              pose: cpuPose,
              phase: cpuPhase,
              slashKey: cpuSlashKey,
              slashFrame: cpuSlashFrame,
              tilt: cpuTilt,
              flipX: cpuFlipX,
              scaleX: cpuScaleX,
              scaleY: cpuScaleY,
            });
            if (cpuAfterimagesRef.current.length > 2) cpuAfterimagesRef.current.pop();
          } else if (cpuAfterimagesRef.current.length > 0) {
            cpuAfterimagesRef.current.pop();
          }
        }

        // Record parabolic ball positions for aura-colored flight trail
        if (showBallTrail && shouldRenderCanvasBall) {
          anim.ballTrailHistory.unshift({
            x: ballX,
            y: ballY,
            angle: anim.ballRotation,
          });
          if (anim.ballTrailHistory.length > 9) {
            anim.ballTrailHistory.pop();
          }
        } else if (!showBallTrail && anim.ballTrailHistory.length > 0) {
          anim.ballTrailHistory.pop();
        }
      }

      // Smoothly interpolate 2.5D camera zoom & pan
      currentCamZoom += (targetZoom - currentCamZoom) * 0.14;
      const desiredPanX = (W * 0.5 - targetFocalX) * (currentCamZoom - 1);
      const desiredPanY = (H * 0.5 - targetFocalY) * (currentCamZoom - 1);
      currentCamPanX += (desiredPanX - currentCamPanX) * 0.14;
      currentCamPanY += (desiredPanY - currentCamPanY) * 0.14;

      const shakeX = anim.shakeIntensity > 0.2 ? (Math.random() - 0.5) * anim.shakeIntensity : 0;
      const shakeY = anim.shakeIntensity > 0.2 ? (Math.random() - 0.5) * anim.shakeIntensity : 0;

      // Apply 2.5D Camera Transform
      ctx.translate(W / 2 + currentCamPanX + shakeX, H / 2 + currentCamPanY + shakeY);
      ctx.scale(currentCamZoom, currentCamZoom);
      ctx.translate(-W / 2, -H / 2);

      // 1. FULL-BLEED ANIME ROOFTOP CAGE COURT BACKGROUND (rooftop_court_bg.jpg)
      // Replaces the old procedural court lines, fence, and 2D backboard drawing so the custom anime rooftop court and right-side stanchion/rim are the sole court visuals.
      ctx.save();
      if (isMangaImpactFrame) {
        // High-Contrast B&W Manga Impact Frame Background!
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-W * 0.5, -H * 0.5, W * 2, H * 2);

        // Stark Black Manga Impact Rays radiating from the Hoop/Ball
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 44; i++) {
          const ang = (i / 44) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(ballX + Math.cos(ang) * 28, ballY + Math.sin(ang) * 28);
          ctx.lineTo(ballX + Math.cos(ang) * W, ballY + Math.sin(ang) * W);
          ctx.stroke();
        }
      } else {
        const bgImg = courtBgImgRef.current;
        if (bgImg && bgImg.naturalWidth > 0 && bgImg.naturalHeight > 0) {
          // Aspect-fit (object-fit: cover) rooftop_court_bg.jpg across the court canvas without stretching,
          // anchoring horizontal alignment so the hoop at x=76% and y=31% stays locked to the canvas coordinates
          const imgW = bgImg.naturalWidth;
          const imgH = bgImg.naturalHeight;
          const coverScale = Math.max(W / imgW, H / imgH);
          const drawBgW = imgW * coverScale;
          const drawBgH = imgH * coverScale;
          // Anchor horizontally around 0.62 so the right-side stanchion/rim & key stay framed on narrow/wide aspect ratios
          const offsetX = (W - drawBgW) * 0.58;
          const offsetY = (H - drawBgH) * 0.45;
          ctx.drawImage(bgImg, offsetX, offsetY, drawBgW, drawBgH);
        } else {
          // Minimal dark twilight fallback while rooftop_court_bg.jpg loads
          const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
          skyGrad.addColorStop(0, '#0B132B');
          skyGrad.addColorStop(0.55, '#1C2541');
          skyGrad.addColorStop(1, '#0F172A');
          ctx.fillStyle = skyGrad;
          ctx.fillRect(-50, -50, W + 100, H + 100);
        }

        // Subtle Rim Impact Glow Pulse on the rooftop hoop (x = 76% W, y = 31% H) during dunks, swishes, or blocks
        if (anim.active && anim.backboardVibration > 0.3) {
          const pulseRadius = 18 + anim.backboardVibration * 2.2;
          const rimGlow = ctx.createRadialGradient(
            hoopX,
            hoopY,
            2,
            hoopX,
            hoopY,
            pulseRadius
          );
          rimGlow.addColorStop(0, 'rgba(255, 107, 0, 0.55)');
          rimGlow.addColorStop(0.6, 'rgba(0, 240, 255, 0.22)');
          rimGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = rimGlow;
          ctx.beginPath();
          ctx.arc(hoopX, hoopY, pulseRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 4. DISTINCT ANIME KEYFRAME POSE RENDERER (FOR SELECTABLE VECTOR FIGHTERS: BLAZE, KAITO, TITAN)
      const drawPoseAthlete = (
        x: number,
        baseY: number,
        jumpOffset: number,
        pose: AnimePoseType,
        phase: number,
        fighterId: FighterId,
        isFacingRight: boolean,
        hasZoneAura: boolean,
        hasShield: boolean,
        afterimageAlpha: number = 1
      ) => {
        const profile = FIGHTER_CONFIG[fighterId];
        const isGhost = afterimageAlpha < 1;
        const primaryColor = profile.auraHex;
        const secondaryAccent = profile.accentHex;
        const jerseyMain = isGhost
          ? primaryColor
          : isMangaImpactFrame
          ? '#020617'
          : isFacingRight
          ? '#F8FAFC'
          : '#0F172A';
        const jerseyShade = isGhost
          ? primaryColor
          : isMangaImpactFrame
          ? '#020617'
          : isFacingRight
          ? '#CBD5E1'
          : '#020617';
        const skinLight = isGhost
          ? primaryColor
          : isMangaImpactFrame
          ? '#020617'
          : '#FDBA74';
        const skinShadow = isGhost
          ? primaryColor
          : isMangaImpactFrame
          ? '#020617'
          : '#EA580C';

        // Pose-Specific Kinematics
        let torsoLean = 0.08;
        let hipDrop = 0;
        let frontKneeX = 9;
        let frontKneeY = -18;
        let frontFootX = 12;
        let frontFootY = -6;
        let backKneeX = -9;
        let backKneeY = -18;
        let backFootX = -14;
        let backFootY = -6;
        let mainArmAngle = -0.4;
        let offArmAngle = 0.45;

        if (pose === 'CROUCH_DRIBBLE') {
          torsoLean = isFacingRight ? 0.34 : -0.32;
          hipDrop = 8;
          frontKneeX = 14;
          frontKneeY = -15;
          frontFootX = 16;
          frontFootY = -5;
          backKneeX = -12;
          backKneeY = -14;
          backFootX = -18;
          backFootY = -5;
          mainArmAngle = 0.4 + Math.sin(phase * 3) * 0.35;
          offArmAngle = -0.3;
        } else if (pose === 'FADEAWAY_JUMPER') {
          torsoLean = isFacingRight ? -0.18 : 0.16;
          hipDrop = -2;
          frontKneeX = 11;
          frontKneeY = -16;
          frontFootX = 15;
          frontFootY = -2;
          backKneeX = -8;
          backKneeY = -18;
          backFootX = -10;
          backFootY = -5;
          mainArmAngle = -1.35;
          offArmAngle = -0.85;
        } else if (pose === 'WINDMILL_DUNK') {
          torsoLean = phase < 0.48 ? -0.22 : 0.32;
          hipDrop = -3;
          frontKneeX = 14;
          frontKneeY = -22;
          frontFootX = 6;
          frontFootY = -10;
          backKneeX = -13;
          backKneeY = -18;
          backFootX = -20;
          backFootY = -11;
          mainArmAngle = -Math.PI * 1.15 + phase * Math.PI * 1.45;
          offArmAngle = -1.2;
        } else if (pose === 'SNATCH_BLOCK') {
          torsoLean = -0.1;
          hipDrop = -2;
          frontKneeX = 7;
          frontKneeY = -19;
          frontFootX = 8;
          frontFootY = -3;
          backKneeX = -7;
          backKneeY = -18;
          backFootX = -9;
          backFootY = -4;
          mainArmAngle = -1.78;
          offArmAngle = -1.45;
        } else if (pose === 'LOCKDOWN_DEFENSE') {
          torsoLean = isFacingRight ? -0.16 : 0.16;
          hipDrop = 7;
          frontKneeX = 15;
          frontKneeY = -15;
          frontFootX = 18;
          frontFootY = -5;
          backKneeX = -15;
          backKneeY = -15;
          backFootX = -18;
          backFootY = -5;
          mainArmAngle = -2.4;
          offArmAngle = 0.85;
        }

        const vecScale = 0.68; // Scaled down ~32% to match 10-foot hoop proportions on rooftop_court_bg.jpg
        const y = baseY - jumpOffset + hipDrop * vecScale;
        ctx.save();
        ctx.globalAlpha = afterimageAlpha;

        // 1. Dynamic Asphalt Contact Shadow (Only for live athlete)
        if (!isGhost && !isMangaImpactFrame) {
          ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
          ctx.beginPath();
          const shadowScale = Math.max(0.35, 1 - jumpOffset / 120);
          ctx.ellipse(
            x,
            baseY + 2,
            16 * shadowScale,
            4.5 * shadowScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        ctx.translate(x, y);
        ctx.scale(vecScale, vecScale);

        if (!isGhost && hasZoneAura) {
          ctx.save();
          const auraGrad = ctx.createRadialGradient(0, -52, 8, 0, -52, 54);
          auraGrad.addColorStop(0, profile.auraRgba);
          auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(0, -52, 54, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (!isGhost && hasShield) {
          ctx.save();
          ctx.strokeStyle = '#FFB800';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(0, -50, 38, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        const strokeColor = isGhost ? primaryColor : '#020617';

        // Back Leg
        ctx.strokeStyle = skinShadow;
        ctx.lineWidth = 6.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-6, -30);
        ctx.lineTo(backKneeX, backKneeY);
        ctx.lineTo(backFootX, backFootY);
        ctx.stroke();

        ctx.fillStyle = primaryColor;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(backFootX - 6, backFootY - 3, 13, 7.5, 2);
        ctx.fill();
        if (!isGhost) ctx.stroke();

        // Front Leg
        ctx.strokeStyle = skinLight;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(5, -30);
        ctx.lineTo(frontKneeX, frontKneeY);
        ctx.lineTo(frontFootX, frontFootY);
        ctx.stroke();

        ctx.strokeStyle = isGhost ? primaryColor : secondaryAccent;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo((5 + frontKneeX) * 0.5, (-30 + frontKneeY) * 0.5);
        ctx.lineTo(frontKneeX, frontKneeY);
        ctx.stroke();

        ctx.fillStyle = isGhost ? primaryColor : '#FFFFFF';
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(frontFootX - 4, frontFootY - 4, 14, 8, 2);
        ctx.fill();
        if (!isGhost) ctx.stroke();

        // Upper Body
        ctx.save();
        ctx.translate(0, -30);
        ctx.rotate(torsoLean);
        ctx.translate(0, 30);

        ctx.fillStyle = jerseyMain;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-13, -49);
        ctx.lineTo(13, -49);
        ctx.lineTo(16, -27);
        ctx.lineTo(2, -27);
        ctx.lineTo(0, -35);
        ctx.lineTo(-2, -27);
        ctx.lineTo(-15, -27);
        ctx.closePath();
        ctx.fill();
        if (!isGhost) ctx.stroke();

        ctx.save();
        ctx.translate(-11, -74);
        ctx.rotate(offArmAngle);
        ctx.fillStyle = skinShadow;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-3.5, 0, 7, 22, 3.5);
        ctx.fill();
        if (!isGhost) ctx.stroke();
        ctx.restore();

        ctx.fillStyle = jerseyMain;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, -79);
        ctx.lineTo(14, -79);
        ctx.lineTo(11, -48);
        ctx.lineTo(-11, -48);
        ctx.closePath();
        ctx.fill();
        if (!isGhost) ctx.stroke();

        if (!isGhost) {
          ctx.fillStyle = jerseyShade;
          ctx.beginPath();
          ctx.moveTo(-14, -79);
          ctx.lineTo(-3, -79);
          ctx.lineTo(-5, -48);
          ctx.lineTo(-11, -48);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = primaryColor;
          ctx.font = 'italic 900 15px "Barlow Condensed", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(profile.number, 1, -57);
        }

        const windWave = Math.sin(tick * 0.16) * 6;
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(-8, -91);
        ctx.quadraticCurveTo(-25, -94 + windWave, -37, -86 + windWave);
        ctx.stroke();

        ctx.fillStyle = skinLight;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -90, 9.5, 0, Math.PI * 2);
        ctx.fill();
        if (!isGhost) ctx.stroke();

        ctx.fillStyle = isGhost ? primaryColor : '#18181B';
        ctx.beginPath();
        ctx.moveTo(-10, -92);
        ctx.lineTo(-17, -101);
        ctx.lineTo(-8, -99);
        ctx.lineTo(-11, -108);
        ctx.lineTo(-2, -102);
        ctx.lineTo(3, -110);
        ctx.lineTo(7, -101);
        ctx.lineTo(15, -104);
        ctx.lineTo(10, -91);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = primaryColor;
        ctx.fillRect(-9.5, -94.5, 19, 4);
        if (!isGhost) {
          ctx.fillStyle = hasZoneAura ? '#FFFFFF' : primaryColor;
          ctx.shadowColor = primaryColor;
          ctx.shadowBlur = 10;
          ctx.fillRect(2.5, -90, 5.5, 2.5);
          ctx.shadowBlur = 0;
        }

        ctx.save();
        ctx.translate(7, -74);
        ctx.rotate(mainArmAngle);
        ctx.fillStyle = isGhost ? primaryColor : secondaryAccent;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(0, -3.5, 16, 7, 3);
        ctx.fill();
        if (!isGhost) ctx.stroke();

        ctx.fillStyle = skinLight;
        ctx.beginPath();
        ctx.roundRect(14, -3, 12, 6, 2.5);
        ctx.fill();
        if (!isGhost) ctx.stroke();

        ctx.fillStyle = primaryColor;
        ctx.fillRect(18, -3.5, 4, 7);
        ctx.restore();

        ctx.restore(); // End Torso Lean
        ctx.restore();

        if (!isGhost) {
          ctx.save();
          const tagY = Math.max(14, baseY - jumpOffset - 84);
          ctx.font = 'italic 900 9px "Barlow Condensed", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(x - 24, tagY - 9, 48, 12, 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = primaryColor;
          ctx.fillText(profile.name, x, tagY);
          ctx.restore();
        }
      };

      // 5. 3-FRAME 2.5D CHROMA-KEYED ANIME SPRITE STRIP RENDERER WITH PER-FRAME FOOT ANCHOR (anchorX, anchorY) & SQUASH/STRETCH
      const drawFighter25DSprite = (
        fighterId: FighterId,
        x: number,
        baseY: number,
        jumpOffset: number,
        pose: AnimePoseType,
        phase: number,
        slashKey: SlashSpriteKey,
        slashFrame: 0 | 1 | 2,
        tilt: number,
        flipX: boolean,
        hasZoneAura: boolean,
        hasShield: boolean,
        afterimageAlpha: number = 1,
        scaleX: number = 1,
        scaleY: number = 1
      ) => {
        const profile = FIGHTER_CONFIG[fighterId];
        // Strictly look up ONLY this character's own sprite bundle (never share sprites across fighters!)
        const bundle =
          fighterId === 'SLASH' ||
          fighterId === 'AKIRA' ||
          fighterId === 'MIA' ||
          fighterId === 'JASON'
            ? fighterSpritesRef.current[fighterId]
            : null;
        // Intra-character fallback: never use ball-holding 'idle' on defense!
        // Akira, Mia & Jason use their 3-frame defense_strip; Slash uses Frame 0 of slash_block_strip.jpg
        const strip = bundle
          ? slashKey === 'defense'
            ? bundle.defense || bundle.block || bundle.idle
            : slashKey === 'steal'
            ? bundle.steal || bundle.block || bundle.drive
            : bundle[slashKey] ||
              bundle.idle ||
              bundle.defense ||
              bundle.drive ||
              bundle.shoot ||
              bundle.dunk ||
              bundle.block
          : null;
        const effectiveFrame: 0 | 1 | 2 =
          slashKey === 'defense' && bundle && !bundle.defense ? 0 : slashFrame;
        const sprite = strip ? strip.frames[effectiveFrame] || strip.frames[0] : null;

        if (!sprite) {
          // Open Roster Support: Vector fallback for BLAZE, KAITO, TITAN (or while strips load)
          drawPoseAthlete(
            x,
            baseY,
            jumpOffset,
            pose,
            phase,
            fighterId,
            !flipX,
            hasZoneAura,
            hasShield,
            afterimageAlpha
          );
          return;
        }

        const isGhost = afterimageAlpha < 1;
        // Scaled down ~32–34% so standing player height is ~33–36% of the court canvas height,
        // normalized by sprite.heightScale so crouching/reaching frames keep consistent torso scale!
        const heightRatio =
          slashKey === 'dunk'
            ? 0.365
            : slashKey === 'block'
            ? 0.355
            : slashKey === 'shoot'
            ? 0.35
            : slashKey === 'steal'
            ? 0.345
            : 0.335;
        const drawH = Math.max(
          76,
          Math.min(122, H * heightRatio * (sprite.heightScale || 1))
        );
        const drawW = drawH * sprite.aspect;
        const dirScaleX = flipX ? -1 : 1;

        // 1. Dynamic Soft Dark Asphalt Contact Shadow & Character Aura Ring Beneath Sneakers (Live Sprite Only)
        if (!isGhost && !isMangaImpactFrame) {
          const shadowScale = Math.max(0.32, 1 - jumpOffset / 120);
          ctx.save();
          if (hasZoneAura) {
            const auraFloor = ctx.createRadialGradient(
              x,
              baseY + 2,
              3,
              x,
              baseY + 2,
              32 * shadowScale
            );
            auraFloor.addColorStop(0, profile.auraRgba);
            auraFloor.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = auraFloor;
            ctx.beginPath();
            ctx.ellipse(
              x,
              baseY + 2,
              32 * shadowScale,
              9.5 * shadowScale,
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }

          const contactShadow = ctx.createRadialGradient(
            x,
            baseY + 2,
            2,
            x,
            baseY + 2,
            24 * shadowScale
          );
          contactShadow.addColorStop(0, 'rgba(2, 6, 23, 0.85)');
          contactShadow.addColorStop(0.65, 'rgba(2, 6, 23, 0.48)');
          contactShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
          ctx.fillStyle = contactShadow;
          ctx.beginPath();
          ctx.ellipse(
            x,
            baseY + 2,
            24 * shadowScale,
            6.5 * shadowScale,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();
        }

        // 2. Transform to Court Position (x, footY) and Pin Frame's Exact (anchorX, anchorY) to (0, 0)
        const footY = baseY - jumpOffset;
        ctx.save();
        ctx.globalAlpha = afterimageAlpha;
        ctx.translate(x, footY);
        ctx.rotate(tilt);
        ctx.scale(scaleX * dirScaleX, scaleY);

        // Pin this frame's exact bottom-center foot anchor (anchorRatioX, anchorRatioY) to (0, 0)
        // so the character never shifts, jitters, or teleports between frames 0, 1, and 2!
        const anchorDrawX = -drawW * (sprite.anchorRatioX ?? 0.5);
        const anchorDrawY = -drawH * (sprite.anchorRatioY ?? 1.0);

        // Character-Specific Zone Overdrive Aura Halo
        if (!isGhost && hasZoneAura) {
          ctx.save();
          const auraGrad = ctx.createRadialGradient(
            0,
            -drawH * 0.52,
            10,
            0,
            -drawH * 0.52,
            drawH * 0.62
          );
          auraGrad.addColorStop(0, profile.auraRgba);
          auraGrad.addColorStop(0.55, profile.accentRgba);
          auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(0, -drawH * 0.52, drawH * 0.62, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Active Block Shield Barrier Ring
        if (!isGhost && hasShield) {
          ctx.save();
          ctx.strokeStyle = '#FFB800';
          ctx.shadowColor = '#FFB800';
          ctx.shadowBlur = 10;
          ctx.lineWidth = 2.6;
          ctx.setLineDash([7, 4]);
          ctx.beginPath();
          ctx.arc(0, -drawH * 0.5, drawH * 0.44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Draw Translucent Character-Tinted Afterimage OR Live Full-Color 2.5D Cutout Frame pinned to (anchorDrawX, anchorDrawY)
        if (isGhost) {
          ctx.shadowColor = profile.auraHex;
          ctx.shadowBlur = 14;
          ctx.drawImage(sprite.cyanCanvas, anchorDrawX, anchorDrawY, drawW, drawH);
        } else {
          ctx.shadowColor =
            hasZoneAura || isMangaImpactFrame
              ? profile.auraHex
              : profile.auraRgba;
          ctx.shadowBlur = hasZoneAura || isMangaImpactFrame ? 20 : 8;
          ctx.drawImage(sprite.canvas, anchorDrawX, anchorDrawY, drawW, drawH);
        }

        ctx.restore();

        // Crisp Overhead Character Tag ("SLASH #01", "AKIRA #11", "MIA #03", "JASON #23", etc.) on Live Sprite
        if (!isGhost) {
          ctx.save();
          const tagY = Math.max(16, footY - drawH * scaleY - 6);
          ctx.font = 'italic 900 10px "Barlow Condensed", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
          ctx.strokeStyle = profile.auraHex;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(x - 26, tagY - 10, 52, 13, 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = profile.auraHex;
          ctx.fillText(profile.name, x, tagY);
          ctx.restore();
        }
      };

      // Render 2-Frame Translucent Aura-Tinted Afterimage Trail FIRST (Snapped on Frame 1 Peak Action)
      const afterimageAlphas = [0.46, 0.22];
      p1AfterimagesRef.current.slice(0, 2).forEach((snap, idx) => {
        drawFighter25DSprite(
          p1FighterId,
          snap.x,
          snap.y,
          snap.jump,
          snap.pose,
          snap.phase,
          snap.slashKey || 'drive',
          snap.slashFrame ?? 1,
          snap.tilt || 0,
          Boolean(snap.flipX),
          false,
          false,
          afterimageAlphas[idx] || 0.22,
          snap.scaleX ?? 0.95,
          snap.scaleY ?? 1.06
        );
      });
      cpuAfterimagesRef.current.slice(0, 2).forEach((snap, idx) => {
        drawFighter25DSprite(
          cpuFighterId,
          snap.x,
          snap.y,
          snap.jump,
          snap.pose,
          snap.phase,
          snap.slashKey || 'drive',
          snap.slashFrame ?? 1,
          snap.tilt || 0,
          Boolean(snap.flipX),
          false,
          false,
          afterimageAlphas[idx] || 0.22,
          snap.scaleX ?? 0.95,
          snap.scaleY ?? 1.06
        );
      });

      // Apply sinusoidal ±2px micro-bob when holding idle/defense loops so held frames feel alive
      const p1BaseYWithMicroBob =
        !anim.active || (p1SlashKey === 'idle' || p1SlashKey === 'defense')
          ? floorBaseY + p1IdleMicroBob
          : floorBaseY;
      const cpuBaseYWithMicroBob =
        !anim.active || (cpuSlashKey === 'idle' || cpuSlashKey === 'defense')
          ? floorBaseY + cpuIdleMicroBob
          : floorBaseY;

      // Render Live Athletes (Strictly bound to each fighter's own sprite bundle on both Offense & Defense):
      drawFighter25DSprite(
        p1FighterId,
        p1X,
        p1BaseYWithMicroBob,
        p1Jump,
        p1Pose,
        p1Phase,
        p1SlashKey,
        p1SlashFrame,
        p1Tilt,
        p1FlipX,
        s.playerZoneActive || (anim.active && anim.actor === 'PLAYER' && anim.isZoneShot),
        s.playerBlockShield,
        1,
        p1ScaleX,
        p1ScaleY
      );

      drawFighter25DSprite(
        cpuFighterId,
        cpuX,
        cpuBaseYWithMicroBob,
        cpuJump,
        cpuPose,
        cpuPhase,
        cpuSlashKey,
        cpuSlashFrame,
        cpuTilt,
        cpuFlipX,
        s.cpuZoneActive || (anim.active && anim.actor === 'CPU' && anim.isZoneShot),
        s.cpuBlockShield,
        1,
        cpuScaleX,
        cpuScaleY
      );

      // 6. AURA-COLORED PARABOLIC BALL TRAIL & ROTATING BASKETBALL FROM FRAME 1 RELEASE POINT TO RIM
      if (showBallTrail || anim.ballTrailHistory.length > 1) {
        ctx.save();
        const activeShooterProfile =
          anim.actor === 'PLAYER' ? p1Profile : cpuProfile;
        const primaryTrailColor =
          anim.isZoneShot || anim.isUnblockable
            ? '#FACC15'
            : activeShooterProfile.auraHex;
        const secondaryTrailColor = activeShooterProfile.accentHex;

        // Smooth glowing aura ribbon along actual recorded parabolic trajectory points
        if (anim.ballTrailHistory.length > 1) {
          for (let i = 0; i < anim.ballTrailHistory.length - 1; i++) {
            const ptA = anim.ballTrailHistory[i];
            const ptB = anim.ballTrailHistory[i + 1];
            const ratio = 1 - i / anim.ballTrailHistory.length;
            ctx.strokeStyle = i % 2 === 0 ? primaryTrailColor : secondaryTrailColor;
            ctx.shadowColor = primaryTrailColor;
            ctx.shadowBlur = 12;
            ctx.globalAlpha = ratio * 0.65;
            ctx.lineWidth = Math.max(2, 12 * ratio);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(ptA.x, ptA.y);
            ctx.lineTo(ptB.x, ptB.y);
            ctx.stroke();

            ctx.fillStyle = i === 0 ? '#FFFFFF' : primaryTrailColor;
            ctx.globalAlpha = ratio * 0.45;
            ctx.beginPath();
            ctx.arc(ptB.x, ptB.y, Math.max(2, 8.5 * ratio), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Draw Rotating 3D-Shaded Basketball with Aura Rim Glow when launched from Frame 1 release point
      if (shouldRenderCanvasBall) {
        const activeBallProfile =
          anim.active
            ? anim.actor === 'PLAYER'
              ? p1Profile
              : cpuProfile
            : ballHandlerProfile;
        ctx.save();
        ctx.translate(ballX, ballY);
        if (showBallTrail) {
          ctx.shadowColor = activeBallProfile.auraHex;
          ctx.shadowBlur = 14;
        }
        ctx.rotate(anim.active ? anim.ballRotation : now * 0.008);
        const ballGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, 10);
        ballGrad.addColorStop(0, '#FED7AA');
        ballGrad.addColorStop(0.35, '#FB923C');
        ballGrad.addColorStop(0.75, '#EA580C');
        ballGrad.addColorStop(1, '#7C2D12');
        ctx.fillStyle = ballGrad;
        ctx.strokeStyle = showBallTrail ? activeBallProfile.auraHex : '#020617';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#1C1917';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
        ctx.moveTo(0, -9);
        ctx.lineTo(0, 9);
        ctx.stroke();
        ctx.restore();
      }

      // 7. PARTICLES OVERLAY
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const pt = particlesRef.current[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.15;
        pt.life += 1;
        pt.alpha = Math.max(0, 1 - pt.life / pt.maxLife);

        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
        ctx.restore();

        if (pt.life >= pt.maxLife) {
          particlesRef.current.splice(i, 1);
        }
      }

      ctx.restore(); // End 2.5D Camera Zoom/Pan transform

      // 8. DIAGONAL MANGA SPEED LINES OVERLAY ON BIG PLAYS (Screen-Space)
      if (
        (anim.active && (anim.speedLines || anim.isUnblockable || anim.isZoneShot)) ||
        zoneBannerRef.current.active
      ) {
        const speedLineFighter = zoneBannerRef.current.active
          ? zoneBannerRef.current.fighterId
          : anim.actor === 'PLAYER'
          ? p1FighterId
          : cpuFighterId;
        const speedLineProfile = FIGHTER_CONFIG[speedLineFighter];
        ctx.save();
        ctx.strokeStyle = isMangaImpactFrame
          ? '#020617'
          : anim.isUnblockable || zoneBannerRef.current.active
          ? speedLineProfile.auraRgba
          : 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 28; i++) {
          const yOffset = ((i * 23 + tick * 14) % (H + 120)) - 60;
          ctx.beginPath();
          ctx.moveTo(-20, yOffset);
          ctx.lineTo(W * 0.28, yOffset - 22);
          ctx.moveTo(W * 0.72, yOffset - 50);
          ctx.lineTo(W + 20, yOffset - 72);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 9. 0.9-SECOND SLIDING ZONE SUPER CUT-IN BANNER (SLASH, AKIRA, MIA + BIG PLAY CUT-INS)
      const zBanner = zoneBannerRef.current;
      const zElapsed = zBanner.active ? now - zBanner.startTime : -1;
      const isZoneSlideActive = zBanner.active && zElapsed >= 0 && zElapsed <= zBanner.duration;
      if (zBanner.active && zElapsed > zBanner.duration) {
        zBanner.active = false;
      }

      const isActionCutInActive =
        !isZoneSlideActive &&
        anim.active &&
        anim.showCutIn &&
        anim.progress > 0.03 &&
        anim.progress < 0.46;

      if (isZoneSlideActive || isActionCutInActive) {
        const bannerFighterId: FighterId = isZoneSlideActive
          ? zBanner.fighterId
          : anim.actor === 'PLAYER'
          ? p1FighterId
          : cpuFighterId;
        const bannerProfile = FIGHTER_CONFIG[bannerFighterId];
        const normT = isZoneSlideActive
          ? Math.min(1, Math.max(0, zElapsed / zBanner.duration))
          : (anim.progress - 0.03) / 0.43;

        // Smooth 0.9s slide across screen: fast whip-in (0..0.16), slow tracking pan (0.16..0.84), fast whip-out (0.84..1.0)
        let slideOffsetX = 0;
        if (normT < 0.16) {
          const easeIn = 1 - Math.pow(1 - normT / 0.16, 3);
          slideOffsetX = -W * (1 - easeIn);
        } else if (normT <= 0.84) {
          const midT = (normT - 0.16) / 0.68;
          slideOffsetX = -10 + midT * 20;
        } else {
          const easeOut = Math.pow((normT - 0.84) / 0.16, 3);
          slideOffsetX = W * easeOut;
        }

        const cutH = isZoneSlideActive ? Math.min(118, H * 0.5) : 76;
        const cutY = (H - cutH) * 0.48;

        ctx.save();
        ctx.translate(slideOffsetX, 0);

        // Slanted Manga Cut-In Clip Polygon
        ctx.beginPath();
        ctx.moveTo(-20, cutY - 6);
        ctx.lineTo(W + 20, cutY - 20);
        ctx.lineTo(W + 20, cutY + cutH - 8);
        ctx.lineTo(-20, cutY + cutH + 6);
        ctx.closePath();
        ctx.clip();

        ctx.fillStyle = '#020617';
        ctx.fillRect(-30, cutY - 30, W + 60, cutH + 60);

        const zoneImg =
          bannerFighterId === 'SLASH' ||
          bannerFighterId === 'AKIRA' ||
          bannerFighterId === 'MIA' ||
          bannerFighterId === 'JASON'
            ? fighterSpritesRef.current[bannerFighterId].zoneBanner
            : null;
        if (zoneImg) {
          // Render character's dedicated zone_banner.jpg sliding across the cut-in frame!
          const imgAspect =
            (zoneImg.naturalWidth || 1200) / Math.max(1, zoneImg.naturalHeight || 500);
          const targetW = W * 1.08;
          const targetH = Math.max(cutH + 28, targetW / imgAspect);
          const panDriftX = -W * 0.04 + normT * 18;
          const drawY = cutY + (cutH - targetH) * 0.46;
          ctx.drawImage(zoneImg, panDriftX, drawY, targetW, targetH);

          // Dark gradient vignette at bottom of banner for ultra-crisp callout text legibility
          const textGrad = ctx.createLinearGradient(0, cutY + cutH * 0.45, 0, cutY + cutH + 6);
          textGrad.addColorStop(0, 'rgba(2, 6, 23, 0)');
          textGrad.addColorStop(1, 'rgba(2, 6, 23, 0.88)');
          ctx.fillStyle = textGrad;
          ctx.fillRect(-20, cutY, W + 40, cutH + 15);
        } else {
          // Vector Fighter Cut-In Banner Fallback (BLAZE, KAITO, TITAN)
          ctx.strokeStyle = bannerProfile.auraRgba;
          ctx.lineWidth = 2;
          for (let i = 0; i < 16; i++) {
            const sx = ((i * 45 + tick * 18) % (W + 80)) - 40;
            ctx.beginPath();
            ctx.moveTo(sx, cutY + 12);
            ctx.lineTo(sx + 65, cutY + 4);
            ctx.stroke();
          }
          const eyeX = W * 0.72;
          ctx.fillStyle = '#020617';
          ctx.beginPath();
          ctx.moveTo(eyeX - 38, cutY + 24);
          ctx.lineTo(eyeX + 38, cutY + 16);
          ctx.lineTo(eyeX + 30, cutY + 42);
          ctx.lineTo(eyeX - 30, cutY + 44);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = bannerProfile.auraHex;
          ctx.shadowColor = bannerProfile.auraHex;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(eyeX - 11, cutY + 28, 5, 0, Math.PI * 2);
          ctx.arc(eyeX + 15, cutY + 26, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // Cut-In Typography Overlay
        const bannerTitle = isZoneSlideActive
          ? zBanner.title
          : bannerProfile.zoneTitle;
        const bannerSub = isZoneSlideActive
          ? zBanner.subtitle
          : anim.calloutText || 'HIGH ELEVATION PLAY!';

        ctx.fillStyle = bannerProfile.auraHex;
        ctx.shadowColor = '#020617';
        ctx.shadowBlur = 8;
        ctx.font = 'italic 900 18px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(bannerTitle, 16, cutY + cutH - 16);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(bannerSub, 16, cutY + cutH - 4);
        ctx.restore();

        // Glowing Neon Lightning Border Frame Around Sliding Banner
        ctx.save();
        ctx.translate(slideOffsetX, 0);
        ctx.strokeStyle = bannerProfile.auraHex;
        ctx.shadowColor = bannerProfile.auraHex;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-20, cutY - 6);
        ctx.lineTo(W + 20, cutY - 20);
        ctx.moveTo(-20, cutY + cutH + 6);
        ctx.lineTo(W + 20, cutY + cutH - 8);
        ctx.stroke();
        ctx.restore();
      }

      // 10. SHOT ACCURACY % HUD & MANGA ACTION CALLOUT BANNER
      if (anim.active) {
        ctx.save();

        if (anim.accuracy > 0 && anim.progress < 0.65) {
          const badgeX = W * 0.24;
          const badgeY = H * 0.65;
          ctx.fillStyle = 'rgba(4, 7, 17, 0.94)';
          ctx.strokeStyle =
            anim.accuracy >= 80 ? '#10B981' : anim.accuracy >= 50 ? '#00F0FF' : '#FF6B00';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(badgeX - 48, badgeY - 18, 96, 36, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#94A3B8';
          ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SHOT ACCURACY', badgeX, badgeY - 4);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 16px "JetBrains Mono", monospace';
          ctx.fillText(`${anim.accuracy}%`, badgeX, badgeY + 13);
        }

        if (anim.calloutText) {
          const popScale =
            anim.progress < 0.15 ? 0.7 + (anim.progress / 0.15) * 0.35 : 1;
          ctx.translate(W * 0.5, H * 0.21);
          ctx.scale(popScale, popScale);
          ctx.rotate(-0.05);

          ctx.fillStyle = '#020617';
          ctx.fillRect(-126, -21, 256, 44);

          ctx.fillStyle = anim.calloutColor;
          ctx.fillRect(-130, -25, 256, 44);

          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(-130, -25, 256, 44);

          ctx.fillStyle = '#020617';
          ctx.font = 'italic 900 22px "Barlow Condensed", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(anim.calloutText, 0, 0);

          if (anim.calloutSub) {
            ctx.fillStyle = '#0F172A';
            ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(anim.calloutSub, 0, 13);
          }
        }

        ctx.restore();
      }

      animFrameId = requestAnimationFrame(render);
    };

    animFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameId);
  }, []);

  // ============================================================================
  // TRIGGER TOP CANVAS COURT ANIMATION PROMISE (WITH GUARANTEED TIMEOUT)
  // ============================================================================

  const playCourtSequence = useCallback(
    (params: {
      actor: TurnOwner;
      actionType: CourtActionType;
      accuracy: number;
      isScored: boolean;
      isBlocked: boolean;
      isStolen: boolean;
      isUnblockable: boolean;
      isZoneShot: boolean;
      pointsAwarded: number;
      calloutText: string;
      calloutSub: string;
      calloutColor: string;
      speedLines: boolean;
      showCutIn?: boolean;
    }): Promise<void> => {
      return new Promise((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          courtAnimRef.current.active = false;
          resolve();
        };

        const isBigPlay =
          params.actionType === 'METEOR_DUNK' ||
          params.actionType === 'DEEP_3PT' ||
          params.isUnblockable ||
          params.isBlocked ||
          params.isZoneShot;

        courtAnimRef.current = {
          active: true,
          startTime: performance.now(),
          effectiveElapsedMs: 0,
          hitStopUntil: 0,
          hitStopTriggered: false,
          frame1DunkImpactTriggered: false,
          frame1StealSparkTriggered: false,
          ballReleaseX: undefined,
          ballReleaseY: undefined,
          ballRotation: 0,
          ballTrailHistory: [],
          ...params,
          showCutIn: params.showCutIn ?? isBigPlay,
          progress: 0,
          cameraZoom: isBigPlay ? 1.4 : 1.15,
          cameraTargetX: 0.78,
          cameraTargetY: 0.36,
          shakeIntensity: isBigPlay ? 12 : 4,
          backboardVibration: 0,
          impactFrameUntil: 0,
        };

        sfx.playSneakerSqueak();

        const midTimer = setTimeout(() => {
          if (settled) return;
          const canvas = canvasRef.current;
          const W = canvas ? canvas.getBoundingClientRect().width : 420;
          const H = canvas ? canvas.getBoundingClientRect().height : 280;

          // Trigger 120ms High-Contrast B&W/Neon IMPACT FRAME on Dunks, Blocks, or Unblockable Shots!
          if (
            params.isBlocked ||
            params.actionType === 'METEOR_DUNK' ||
            params.isUnblockable ||
            params.isZoneShot
          ) {
            courtAnimRef.current.impactFrameUntil = performance.now() + 120;
            courtAnimRef.current.backboardVibration = 11;
          }

          if (params.isBlocked) {
            sfx.playBlockSwat();
            courtAnimRef.current.calloutText = 'DENIED! SNATCH BLOCK!';
            courtAnimRef.current.calloutColor = '#FFB800';
            courtAnimRef.current.shakeIntensity = 18;
            spawnCanvasParticles(W * 0.75, H * 0.32, '#FFB800', 34);
          } else if (
            params.actionType === 'JUMPSHOT_2PT' ||
            params.actionType === 'DEEP_3PT' ||
            params.actionType === 'DRIVE_LAYUP' ||
            params.actionType === 'METEOR_DUNK'
          ) {
            if (params.isScored) {
              const actorId =
                params.actor === 'PLAYER'
                  ? stateRef.current.playerFighter
                  : stateRef.current.cpuFighter;
              if (params.actionType === 'METEOR_DUNK') {
                sfx.playDunkSlam();
                courtAnimRef.current.calloutText = params.isZoneShot
                  ? actorId === 'JASON'
                    ? 'REDLINE JELLY!'
                    : 'METEOR OVERDRIVE!'
                  : actorId === 'JASON'
                  ? 'REDLINE SLAM!'
                  : 'WINDMILL SLAM!';
                courtAnimRef.current.shakeIntensity = 18;
                courtAnimRef.current.backboardVibration = 14;
              } else if (params.actionType === 'DRIVE_LAYUP' && actorId === 'JASON') {
                sfx.playSwish();
                courtAnimRef.current.calloutText = 'REDLINE JELLY!';
              } else {
                sfx.playSwish();
                courtAnimRef.current.calloutText =
                  params.actionType === 'DEEP_3PT' ? 'SPLASH! +3 PTS!' : 'SWISH! BUCKET!';
              }
              courtAnimRef.current.calloutSub = `+${params.pointsAwarded} PTS (${params.accuracy}% SHOT)`;
              courtAnimRef.current.calloutColor =
                params.actor === 'PLAYER'
                  ? FIGHTER_CONFIG[actorId].auraHex
                  : '#FF1E56';
              spawnCanvasParticles(
                W * 0.76,
                H * 0.31,
                params.isZoneShot
                  ? '#FACC15'
                  : FIGHTER_CONFIG[actorId].auraHex,
                38
              );
            } else {
              sfx.playRimClank();
              courtAnimRef.current.calloutText = 'RIMMED OUT!';
              courtAnimRef.current.calloutSub = `MISSED (${params.accuracy}% ROLL)`;
              courtAnimRef.current.calloutColor = '#94A3B8';
              courtAnimRef.current.backboardVibration = 7;
              spawnCanvasParticles(W * 0.75, H * 0.31, '#94A3B8', 16);
            }
          }
        }, 560);

        const endTimer = setTimeout(() => {
          clearTimeout(midTimer);
          finish();
        }, 1180);
      });
    },
    [spawnCanvasParticles]
  );

  // ============================================================================
  // PHASE 1 OF ASYNC QUEUE: RESOLVE ALL BOARD CASCADES COMPLETELY FIRST
  // ============================================================================

  const resolveBoardCascades = useCallback(
    async (
      swappedBoard: Gem[][],
      actor: TurnOwner
    ): Promise<{
      settledBoard: Gem[][];
      collectedMatches: CollectedMatchInfo[];
      cascadeCount: number;
    }> => {
      let currentBoard = cloneBoard(swappedBoard);
      let cascadeStep = 0;
      const collectedMatches: CollectedMatchInfo[] = [];

      // Cap cascade iterations at 12 as a hard safety guard against infinite loops
      while (cascadeStep < 12) {
        // Refresh watchdog timestamp at the start of every cascade step so multi-combo cascades never time out mid-combo
        processingStartedAtRef.current = performance.now();

        const matches = findMatches(currentBoard);
        if (matches.length === 0) break;

        cascadeStep += 1;
        const maxLenInStep = Math.max(...matches.map((m) => m.positions.length));
        sfx.playMatch(cascadeStep, maxLenInStep);

        triggerGridMatchJuice(matches);

        const matchedSet = new Set<string>();
        for (const m of matches) {
          for (const pos of m.positions) {
            matchedSet.add(`${pos.row},${pos.col}`);
          }
          const mid = m.positions[Math.floor(m.positions.length / 2)];
          collectedMatches.push({
            color: m.color,
            length: m.positions.length,
            isLOrT: m.isLOrTShape,
            centerRow: mid.row,
            centerCol: mid.col,
          });
        }

        const highlightedBoard = currentBoard.map((row) =>
          row.map((gem) => ({
            ...gem,
            isMatched: matchedSet.has(`${gem.row},${gem.col}`),
            isNew: false,
          }))
        );
        setBoard(highlightedBoard);

        const actorOnOffense = stateRef.current.possession === actor;
        for (const m of matches) {
          const mid = m.positions[Math.floor(m.positions.length / 2)];
          const cfg = GEM_CONFIG[m.color];
          const label = actorOnOffense ? cfg.offenseLabel : cfg.defenseLabel;
          addFloatingText(
            mid.row,
            mid.col,
            cascadeStep > 1
              ? `${cascadeStep}x COMBO!`
              : m.positions.length >= 5
              ? 'HEAT CHECK!'
              : `${m.positions.length}x ${cfg.name.toUpperCase()}`,
            cfg.accentHex,
            label
          );
        }

        await new Promise((res) => setTimeout(res, 210));
        processingStartedAtRef.current = performance.now();

        // Gravity collapse & spawn new gems from top
        const collapsedBoard: Gem[][] = Array.from({ length: GRID_SIZE }, () => []);
        for (let col = 0; col < GRID_SIZE; col++) {
          const surviving: Gem[] = [];
          for (let row = GRID_SIZE - 1; row >= 0; row--) {
            if (!matchedSet.has(`${row},${col}`)) {
              surviving.push(currentBoard[row][col]);
            }
          }
          for (let row = GRID_SIZE - 1; row >= 0; row--) {
            const existing = surviving.shift();
            if (existing) {
              collapsedBoard[row][col] = {
                ...existing,
                row,
                col,
                isMatched: false,
                isNew: false,
              };
            } else {
              collapsedBoard[row][col] = {
                id: nextGemId(),
                color: randomGemColor(),
                row,
                col,
                lockedBy: null,
                isMatched: false,
                isNew: true,
              };
            }
          }
        }

        currentBoard = collapsedBoard;
        setBoard(currentBoard);
        await new Promise((res) => setTimeout(res, 210));
      }

      // Clear any 1-turn locks that affected this actor now that their board cascades settled
      const settledBoard = currentBoard.map((row) =>
        row.map((g) =>
          g.lockedBy === actor ? { ...g, lockedBy: null, isNew: false } : { ...g, isNew: false }
        )
      );
      setBoard(settledBoard);

      return { settledBoard, collectedMatches, cascadeCount: cascadeStep };
    },
    [addFloatingText, triggerGridMatchJuice]
  );

  // ============================================================================
  // PHASE 2 OF ASYNC QUEUE: RESOLVE COURT ACTION & COMPUTE NEXT TURN
  // ============================================================================

  const resolveCourtAction = useCallback(
    async (
      settledBoard: Gem[][],
      collectedMatches: CollectedMatchInfo[],
      cascadeStep: number,
      actor: TurnOwner
    ): Promise<{ nextTurn: TurnOwner; isGameOver: boolean }> => {
      processingStartedAtRef.current = performance.now();

      let currentBoard = cloneBoard(settledBoard);
      let pScore = stateRef.current.playerScore;
      let cScore = stateRef.current.cpuScore;
      let pZone = stateRef.current.playerZone;
      let cZone = stateRef.current.cpuZone;
      let pZoneAct = stateRef.current.playerZoneActive;
      let cZoneAct = stateRef.current.cpuZoneActive;
      let pShield = stateRef.current.playerBlockShield;
      let cShield = stateRef.current.cpuBlockShield;
      let pContest = stateRef.current.playerContestDebuff;
      let cContest = stateRef.current.cpuContestDebuff;
      let curPossession = stateRef.current.possession;
      let curClock = stateRef.current.shotClock;
      const p1Prof = FIGHTER_CONFIG[stateRef.current.playerFighter || 'SLASH'];
      const cpuProf = FIGHTER_CONFIG[stateRef.current.cpuFighter || 'AKIRA'];

      const isActorOnOffense = curPossession === actor;
      const actorName = actor === 'PLAYER' ? `YOU (${p1Prof.name})` : `RIVAL (${cpuProf.name})`;

      // 1. Process all Purple (Zone Star Crystal) matches first
      for (const m of collectedMatches.filter((x) => x.color === 'PURPLE')) {
        const effLen = m.isLOrT ? Math.max(5, m.length) : m.length;
        const charge = effLen >= 5 ? 75 : effLen === 4 ? 45 : 25;
        if (actor === 'PLAYER') {
          pZone = Math.min(100, pZone + charge);
        } else {
          cZone = Math.min(100, cZone + charge);
        }
        setCommentary(`${actorName} channels Zone Star Crystal! (+${charge}% ZONE METER)`);
      }

      // 2. Find primary non-purple action match
      const actionMatches = collectedMatches
        .filter((x) => x.color !== 'PURPLE')
        .sort((a, b) => b.length - a.length);

      const primaryAction = actionMatches[0] || collectedMatches[0];
      const maxLen = Math.max(
        ...collectedMatches.map((m) => (m.isLOrT ? Math.max(5, m.length) : m.length))
      );
      const anyLOrT = collectedMatches.some((m) => m.isLOrT);
      const grantFreeExtraTurn = maxLen === 5;
      let possessionEnded = false;
      let ballWasStolen = false;

      const isCpuOpeningDribbleSetup =
        actor === 'CPU' &&
        isActorOnOffense &&
        curClock === MAX_SHOT_CLOCK &&
        !cZoneAct &&
        primaryAction.color !== 'PURPLE';

      if (isActorOnOffense) {
        if (primaryAction.color === 'PURPLE' || isCpuOpeningDribbleSetup) {
          if (isCpuOpeningDribbleSetup) {
            cZone = Math.min(100, cZone + 20);
            setCommentary(
              `RIVAL ${cpuProf.name} crosses over to the perimeter (+20% Zone)! YOUR TURN TO DEFEND!`
            );
          }
          await playCourtSequence({
            actor,
            actionType: isCpuOpeningDribbleSetup ? 'DRIBBLE_SETUP' : 'ZONE_CHARGE',
            accuracy: 0,
            isScored: false,
            isBlocked: false,
            isStolen: false,
            isUnblockable: false,
            isZoneShot: false,
            pointsAwarded: 0,
            calloutText: isCpuOpeningDribbleSetup ? 'CROSSOVER DRIVE!' : 'AURA CHARGE!',
            calloutSub: isCpuOpeningDribbleSetup
              ? 'RIVAL SETTING UP SHOT — DEFEND NOW!'
              : 'ZONE ENERGY SURGING',
            calloutColor: isCpuOpeningDribbleSetup ? cpuProf.auraHex : '#C026D3',
            speedLines: maxLen >= 4,
            showCutIn: maxLen >= 4,
          });
        } else {
          // Shot Attempt (2PT, Layup, Dunk, or 3PT) — May collide with defender's Block Shield!
          const shotColor = primaryAction.color;
          const shooterFighterId =
            actor === 'PLAYER'
              ? stateRef.current.playerFighter
              : stateRef.current.cpuFighter;
          const shooterProf = FIGHTER_CONFIG[shooterFighterId];
          const isJasonShooter = shooterFighterId === 'JASON';

          if (shotColor === 'BLUE') {
            // Jason's "Redline Jelly" grants bonus Zone Hype (+25% Zone vs standard +15%)
            const zoneGain = isJasonShooter ? 25 : 15;
            if (actor === 'PLAYER') pZone = Math.min(100, pZone + zoneGain);
            else cZone = Math.min(100, cZone + zoneGain);
          } else if (shotColor === 'ORANGE' && isJasonShooter) {
            if (actor === 'PLAYER') pZone = Math.min(100, pZone + 15);
            else cZone = Math.min(100, cZone + 15);
          }

          const isZoneShot = actor === 'PLAYER' ? pZoneAct : cZoneAct;
          const isContestDebuffed = actor === 'PLAYER' ? pContest : cContest;
          const defenderHasBlockShield = actor === 'PLAYER' ? cShield : pShield;

          if (isZoneShot) {
            triggerSlashZoneBanner(
              shooterProf.zoneTitle,
              shooterProf.zoneSubtitle,
              shooterFighterId
            );
          }

          const calc = calculateShotAccuracy(
            shotColor,
            primaryAction.length,
            primaryAction.isLOrT || anyLOrT,
            cascadeStep,
            isZoneShot,
            isContestDebuffed,
            shooterFighterId
          );

          // If defender has Block Shield active and shot is a Dunk (ORANGE) or Layup (BLUE),
          // Block Shield swats it unless it's a Zone Overdrive shot, 6-gem match, or Jason's Redline Jelly (4+ BLUE Layup)!
          const isJasonRedlineJellyUnblockable =
            isJasonShooter && shotColor === 'BLUE' && primaryAction.length >= 4;
          const canBeBlocked =
            (shotColor === 'ORANGE' || shotColor === 'BLUE') &&
            defenderHasBlockShield &&
            !isZoneShot &&
            !isJasonRedlineJellyUnblockable &&
            primaryAction.length < 6;

          const roll = Math.random() * 100;
          const isBlocked = canBeBlocked;
          const isScored = !isBlocked && roll <= calc.accuracy;

          const basePoints = shotColor === 'GREEN' ? 3 : 2;
          const bonusPoints = isZoneShot ? 1 : 0;
          const totalPts = isScored ? basePoints + bonusPoints : 0;

          if (actor === 'PLAYER') {
            pContest = false;
            if (isZoneShot) {
              pZoneAct = false;
              pZone = 0;
            }
            if (isBlocked) cShield = false;
          } else {
            cContest = false;
            if (isZoneShot) {
              cZoneAct = false;
              cZone = 0;
            }
            if (isBlocked) pShield = false;
          }

          const actionTypeMap: Record<Exclude<GemColor, 'PURPLE'>, CourtActionType> = {
            RED: 'JUMPSHOT_2PT',
            BLUE: 'DRIVE_LAYUP',
            ORANGE: 'METEOR_DUNK',
            GREEN: 'DEEP_3PT',
          };

          const preCallout =
            shotColor === 'BLUE'
              ? isJasonShooter
                ? 'REDLINE JELLY!'
                : 'ANKLE BREAKER!'
              : shotColor === 'ORANGE'
              ? isJasonShooter
                ? 'REDLINE FINISH!'
                : 'METEOR SLAM!'
              : shotColor === 'GREEN'
              ? 'DEEP 3PT SNIPER!'
              : calc.tierLabel;

          addFloatingText(
            primaryAction.centerRow,
            primaryAction.centerCol,
            isBlocked ? 'BLOCKED!' : `${calc.accuracy}% SHOT`,
            isBlocked ? '#FFB800' : GEM_CONFIG[shotColor].accentHex,
            isBlocked ? 'SHIELD SWAT!' : calc.tierLabel
          );

          await playCourtSequence({
            actor,
            actionType: actionTypeMap[shotColor],
            accuracy: calc.accuracy,
            isScored,
            isBlocked,
            isStolen: false,
            isUnblockable: calc.isUnblockable && !isBlocked,
            isZoneShot,
            pointsAwarded: totalPts,
            calloutText: preCallout,
            calloutSub: `${calc.accuracy}% ACCURACY`,
            calloutColor: GEM_CONFIG[shotColor].accentHex,
            speedLines: maxLen >= 4 || cascadeStep >= 2 || isZoneShot || isBlocked,
            showCutIn:
              maxLen >= 4 ||
              shotColor === 'ORANGE' ||
              shotColor === 'GREEN' ||
              isZoneShot ||
              isBlocked,
          });

          if (actor === 'PLAYER') {
            setStats((prev) => ({
              ...prev,
              playerShotsAttempted: prev.playerShotsAttempted + 1,
              playerShotsMade: prev.playerShotsMade + (isScored ? 1 : 0),
              playerThreesMade:
                prev.playerThreesMade + (isScored && shotColor === 'GREEN' ? 1 : 0),
            }));
          } else if (isBlocked) {
            setStats((prev) => ({ ...prev, playerBlocksSteals: prev.playerBlocksSteals + 1 }));
          }

          if (isScored) {
            if (actor === 'PLAYER') pScore += totalPts;
            else cScore += totalPts;

            setCommentary(
              `${actorName} drains the ${GEM_CONFIG[shotColor].offenseLabel} for +${totalPts} PTS! Possession flips!`
            );
            possessionEnded = true;
          } else if (isBlocked) {
            setCommentary(
              `DENIED AT THE RIM! Block Shield swats ${actorName}'s attempt! Possession flips!`
            );
            possessionEnded = true;
          } else {
            const offRebound = Math.random() < 0.16;
            if (offRebound) {
              setCommentary(
                `OFFENSIVE REBOUND! ${actorName} snatches the board and resets the Shot Clock!`
              );
              curClock = MAX_SHOT_CLOCK;
              possessionEnded = false;
            } else {
              setCommentary(
                `${actorName}'s shot rims out (${calc.accuracy}% roll)! Rebound flips possession.`
              );
              possessionEnded = true;
            }
          }
        }
      } else {
        // ------------------------------------------------------------------
        // DEFENSE RESOLUTION
        // ------------------------------------------------------------------
        const defColor = primaryAction.color;

        if (defColor === 'RED') {
          if (actor === 'PLAYER') cContest = true;
          else pContest = true;

          await playCourtSequence({
            actor,
            actionType: 'SHOT_CONTEST',
            accuracy: 0,
            isScored: false,
            isBlocked: false,
            isStolen: false,
            isUnblockable: false,
            isZoneShot: false,
            pointsAwarded: 0,
            calloutText: 'HAND IN FACE!',
            calloutSub: 'RIVAL SHOT ACCURACY -25%',
            calloutColor: '#FF5500',
            speedLines: maxLen >= 4,
            showCutIn: maxLen >= 4,
          });
          setCommentary(
            `${actorName} applies a suffocating Shot Contest! Rival's next shot accuracy -25%!`
          );
        } else if (defColor === 'BLUE') {
          const stealChance = calculateStealChance(
            primaryAction.length,
            primaryAction.isLOrT || anyLOrT,
            cascadeStep
          );
          const isStolen = Math.random() * 100 <= stealChance;

          addFloatingText(
            primaryAction.centerRow,
            primaryAction.centerCol,
            `${stealChance}% STEAL`,
            '#00F0FF',
            isStolen ? 'RIPPED!' : 'REACH IN'
          );

          await playCourtSequence({
            actor,
            actionType: 'STEAL_ATTEMPT',
            accuracy: stealChance,
            isScored: false,
            isBlocked: false,
            isStolen,
            isUnblockable: stealChance === 100,
            isZoneShot: false,
            pointsAwarded: 0,
            calloutText: isStolen ? 'RIPPED! STEAL!' : 'BALL PROTECTED!',
            calloutSub: `${stealChance}% STEAL ATTEMPT`,
            calloutColor: '#00F0FF',
            speedLines: isStolen,
            showCutIn: isStolen,
          });

          if (isStolen) {
            if (actor === 'PLAYER') {
              setStats((prev) => ({ ...prev, playerBlocksSteals: prev.playerBlocksSteals + 1 }));
            }
            curPossession = actor;
            curClock = MAX_SHOT_CLOCK;
            ballWasStolen = true;
            setCommentary(
              `ANKLE PICK STEAL! ${actorName} rips the ball away (${stealChance}%) and steals possession!`
            );
          } else {
            setCommentary(
              `${actorName} lunges for the steal (${stealChance}% chance), but ball-handler protects the rock!`
            );
          }
        } else if (defColor === 'ORANGE') {
          if (actor === 'PLAYER') pShield = true;
          else cShield = true;

          await playCourtSequence({
            actor,
            actionType: 'BLOCK_SHIELD',
            accuracy: 0,
            isScored: false,
            isBlocked: false,
            isStolen: false,
            isUnblockable: false,
            isZoneShot: false,
            pointsAwarded: 0,
            calloutText: 'RIM PROTECTOR!',
            calloutSub: 'BLOCK SHIELD ACTIVE (SWATS DUNK/LAYUP)',
            calloutColor: '#FFB800',
            speedLines: maxLen >= 4,
            showCutIn: maxLen >= 4,
          });
          setCommentary(
            `${actorName} activates Block Shield! Opponent's next Dunk or Layup will be swatted!`
          );
        } else if (defColor === 'GREEN') {
          const opponent: TurnOwner = actor === 'PLAYER' ? 'CPU' : 'PLAYER';
          const unlockedCoords: { r: number; c: number }[] = [];
          for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
              if (!currentBoard[r][c].lockedBy) {
                unlockedCoords.push({ r, c });
              }
            }
          }
          unlockedCoords.sort(() => Math.random() - 0.5);
          const toLock = unlockedCoords.slice(0, 3);
          for (const cell of toLock) {
            currentBoard[cell.r][cell.c] = {
              ...currentBoard[cell.r][cell.c],
              lockedBy: opponent,
            };
          }

          await playCourtSequence({
            actor,
            actionType: 'PERIMETER_LOCK',
            accuracy: 0,
            isScored: false,
            isBlocked: false,
            isStolen: false,
            isUnblockable: false,
            isZoneShot: false,
            pointsAwarded: 0,
            calloutText: 'LOCKDOWN CLAMPS!',
            calloutSub: '3 RIVAL GEMS FROZEN FOR 1 TURN',
            calloutColor: '#10B981',
            speedLines: maxLen >= 4,
            showCutIn: maxLen >= 4,
          });
          setCommentary(
            `PERIMETER LOCKDOWN! ${actorName} clamps down and freezes 3 gems for 1 turn!`
          );
        } else {
          await playCourtSequence({
            actor,
            actionType: 'ZONE_CHARGE',
            accuracy: 0,
            isScored: false,
            isBlocked: false,
            isStolen: false,
            isUnblockable: false,
            isZoneShot: false,
            pointsAwarded: 0,
            calloutText: 'AURA CHARGE!',
            calloutSub: 'DEFENSIVE FOCUS',
            calloutColor: '#E879F9',
            speedLines: false,
            showCutIn: false,
          });
        }
      }

      // Commit updated scores, meters, and buffs
      stateRef.current.playerScore = pScore;
      stateRef.current.cpuScore = cScore;
      stateRef.current.playerZone = pZone;
      stateRef.current.cpuZone = cZone;
      stateRef.current.playerZoneActive = pZoneAct;
      stateRef.current.cpuZoneActive = cZoneAct;
      stateRef.current.playerBlockShield = pShield;
      stateRef.current.cpuBlockShield = cShield;
      stateRef.current.playerContestDebuff = pContest;
      stateRef.current.cpuContestDebuff = cContest;

      setPlayerScore(pScore);
      setCpuScore(cScore);
      setPlayerZone(pZone);
      setCpuZone(cZone);
      setPlayerZoneActive(pZoneAct);
      setCpuZoneActive(cZoneAct);
      setPlayerBlockShield(pShield);
      setCpuBlockShield(cShield);
      setPlayerContestDebuff(pContest);
      setCpuContestDebuff(cContest);

      if (pScore >= WINNING_SCORE || cScore >= WINNING_SCORE) {
        sfx.playBuzzer();
        stateRef.current.gameState = 'GAME_OVER';
        setGameState('GAME_OVER');
        return { nextTurn: 'PLAYER', isGameOver: true };
      }

      // Strict 1-for-1 Turn & Possession Transition
      let nextTurn: TurnOwner = actor === 'PLAYER' ? 'CPU' : 'PLAYER';

      if (possessionEnded) {
        const newOwner: TurnOwner = curPossession === 'PLAYER' ? 'CPU' : 'PLAYER';
        curPossession = newOwner;
        curClock = MAX_SHOT_CLOCK;
        // Always alternate 1-for-1 after a shot/block!
        nextTurn = actor === 'PLAYER' ? 'CPU' : 'PLAYER';
      } else if (ballWasStolen) {
        nextTurn = 'PLAYER';
      } else {
        if (isActorOnOffense && !grantFreeExtraTurn) {
          curClock -= 1;
          if (curClock <= 0) {
            sfx.playBuzzer();
            const newOwner: TurnOwner = curPossession === 'PLAYER' ? 'CPU' : 'PLAYER';
            curPossession = newOwner;
            curClock = MAX_SHOT_CLOCK;
            nextTurn = actor === 'PLAYER' ? 'CPU' : 'PLAYER';
            setCommentary(
              `SHOT CLOCK VIOLATION! ${actorName} used 3 moves without shooting — automatic turnover!`
            );
          }
        }

        if (grantFreeExtraTurn && curClock > 0) {
          nextTurn = actor;
          setCommentary((prev) => `${prev} — HEAT CHECK! FREE EXTRA TURN!`);
        }
      }

      // Ensure valid moves exist for nextTurn
      if (findAllValidMoves(currentBoard, nextTurn).length === 0) {
        const unlockedBoard = currentBoard.map((row) =>
          row.map((g) => (g.lockedBy === nextTurn ? { ...g, lockedBy: null } : g))
        );
        if (findAllValidMoves(unlockedBoard, nextTurn).length > 0) {
          currentBoard = unlockedBoard;
        } else {
          currentBoard = generateInitialBoard();
          setCommentary('DEADLOCK ON THE HARDWOOD — BOARD AUTO-SHUFFLED!');
        }
      }

      stateRef.current.board = currentBoard;
      stateRef.current.possession = curPossession;
      stateRef.current.shotClock = curClock;

      setBoard(currentBoard);
      setPossession(curPossession);
      setShotClock(curClock);

      return { nextTurn, isGameOver: false };
    },
    [addFloatingText, playCourtSequence, triggerSlashZoneBanner]
  );

  // ============================================================================
  // STRICT ASYNC STATE QUEUE: executeMove (Phase 1 Cascades -> Phase 2 Court)
  // ============================================================================

  const executeMove = useCallback(
    async (r1: number, c1: number, r2: number, c2: number, actor: TurnOwner) => {
      const s = stateRef.current;
      if (s.gameState !== 'PLAYING' || isProcessingRef.current) return;

      if (
        actor === 'PLAYER' &&
        (s.board[r1]?.[c1]?.lockedBy === 'PLAYER' || s.board[r2]?.[c2]?.lockedBy === 'PLAYER')
      ) {
        sfx.playInvalid();
        setInvalidPair(`${r1},${c1}-${r2},${c2}`);
        setTimeout(() => setInvalidPair(null), 300);
        return;
      }

      const nextBoard = cloneBoard(s.board);
      const temp = { ...nextBoard[r1][c1], row: r2, col: c2 };
      nextBoard[r1][c1] = { ...nextBoard[r2][c2], row: r1, col: c1 };
      nextBoard[r2][c2] = temp;

      const initialMatches = findMatches(nextBoard);
      if (initialMatches.length === 0) {
        if (actor === 'PLAYER') {
          sfx.playInvalid();
          setSelectedCell(null);
          setInvalidPair(`${r1},${c1}-${r2},${c2}`);
          setTimeout(() => setInvalidPair(null), 280);
        }
        return;
      }

      isProcessingRef.current = true;
      processingStartedAtRef.current = performance.now();
      stateRef.current.isBusy = true;
      setIsBusy(true);
      setSelectedCell(null);
      setCpuCursor(null);

      let scheduledNextTurn: TurnOwner = actor === 'PLAYER' ? 'CPU' : 'PLAYER';
      let isMatchOver = false;

      try {
        sfx.playSwap();
        setBoard(nextBoard);
        await new Promise((res) => setTimeout(res, 140));

        // PHASE 1: Completely resolve 100% of board cascades & gravity drops FIRST
        const { settledBoard, collectedMatches, cascadeCount } = await resolveBoardCascades(
          nextBoard,
          actor
        );

        if (actor === 'PLAYER' && cascadeCount > stats.maxCombo) {
          setStats((prev) => ({ ...prev, maxCombo: cascadeCount }));
        }

        // Refresh watchdog timestamp before Phase 2 Court Animation begins
        processingStartedAtRef.current = performance.now();

        // PHASE 2: Only after cascades finish 100%, resolve top-screen court shot/block/steal
        if (collectedMatches.length > 0) {
          const outcome = await resolveCourtAction(
            settledBoard,
            collectedMatches,
            cascadeCount,
            actor
          );
          scheduledNextTurn = outcome.nextTurn;
          isMatchOver = outcome.isGameOver;
        }
      } catch (err) {
        console.error('Turn queue execution error:', err);
        scheduledNextTurn = 'PLAYER';
      } finally {
        // Release ALL processing locks BEFORE advancing turn so the next turn's effect never sees isProcessingRef === true
        courtAnimRef.current.active = false;
        setCpuCursor(null);
        isProcessingRef.current = false;
        processingStartedAtRef.current = 0;
        stateRef.current.isBusy = false;
        setIsBusy(false);

        if (!isMatchOver && stateRef.current.gameState === 'PLAYING') {
          stateRef.current.turn = scheduledNextTurn;
          if (scheduledNextTurn === 'CPU') {
            cpuTurnStartedAtRef.current = performance.now();
          }
          setTurn(scheduledNextTurn);
          setTurnSeq((seq) => seq + 1);
        }
      }
    },
    [resolveBoardCascades, resolveCourtAction, stats.maxCombo]
  );

  const executeMoveRef = useRef(executeMove);
  useEffect(() => {
    executeMoveRef.current = executeMove;
  }, [executeMove]);

  const selectBestCpuMove = useCallback((currentBoard: Gem[][]): ValidMove | null => {
    const s = stateRef.current;
    const validMoves = findAllValidMoves(currentBoard, 'CPU');
    if (validMoves.length === 0) return null;

    const cpuOnOffense = s.possession === 'CPU';
    const scoredMoves = validMoves.map((m) => {
      let score = m.maxMatchSize * 22 + (m.isLOrT ? 35 : 0);
      if (cpuOnOffense) {
        if (s.shotClock === MAX_SHOT_CLOCK && !s.cpuZoneActive) {
          if (m.primaryColor === 'PURPLE') score += 45;
        } else if (m.primaryColor !== 'PURPLE') {
          score += s.shotClock === 1 ? 80 : 35;
          if (s.cpuZoneActive && m.primaryColor === 'GREEN') score += 50;
          if (
            s.playerBlockShield &&
            (m.primaryColor === 'ORANGE' || m.primaryColor === 'BLUE')
          ) {
            score -= 35;
          }
        }
      } else {
        if (m.primaryColor === 'BLUE') score += 32;
        if (m.primaryColor === 'ORANGE' && !s.cpuBlockShield) score += 26;
        if (m.primaryColor === 'RED' && !s.playerContestDebuff) score += 24;
        if (m.primaryColor === 'GREEN') score += 22;
      }
      return { move: m, score: score + Math.random() * 6 };
    });

    scoredMoves.sort((a, b) => b.score - a.score);
    return scoredMoves[0].move;
  }, []);

  // ============================================================================
  // BULLETPROOF CPU TURN SCHEDULER (LISTENS TO turn AND turnSeq!)
  // ============================================================================

  useEffect(() => {
    if (gameState !== 'PLAYING' || turn !== 'CPU') return;

    cpuTurnStartedAtRef.current = performance.now();
    let didExecute = false;

    const forceOrExecuteCpuMove = async () => {
      if (didExecute) return;
      if (stateRef.current.gameState !== 'PLAYING' || stateRef.current.turn !== 'CPU') return;
      if (isProcessingRef.current) return;

      didExecute = true;

      try {
        const s = stateRef.current;

        if (s.cpuZone >= 100 && !s.cpuZoneActive && s.possession === 'CPU') {
          sfx.playZoneActivate();
          setCpuZoneActive(true);
          stateRef.current.cpuZoneActive = true;
          const cpuProf = FIGHTER_CONFIG[s.cpuFighter || 'AKIRA'];
          triggerSlashZoneBanner(
            cpuProf.zoneTitle,
            cpuProf.zoneSubtitle,
            s.cpuFighter || 'AKIRA'
          );
          setCommentary(
            `RIVAL ${cpuProf.name} ACTIVATES ${cpuProf.zoneTitle}! NEXT SHOT 100% +1 BONUS PT!`
          );
        }

        let boardToUse = stateRef.current.board;
        let chosen = selectBestCpuMove(boardToUse);

        if (!chosen) {
          const unlocked = boardToUse.map((row) =>
            row.map((g) => (g.lockedBy === 'CPU' ? { ...g, lockedBy: null } : g))
          );
          chosen = selectBestCpuMove(unlocked);
          if (chosen) {
            boardToUse = unlocked;
            stateRef.current.board = unlocked;
            setBoard(unlocked);
          }
        }

        if (!chosen) {
          const fresh = generateInitialBoard();
          boardToUse = fresh;
          stateRef.current.board = fresh;
          setBoard(fresh);
          chosen = selectBestCpuMove(fresh);
        }

        if (chosen) {
          await executeMoveRef.current(chosen.r1, chosen.c1, chosen.r2, chosen.c2, 'CPU');
        } else {
          isProcessingRef.current = false;
          setIsBusy(false);
          setTurn('PLAYER');
          setTurnSeq((seq) => seq + 1);
        }
      } catch (err) {
        console.error('CPU execution failsafe caught error:', err);
        isProcessingRef.current = false;
        setIsBusy(false);
        setTurn('PLAYER');
        setTurnSeq((seq) => seq + 1);
      }
    };

    const previewTimer1 = setTimeout(() => {
      if (didExecute || stateRef.current.turn !== 'CPU') return;
      const move = selectBestCpuMove(stateRef.current.board);
      if (move) {
        setCpuCursor({ from: { row: move.r1, col: move.c1 }, to: null });
      }
    }, 280);

    const previewTimer2 = setTimeout(() => {
      if (didExecute || stateRef.current.turn !== 'CPU') return;
      const move = selectBestCpuMove(stateRef.current.board);
      if (move) {
        setCpuCursor({
          from: { row: move.r1, col: move.c1 },
          to: { row: move.r2, col: move.c2 },
        });
      }
    }, 580);

    const moveTimer = setTimeout(() => {
      forceOrExecuteCpuMove();
    }, 900);

    return () => {
      clearTimeout(previewTimer1);
      clearTimeout(previewTimer2);
      clearTimeout(moveTimer);
    };
  }, [gameState, turn, turnSeq, selectBestCpuMove, triggerSlashZoneBanner]);

  // ============================================================================
  // GLOBAL 2-SECOND WATCHDOG TIMER (GUARANTEES ZERO FREEZES OR SOFT-LOCKS)
  // ============================================================================

  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const watchdogInterval = setInterval(() => {
      const now = performance.now();
      const s = stateRef.current;
      if (s.gameState !== 'PLAYING') return;

      // 1. If isProcessingRef has been locked for > 2.0 seconds without refreshing, force-unlock!
      if (
        isProcessingRef.current &&
        processingStartedAtRef.current > 0 &&
        now - processingStartedAtRef.current > 2000
      ) {
        courtAnimRef.current.active = false;
        isProcessingRef.current = false;
        processingStartedAtRef.current = 0;
        setCpuCursor(null);
        stateRef.current.isBusy = false;
        setIsBusy(false);
        const fallbackNext: TurnOwner = s.turn === 'CPU' ? 'PLAYER' : 'CPU';
        stateRef.current.turn = fallbackNext;
        if (fallbackNext === 'CPU') {
          cpuTurnStartedAtRef.current = now;
        }
        setTurn(fallbackNext);
        setTurnSeq((seq) => seq + 1);
        return;
      }

      // 2. If it's CPU's turn and CPU hasn't started processing within 2.0 seconds, force CPU move or advance!
      if (
        s.turn === 'CPU' &&
        !isProcessingRef.current &&
        cpuTurnStartedAtRef.current > 0 &&
        now - cpuTurnStartedAtRef.current > 2000
      ) {
        cpuTurnStartedAtRef.current = now;
        const move = selectBestCpuMove(s.board);
        if (move) {
          executeMoveRef.current(move.r1, move.c1, move.r2, move.c2, 'CPU');
        } else {
          const fresh = generateInitialBoard();
          stateRef.current.board = fresh;
          setBoard(fresh);
          stateRef.current.turn = 'PLAYER';
          setTurn('PLAYER');
          setTurnSeq((seq) => seq + 1);
        }
      }
    }, 400);

    return () => clearInterval(watchdogInterval);
  }, [gameState, selectBestCpuMove]);

  // ============================================================================
  // PLAYER GEM INTERACTION (CLICK/TAP & POINTER DRAG SWAPPING)
  // ============================================================================

  const handleCellPointerDown = (row: number, col: number, e: React.PointerEvent) => {
    if (gameState !== 'PLAYING' || turn !== 'PLAYER' || isBusy || isProcessingRef.current) return;
    if (board[row][col].lockedBy === 'PLAYER') {
      sfx.playInvalid();
      return;
    }

    dragStartRef.current = { row, col, x: e.clientX, y: e.clientY };

    if (!selectedCell) {
      setSelectedCell({ row, col });
    } else if (selectedCell.row === row && selectedCell.col === col) {
      setSelectedCell(null);
    } else {
      const dist = Math.abs(selectedCell.row - row) + Math.abs(selectedCell.col - col);
      if (dist === 1) {
        dragStartRef.current = null;
        executeMove(selectedCell.row, selectedCell.col, row, col, 'PLAYER');
      } else {
        setSelectedCell({ row, col });
      }
    }
  };

  const handleCellPointerMove = (e: React.PointerEvent) => {
    if (
      !dragStartRef.current ||
      gameState !== 'PLAYING' ||
      turn !== 'PLAYER' ||
      isBusy ||
      isProcessingRef.current
    )
      return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const threshold = 22;

    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      const { row, col } = dragStartRef.current;
      let targetRow = row;
      let targetCol = col;

      if (Math.abs(dx) > Math.abs(dy)) {
        targetCol += dx > 0 ? 1 : -1;
      } else {
        targetRow += dy > 0 ? 1 : -1;
      }

      dragStartRef.current = null;
      if (targetRow >= 0 && targetRow < GRID_SIZE && targetCol >= 0 && targetCol < GRID_SIZE) {
        executeMove(row, col, targetRow, targetCol, 'PLAYER');
      }
    }
  };

  const handleCellPointerUp = () => {
    dragStartRef.current = null;
  };

  const handleActivateZone = () => {
    if (gameState !== 'PLAYING' || turn !== 'PLAYER' || isBusy || isProcessingRef.current) return;
    if (playerZone < 100 || playerZoneActive) return;

    sfx.playZoneActivate();
    setPlayerZoneActive(true);
    stateRef.current.playerZoneActive = true;
    const p1Prof = FIGHTER_CONFIG[playerFighter];
    // Slide active fighter's zone_banner.jpg across the screen for 0.9 seconds!
    triggerSlashZoneBanner(p1Prof.zoneTitle, p1Prof.zoneSubtitle, playerFighter);
    setCommentary(
      `${p1Prof.name} ACTIVATES ${p1Prof.zoneTitle}! Next shot has 100% Accuracy +1 BONUS POINT!`
    );
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      spawnCanvasParticles(rect.width * 0.3, rect.height * 0.6, p1Prof.auraHex, 36);
    }
  };

  const handleStartMatch = () => {
    sfx.playSwap();
    courtAnimRef.current.active = false;
    zoneBannerRef.current.active = false;
    isProcessingRef.current = false;
    processingStartedAtRef.current = 0;
    p1AfterimagesRef.current = [];
    cpuAfterimagesRef.current = [];
    const freshBoard = generateInitialBoard();
    stateRef.current.board = freshBoard;
    stateRef.current.turn = 'PLAYER';
    stateRef.current.possession = 'PLAYER';
    stateRef.current.shotClock = MAX_SHOT_CLOCK;
    stateRef.current.isBusy = false;

    setBoard(freshBoard);
    setPlayerScore(0);
    setCpuScore(0);
    setPlayerZone(0);
    setCpuZone(0);
    setPlayerZoneActive(false);
    setCpuZoneActive(false);
    setPlayerBlockShield(false);
    setCpuBlockShield(false);
    setPlayerContestDebuff(false);
    setCpuContestDebuff(false);
    setPossession('PLAYER');
    setTurn('PLAYER');
    setTurnSeq(0);
    setShotClock(MAX_SHOT_CLOCK);
    setSelectedCell(null);
    setCpuCursor(null);
    setIsBusy(false);
    setStats({
      playerShotsMade: 0,
      playerShotsAttempted: 0,
      playerThreesMade: 0,
      playerBlocksSteals: 0,
      maxCombo: 1,
    });
    const p1Prof = FIGHTER_CONFIG[playerFighter];
    setCommentary(
      `TIP OFF WON BY ${p1Prof.name}! You have 3 moves on the Shot Clock to create your shot!`
    );
    setGameState('PLAYING');
  };

  const toggleMute = () => {
    sfx.muted = !muted;
    setMuted(!muted);
  };

  const isPlayerOffense = possession === 'PLAYER';
  const isPlayerTurnToSwap = turn === 'PLAYER' && !isBusy;
  const activeP1Profile = FIGHTER_CONFIG[playerFighter];
  const activeCpuProfile = FIGHTER_CONFIG[cpuFighter];

  // ============================================================================
  // RENDER UI
  // ============================================================================

  return (
    <div
      className="w-full h-dvh bg-[#03050C] flex items-center justify-center overflow-hidden select-none"
      onPointerUp={handleCellPointerUp}
    >
      {/* 9:16 VERTICAL SPLIT-SCREEN MOBILE CONTAINER (max-w-[450px], h-dvh) */}
      <div className="relative w-full max-w-[450px] h-dvh flex flex-col bg-[#060A18] border-x-2 border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.12)] overflow-hidden">
        {/* ====================================================================
            TOP 42% — 2.5D ANIME COURT CANVAS & COMMENTARY BAR
        ==================================================================== */}
        <section className="relative w-full h-[42%] flex flex-col bg-[#03050C] border-b-2 border-cyan-400/60 overflow-hidden shrink-0">
          {/* Top Arcade Ticker Bar */}
          <div className="relative z-10 flex items-center justify-between gap-2 px-2.5 py-1 bg-gradient-to-r from-slate-950 via-[#09132C] to-slate-950 border-b border-cyan-500/30">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="font-display italic font-black text-xs tracking-wider text-cyan-400 shrink-0">
                ARENA
              </span>
              <span aria-hidden="true" className="text-slate-600 text-xs">
                ·
              </span>
              <p className="text-[11px] font-medium text-slate-100 truncate" title={commentary}>
                {commentary}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setGameState('START')}
                className="px-1.5 py-1 rounded bg-slate-900/90 hover:bg-slate-800 text-[10px] font-display font-bold tracking-wider text-cyan-300 hover:text-white border border-cyan-500/30 transition-colors cursor-pointer"
                title="Change Fighters / Matchup"
              >
                ROSTER
              </button>
              <button
                onClick={() => setShowGuideModal(true)}
                className="p-1.5 rounded bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 transition-colors cursor-pointer"
                title="Tactical Guide"
                aria-label="Tactical Guide"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={toggleMute}
                className="p-1.5 rounded bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 transition-colors cursor-pointer"
                title={muted ? 'Unmute Synth SFX' : 'Mute Synth SFX'}
                aria-label={muted ? 'Unmute Synth SFX' : 'Mute Synth SFX'}
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                onClick={handleStartMatch}
                className="p-1.5 rounded bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                title="Restart Match"
                aria-label="Restart Match"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive HTML5 2.5D Court Canvas */}
          <div className="relative flex-1 w-full h-full">
            <canvas ref={canvasRef} className="w-full h-full block" />

            {/* Top-Left & Top-Right Angled Arcade Fighting-Game Status Plates */}
            <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none gap-1.5">
              <div
                className={`clip-slant-left px-3 py-1 border-y border-l-2 shadow-lg flex items-center gap-1.5 ${
                  isPlayerOffense
                    ? 'bg-gradient-to-r from-cyan-950/95 to-slate-900/90 border-cyan-400 text-cyan-200'
                    : 'bg-gradient-to-r from-rose-950/95 to-slate-900/90 border-rose-500 text-rose-200'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500 border border-white shrink-0" />
                <span className="font-display italic font-black text-xs tracking-wider whitespace-nowrap">
                  {isPlayerOffense
                    ? `BALL: ${activeP1Profile.shortName} (OFFENSE)`
                    : `BALL: ${activeCpuProfile.shortName} (DEFENSE)`}
                </span>
              </div>

              <div
                className={`clip-slant-right px-3 py-1 border-y-2 shadow-lg ${
                  turn === 'PLAYER'
                    ? isPlayerOffense
                      ? 'bg-gradient-to-r from-cyan-400 to-sky-300 border-white text-slate-950'
                      : 'bg-gradient-to-r from-amber-400 to-orange-400 border-white text-slate-950'
                    : 'bg-gradient-to-r from-rose-600 to-rose-900 border-rose-300 text-white'
                }`}
              >
                <span className="block font-display italic font-black text-xs tracking-wider whitespace-nowrap">
                  {turn === 'PLAYER'
                    ? isBusy
                      ? 'RESOLVING MOVE...'
                      : isPlayerOffense
                      ? 'YOUR TURN: ATTACK!'
                      : 'YOUR TURN: DEFEND!'
                    : isPlayerOffense
                    ? "RIVAL'S TURN: DEFEND"
                    : "RIVAL'S TURN: ATTACK"}
                </span>
              </div>
            </div>

            {/* Active Buffs / Status Strip at Bottom of Court */}
            <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between pointer-events-none text-[10px] font-semibold">
              <div
                className="clip-slant-left flex items-center gap-1.5 bg-slate-950/90 border px-2.5 py-0.5"
                style={{ borderColor: activeP1Profile.auraHex }}
              >
                <span
                  className="font-display font-bold tracking-wide text-xs"
                  style={{ color: activeP1Profile.auraHex }}
                >
                  {activeP1Profile.name} {isPlayerOffense ? '· ATK' : '· DEF'}
                </span>
                {playerBlockShield && (
                  <span className="flex items-center gap-0.5 text-amber-400">
                    · <Shield className="w-2.5 h-2.5 inline" /> SHIELD
                  </span>
                )}
                {playerContestDebuff && <span className="text-rose-400">· -25% AIM</span>}
              </div>

              <div className="clip-hex-plate bg-slate-950/90 border border-slate-700 px-2.5 py-0.5 text-amber-300 text-[10px] tracking-widest font-display font-bold">
                WIN: {WINNING_SCORE} PTS
              </div>

              <div
                className="clip-slant-right flex items-center gap-1.5 bg-slate-950/90 border px-2.5 py-0.5"
                style={{ borderColor: activeCpuProfile.auraHex }}
              >
                <span
                  className="font-display font-bold tracking-wide text-xs"
                  style={{ color: activeCpuProfile.auraHex }}
                >
                  {activeCpuProfile.name} {!isPlayerOffense ? '· ATK' : '· DEF'}
                </span>
                {cpuBlockShield && (
                  <span className="flex items-center gap-0.5 text-amber-400">
                    · <Shield className="w-2.5 h-2.5 inline" /> SHIELD
                  </span>
                )}
                {cpuContestDebuff && <span className="text-cyan-300">· -25% AIM</span>}
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            MIDDLE 10% — SLEEK ARCADE FIGHTING-GAME HUD PLATES
        ==================================================================== */}
        <section className="relative w-full h-[10%] bg-gradient-to-b from-[#0D1633] via-[#091024] to-[#050914] border-b-2 border-slate-800/90 px-2 flex items-center justify-between gap-1.5 shrink-0">
          <div className="flex items-center gap-1 shrink-0">
            <div
              className={`clip-slant-left px-3 py-1 border-y-2 transition-all ${
                turn === 'PLAYER'
                  ? 'bg-gradient-to-br from-cyan-900/90 via-cyan-950 to-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                  : 'bg-slate-900/90 border-slate-700'
              }`}
              style={
                turn === 'PLAYER' ? { borderColor: activeP1Profile.auraHex } : undefined
              }
            >
              <div className="flex items-center gap-1.5">
                <div className="flex flex-col leading-none">
                  <span
                    className="text-[9px] font-display font-black tracking-wider"
                    style={{ color: activeP1Profile.auraHex }}
                  >
                    {activeP1Profile.name}
                  </span>
                  <span className="text-[8px] font-bold text-slate-400">
                    {isPlayerOffense ? 'OFFENSE' : 'DEFENSE'}
                  </span>
                </div>
                <span className="font-mono-num font-extrabold text-2xl text-white leading-none drop-shadow">
                  {playerScore}
                </span>
              </div>
            </div>

            <span className="font-display italic font-black text-xs text-amber-400 px-0.5">
              VS
            </span>

            <div
              className={`clip-slant-right px-3 py-1 border-y-2 transition-all ${
                turn === 'CPU'
                  ? 'bg-gradient-to-br from-rose-900/90 via-rose-950 to-slate-950 border-rose-500 shadow-[0_0_12px_rgba(255,30,86,0.25)]'
                  : 'bg-slate-900/90 border-slate-700'
              }`}
              style={
                turn === 'CPU' ? { borderColor: activeCpuProfile.auraHex } : undefined
              }
            >
              <div className="flex items-center gap-1.5">
                <span className="font-mono-num font-extrabold text-2xl text-white leading-none drop-shadow">
                  {cpuScore}
                </span>
                <div className="flex flex-col leading-none text-right">
                  <span
                    className="text-[9px] font-display font-black tracking-wider"
                    style={{ color: activeCpuProfile.auraHex }}
                  >
                    {activeCpuProfile.name}
                  </span>
                  <span className="text-[8px] font-bold text-slate-400">
                    {!isPlayerOffense ? 'OFFENSE' : 'DEFENSE'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Center: Dynamic Animated Shot Clock Hex Badge */}
          <div className="clip-hex-plate flex flex-col items-center justify-center px-3 py-1 bg-gradient-to-b from-slate-900 to-slate-950 border-y-2 border-amber-400/70 shadow-inner shrink-0">
            <div className="flex items-center gap-1">
              <span className="text-[9px] font-display font-black tracking-wider text-amber-400">
                CLOCK
              </span>
              <span
                className={`font-mono-num text-lg font-black leading-none ${
                  shotClock === 1 ? 'text-rose-500 animate-bounce' : 'text-white'
                }`}
              >
                {shotClock}
              </span>
            </div>
            <div className="flex gap-1 mt-0.5">
              {[1, 2, 3].map((pip) => (
                <span
                  key={pip}
                  className={`w-2.5 h-1 rounded-xs transition-colors ${
                    pip <= shotClock
                      ? shotClock === 1
                        ? 'bg-rose-500'
                        : 'bg-amber-400'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right: Pulsing Flame ZONE / OVERDRIVE Meter */}
          <div className="flex-1 min-w-[104px] max-w-[138px] flex flex-col justify-center">
            {playerZone >= 100 && !playerZoneActive ? (
              <button
                onClick={handleActivateZone}
                disabled={!isPlayerTurnToSwap}
                className="clip-slant-left w-full py-1.5 px-2 bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 text-slate-950 font-display italic font-black text-xs tracking-wider border-y-2 border-white shadow-[0_0_16px_rgba(0,240,255,0.5)] hover:brightness-110 active:scale-95 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <span className="flex items-center justify-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                  ACTIVATE ZONE!
                </span>
              </button>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[10px] font-display font-black tracking-wider">
                  <span className={playerZoneActive ? 'text-cyan-300' : 'text-fuchsia-300'}>
                    {playerZoneActive ? 'OVERDRIVE ON!' : 'ZONE AURA'}
                  </span>
                  <span className="font-mono-num text-white">{playerZone}%</span>
                </div>
                <div className="clip-slant-left w-full h-3 bg-slate-950 border border-fuchsia-500/50 overflow-hidden p-0.5">
                  <div
                    className={`h-full transition-all duration-300 ${
                      playerZoneActive
                        ? 'bg-gradient-to-r from-cyan-300 via-white to-cyan-400'
                        : 'bg-gradient-to-r from-fuchsia-600 via-purple-500 to-cyan-400'
                    }`}
                    style={{ width: `${playerZone}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ====================================================================
            BOTTOM 48% — 7x7 FLOATING 3D ARCADE GEM MATRIX (ZERO FLAT BOXES!)
        ==================================================================== */}
        <section className="relative w-full h-[48%] flex flex-col justify-between bg-[radial-gradient(ellipse_at_center,_#0D1836_0%,_#050814_100%)] p-2 shrink-0">
          <div className="clip-slant-left flex items-center justify-between gap-1 px-2.5 py-1 bg-slate-900/95 border-y border-slate-700/80 text-[10px]">
            <span
              className={`font-display italic font-black tracking-wider px-1.5 py-0.2 rounded-xs shrink-0 ${
                isPlayerOffense ? 'text-cyan-300' : 'text-amber-300'
              }`}
            >
              {isPlayerOffense ? 'OFFENSE:' : 'DEFENSE:'}
            </span>

            <div className="flex items-center justify-around flex-1 text-[10px] text-slate-200 font-semibold truncate">
              <span className="flex items-center gap-0.5 text-orange-400">
                <Flame className="w-3 h-3" />
                {isPlayerOffense ? '2PT' : '-25%'}
              </span>
              <span className="text-slate-700">·</span>
              <span className="flex items-center gap-0.5 text-cyan-300">
                <Zap className="w-3 h-3" />
                {isPlayerOffense ? 'Layup' : 'Steal'}
              </span>
              <span className="text-slate-700">·</span>
              <span className="flex items-center gap-0.5 text-amber-300">
                <Trophy className="w-3 h-3" />
                {isPlayerOffense ? 'Dunk' : 'Block'}
              </span>
              <span className="text-slate-700">·</span>
              <span className="flex items-center gap-0.5 text-emerald-400">
                <Crosshair className="w-3 h-3" />
                {isPlayerOffense ? '3PT' : 'Lock'}
              </span>
              <span className="text-slate-700">·</span>
              <span className="flex items-center gap-0.5 text-fuchsia-400">
                <Star className="w-3 h-3" />
                Zone
              </span>
            </div>
          </div>

          <div
            className="relative flex-1 w-full my-1 flex items-center justify-center overflow-hidden"
            onPointerMove={handleCellPointerMove}
          >
            <div
              className={`relative w-full h-full max-w-[412px] max-h-[412px] aspect-square grid grid-cols-7 grid-rows-7 gap-0.5 p-1.5 rounded-2xl bg-[#040711]/90 border-2 shadow-[inset_0_0_28px_rgba(0,240,255,0.12)] transition-transform duration-150 ${
                gridShake ? 'scale-[0.985] translate-y-0.5' : ''
              } ${
                isPlayerTurnToSwap
                  ? isPlayerOffense
                    ? 'border-cyan-400/60'
                    : 'border-amber-400/60'
                  : 'border-rose-500/40'
              }`}
              style={{
                backgroundImage:
                  'radial-gradient(circle at 50% 50%, rgba(14, 165, 233, 0.08) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              {board.map((row, rIdx) =>
                row.map((gem, cIdx) => {
                  const cfg = GEM_CONFIG[gem.color];
                  const isSelected =
                    selectedCell?.row === rIdx && selectedCell?.col === cIdx;
                  const isCpuFrom =
                    cpuCursor?.from.row === rIdx && cpuCursor?.from.col === cIdx;
                  const isCpuTo =
                    cpuCursor?.to?.row === rIdx && cpuCursor?.to?.col === cIdx;
                  const isLockedForPlayer = gem.lockedBy === 'PLAYER';
                  const isLockedForCpu = gem.lockedBy === 'CPU';
                  const isInvalid = invalidPair?.includes(`${rIdx},${cIdx}`) ?? false;

                  return (
                    <button
                      key={gem.id}
                      type="button"
                      onPointerDown={(e) => handleCellPointerDown(rIdx, cIdx, e)}
                      disabled={!isPlayerTurnToSwap}
                      aria-label={`${cfg.name} at row ${rIdx + 1} column ${cIdx + 1}`}
                      className={`group relative w-full h-full flex items-center justify-center bg-transparent border-0 outline-none cursor-pointer touch-none transition-transform duration-150 ${
                        gem.isNew ? 'animate-gem-drop' : 'animate-token-bob'
                      } ${
                        gem.isMatched
                          ? 'animate-gem-shatter'
                          : 'hover:scale-110 active:scale-90'
                      } ${
                        isSelected
                          ? 'scale-112 z-20'
                          : isCpuFrom || isCpuTo
                          ? 'scale-110 z-20'
                          : ''
                      } ${isInvalid ? 'translate-x-1.5' : ''}`}
                      style={{
                        animationDelay: gem.isNew
                          ? '0ms'
                          : `${((rIdx * 7 + cIdx) % 7) * 180}ms`,
                      }}
                    >
                      <span
                        className={`absolute inset-1 rounded-full transition-opacity duration-200 pointer-events-none ${
                          isSelected
                            ? 'opacity-100 ring-2 ring-cyan-300 shadow-[0_0_16px_#00F0FF]'
                            : isCpuFrom || isCpuTo
                            ? 'opacity-100 ring-2 ring-rose-400 shadow-[0_0_16px_#FF1E56]'
                            : 'opacity-0 group-hover:opacity-75'
                        }`}
                        style={{
                          background: `radial-gradient(circle, ${cfg.glowRgba} 0%, transparent 72%)`,
                        }}
                      />

                      <ArcadeGemToken
                        color={gem.color}
                        className="relative z-10 w-[92%] h-[92%] drop-shadow-[0_4px_6px_rgba(0,0,0,0.65)]"
                      />

                      {(isLockedForPlayer || isLockedForCpu) && (
                        <div
                          className={`absolute inset-1 z-20 rounded-full flex items-center justify-center backdrop-blur-[1px] ${
                            isLockedForPlayer
                              ? 'bg-rose-950/80 ring-2 ring-rose-400'
                              : 'bg-emerald-950/80 ring-2 ring-emerald-400'
                          }`}
                          title={
                            isLockedForPlayer
                              ? 'Locked by Rival Perimeter Lockdown (1 Turn)'
                              : 'Locked by Your Perimeter Lockdown (1 Turn)'
                          }
                        >
                          <Lock className="w-4 h-4 text-white drop-shadow" />
                        </div>
                      )}

                      {isCpuFrom && (
                        <span className="absolute -top-1 -right-1 z-30 bg-rose-600 text-white text-[8px] font-display font-black px-1.5 py-0.2 rounded-full border border-white shadow">
                          RIVAL
                        </span>
                      )}
                    </button>
                  );
                })
              )}

              <canvas
                ref={gridFxCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none z-25"
              />

              {floatingTexts.map((ft) => (
                <div
                  key={ft.id}
                  style={{
                    top: `${(ft.row / GRID_SIZE) * 100 + 4}%`,
                    left: `${(ft.col / GRID_SIZE) * 100 + 6}%`,
                  }}
                  className="absolute z-30 pointer-events-none -translate-x-1/2 -translate-y-1/2 animate-float-up flex flex-col items-center"
                >
                  <span
                    style={{ backgroundColor: ft.color }}
                    className="clip-slant-left px-2 py-0.5 text-slate-950 font-display italic font-black text-xs tracking-wide border border-white shadow-lg whitespace-nowrap"
                  >
                    {ft.text}
                  </span>
                  {ft.subtext && (
                    <span className="mt-0.5 px-1.5 py-0.2 bg-slate-950/95 text-white font-mono-num text-[9px] font-bold border border-slate-700 rounded-full whitespace-nowrap">
                      {ft.subtext}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between px-2 py-0.5 text-[11px]">
            <span
              className={`font-display italic tracking-wider uppercase font-black ${
                turn === 'PLAYER'
                  ? isPlayerOffense
                    ? 'text-cyan-300'
                    : 'text-amber-300'
                  : 'text-rose-400'
              }`}
            >
              {turn === 'PLAYER'
                ? isBusy
                  ? 'EXECUTING PLAY...'
                  : isPlayerOffense
                  ? 'YOUR TURN: ATTACK! (SWAP GEMS TO SHOOT)'
                  : 'YOUR TURN: DEFEND! (STEAL / BLOCK / CONTEST)'
                : `RIVAL'S TURN — ${activeCpuProfile.name} IS MOVING...`}
            </span>
            <span className="font-mono-num text-[10px] text-slate-400">
              3=BASE · 4=HIGH · 5=EXTRA · 6+=100%
            </span>
          </div>
        </section>

        {/* ====================================================================
            START OVERLAY ("TIP OFF" + OPEN 6-FIGHTER CHARACTER SELECTION)
        ==================================================================== */}
        {gameState === 'START' && (
          <div className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-between p-4 text-center overflow-y-auto">
            <div className="w-full pt-0.5">
              <span className="font-display italic font-bold text-xs tracking-widest text-cyan-400">
                1V1 ANIME BASKETBALL MATCH-3 BATTLE
              </span>
              <h1 className="font-display italic font-black text-4xl tracking-tight text-white drop-shadow-[0_3px_0_#FF1E56]">
                HOOP <span className="text-cyan-400">OVERDRIVE</span>
              </h1>
            </div>

            {/* Open Character Selection Panel (All 6 Fighters Selectable for Player 1 & CPU Rival!) */}
            <div className="w-full bg-slate-900/95 border border-cyan-500/40 rounded-xl p-2.5 text-left space-y-2 shadow-xl">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-display italic font-black text-xs tracking-wider text-cyan-300">
                    SELECT PLAYER 1: <span className="text-white">{activeP1Profile.name}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {activeP1Profile.archetype}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {FIGHTER_ROSTER.map((prof) => {
                    const selected = playerFighter === prof.id;
                    return (
                      <button
                        key={`p1-${prof.id}`}
                        type="button"
                        onClick={() => {
                          sfx.playSwap();
                          setPlayerFighter(prof.id);
                          stateRef.current.playerFighter = prof.id;
                        }}
                        className={`px-2 py-1.5 rounded border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-slate-800/95 shadow-md scale-[1.02]'
                            : 'bg-slate-950/80 border-slate-800 opacity-75 hover:opacity-100'
                        }`}
                        style={{
                          borderColor: selected ? prof.auraHex : undefined,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-display italic font-black text-xs tracking-wide"
                            style={{ color: prof.auraHex }}
                          >
                            {prof.name}
                          </span>
                          {prof.hasSpriteStrips && (
                            <span className="text-[8px] font-mono-num px-1 rounded bg-slate-900 text-slate-200 border border-slate-700">
                              2.5D
                            </span>
                          )}
                        </div>
                        <span className="block text-[9px] text-slate-400 truncate">
                          {prof.archetype}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-1.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-display italic font-black text-xs tracking-wider text-rose-400">
                    SELECT RIVAL (CPU): <span className="text-white">{activeCpuProfile.name}</span>
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {activeCpuProfile.archetype}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {FIGHTER_ROSTER.map((prof) => {
                    const selected = cpuFighter === prof.id;
                    return (
                      <button
                        key={`cpu-${prof.id}`}
                        type="button"
                        onClick={() => {
                          sfx.playSwap();
                          setCpuFighter(prof.id);
                          stateRef.current.cpuFighter = prof.id;
                        }}
                        className={`px-2 py-1.5 rounded border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-slate-800/95 shadow-md scale-[1.02]'
                            : 'bg-slate-950/80 border-slate-800 opacity-75 hover:opacity-100'
                        }`}
                        style={{
                          borderColor: selected ? prof.auraHex : undefined,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="font-display italic font-black text-xs tracking-wide"
                            style={{ color: prof.auraHex }}
                          >
                            {prof.name}
                          </span>
                          {prof.hasSpriteStrips && (
                            <span className="text-[8px] font-mono-num px-1 rounded bg-slate-900 text-slate-200 border border-slate-700">
                              2.5D
                            </span>
                          )}
                        </div>
                        <span className="block text-[9px] text-slate-400 truncate">
                          {prof.archetype}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="w-full bg-slate-900/95 border border-cyan-500/30 rounded-xl p-2.5 text-left space-y-1.5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                <span className="font-display italic font-black text-xs text-white tracking-wide">
                  ARCADE TOKENS & DUAL COURT ROLES
                </span>
                <span className="text-[10px] font-mono-num text-amber-400">
                  FIRST TO 15 PTS
                </span>
              </div>

              <div className="space-y-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 shrink-0">
                    <ArcadeGemToken color="RED" />
                  </div>
                  <div className="leading-tight">
                    <span className="font-bold text-orange-400">2PT BASKETBALL:</span>{' '}
                    <span className="text-slate-100">Offense: 2PT Jump Shot</span> ·{' '}
                    <span className="text-slate-400">Defense: -25% Rival Aim</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 shrink-0">
                    <ArcadeGemToken color="GREEN" />
                  </div>
                  <div className="leading-tight">
                    <span className="font-bold text-emerald-400">3PT PLASMA ORB:</span>{' '}
                    <span className="text-slate-100">Offense: Deep 3-Pointer</span> ·{' '}
                    <span className="text-slate-400">Defense: Lock 3 Gems</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 shrink-0">
                    <ArcadeGemToken color="BLUE" />
                  </div>
                  <div className="leading-tight">
                    <span className="font-bold text-cyan-300">VOLT SNEAKER:</span>{' '}
                    <span className="text-slate-100">Offense: Drive Layup (+15% Zone)</span> ·{' '}
                    <span className="text-slate-400">Defense: Steal Ball</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 shrink-0">
                    <ArcadeGemToken color="ORANGE" />
                  </div>
                  <div className="leading-tight">
                    <span className="font-bold text-amber-300">METEOR CROWN RIM:</span>{' '}
                    <span className="text-slate-100">Offense: Power Dunk</span> ·{' '}
                    <span className="text-slate-400">Defense: Block Shield</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 shrink-0">
                    <ArcadeGemToken color="PURPLE" />
                  </div>
                  <div className="leading-tight">
                    <span className="font-bold text-fuchsia-400">ZONE STAR CRYSTAL:</span>{' '}
                    <span className="text-slate-100">
                      Charges Overdrive Meter (+25% to +75%)
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-1 border-t border-slate-800 text-[10px] text-slate-400 flex items-center justify-between">
                <span>Match 4: High %</span>
                <span>·</span>
                <span className="text-cyan-300 font-semibold">Match 5: 92% + Extra Turn</span>
                <span>·</span>
                <span className="text-amber-300 font-semibold">6+/Combo: 100%</span>
              </div>
            </div>

            <button
              onClick={handleStartMatch}
              className="clip-slant-left w-full py-3 px-6 bg-gradient-to-r from-cyan-400 via-sky-300 to-cyan-400 hover:brightness-110 active:scale-98 text-slate-950 font-display italic font-black text-2xl tracking-wider border-y-2 border-white shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all cursor-pointer"
            >
              <span className="flex items-center justify-center gap-2">
                <Play className="w-6 h-6 fill-slate-950" />
                TIP OFF — {activeP1Profile.shortName} VS {activeCpuProfile.shortName}
              </span>
            </button>
          </div>
        )}

        {/* ====================================================================
            VICTORY / REMATCH OVERLAY
        ==================================================================== */}
        {gameState === 'GAME_OVER' && (
          <div className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-between p-6 text-center">
            <div className="pt-4">
              <span className="font-display italic font-bold text-sm tracking-widest text-amber-400">
                FINAL BUZZER · FULL TIME
              </span>
              <h2
                className={`mt-1 font-display italic font-black text-5xl tracking-tight ${
                  playerScore >= WINNING_SCORE ? 'text-cyan-400' : 'text-rose-500'
                }`}
              >
                {playerScore >= WINNING_SCORE ? 'VICTORY OVERDRIVE!' : 'RIVAL TAKES THE COURT'}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {playerScore >= WINNING_SCORE
                  ? `You dominated the paint and shattered ${activeCpuProfile.name}’s ankles!`
                  : `${activeCpuProfile.name} edged out the duel. Run it back for revenge!`}
              </p>
            </div>

            <div className="w-full bg-slate-900 border-2 border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-around">
                <div className="flex flex-col items-center">
                  <span
                    className="text-xs font-display font-bold tracking-wider"
                    style={{ color: activeP1Profile.auraHex }}
                  >
                    YOU ({activeP1Profile.name})
                  </span>
                  <span className="font-mono-num text-4xl font-extrabold text-white mt-1">
                    {playerScore}
                  </span>
                </div>
                <span className="font-display italic font-black text-xl text-slate-600">VS</span>
                <div className="flex flex-col items-center">
                  <span
                    className="text-xs font-display font-bold tracking-wider"
                    style={{ color: activeCpuProfile.auraHex }}
                  >
                    RIVAL ({activeCpuProfile.name})
                  </span>
                  <span className="font-mono-num text-4xl font-extrabold text-white mt-1">
                    {cpuScore}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3 grid grid-cols-2 gap-2.5 text-left text-xs">
                <div className="bg-slate-950/80 p-2.5 rounded border border-slate-800/80">
                  <span className="text-slate-400 block text-[10px]">FIELD GOAL %</span>
                  <span className="font-mono-num text-base font-bold text-white">
                    {stats.playerShotsAttempted > 0
                      ? `${Math.round((stats.playerShotsMade / stats.playerShotsAttempted) * 100)}%`
                      : '0%'}{' '}
                    <span className="text-xs text-slate-400 font-normal">
                      ({stats.playerShotsMade}/{stats.playerShotsAttempted})
                    </span>
                  </span>
                </div>

                <div className="bg-slate-950/80 p-2.5 rounded border border-slate-800/80">
                  <span className="text-slate-400 block text-[10px]">3-POINTERS MADE</span>
                  <span className="font-mono-num text-base font-bold text-emerald-400">
                    {stats.playerThreesMade}
                  </span>
                </div>

                <div className="bg-slate-950/80 p-2.5 rounded border border-slate-800/80">
                  <span className="text-slate-400 block text-[10px]">STEALS & BLOCKS</span>
                  <span className="font-mono-num text-base font-bold text-cyan-300">
                    {stats.playerBlocksSteals}
                  </span>
                </div>

                <div className="bg-slate-950/80 p-2.5 rounded border border-slate-800/80">
                  <span className="text-slate-400 block text-[10px]">MAX CASCADE COMBO</span>
                  <span className="font-mono-num text-base font-bold text-amber-400">
                    {stats.maxCombo}x
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartMatch}
              className="clip-slant-left w-full py-3.5 px-6 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 active:scale-98 text-slate-950 font-display italic font-black text-2xl tracking-wider border-y-2 border-white shadow-xl transition-all cursor-pointer"
            >
              <span className="flex items-center justify-center gap-2">
                <RotateCcw className="w-5 h-5 stroke-[2.5]" />
                PLAY AGAIN — REMATCH
              </span>
            </button>
          </div>
        )}

        {/* ====================================================================
            TACTICAL GUIDE MODAL
        ==================================================================== */}
        {showGuideModal && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full bg-slate-900 border-2 border-cyan-500/50 rounded-xl p-4 space-y-3 text-left shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="font-display italic font-black text-xl text-white">
                  TACTICAL COURT PLAYBOOK
                </h3>
                <button
                  onClick={() => setShowGuideModal(false)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Close Playbook"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2 text-xs text-slate-300">
                <p>
                  <strong className="text-amber-400">1-for-1 Alternating Turns & Shot Clock:</strong> Turns alternate 1-for-1 between you and Rival Akira #11. On Offense you have 3 moves on the Shot Clock before an automatic turnover. On Defense, match gems to Steal, Block, Contest, or Freeze gems!
                </p>
                <p>
                  <strong className="text-cyan-300">Match Accuracy Scaling:</strong>
                  <br />· <strong>Match 3:</strong> Base Accuracy (30% 3PT / 40% 2PT & Dunk / 55% Layup)
                  <br />· <strong>Match 4:</strong> High Accuracy (55% 3PT / 70% 2PT & Dunk / 80% Layup) + Cut-In!
                  <br />· <strong>Match 5 (or L/T):</strong> 92% Heat Check + Free Extra Turn!
                  <br />· <strong>Match 6+ or Cascade Combo:</strong> 100% Unblockable Finish!
                </p>
                <p>
                  <strong className="text-fuchsia-400">Meteor Overdrive (100% Zone):</strong> Click <em>ACTIVATE ZONE</em> before swapping to guarantee 100% shot accuracy and +1 bonus point on your next bucket!
                </p>
              </div>

              <button
                onClick={() => setShowGuideModal(false)}
                className="clip-slant-left w-full py-2 bg-cyan-400 text-slate-950 font-display italic font-black text-base tracking-wider cursor-pointer hover:brightness-110"
              >
                BACK TO THE COURT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
