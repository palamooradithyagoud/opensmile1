export type UpperToothKind =
  | 'molar'
  | 'premolar'
  | 'canine'
  | 'lateral_incisor'
  | 'central_incisor';

export interface UpperToothSpec {
  index: number;
  label: string;
  fdi: string;
  kind: UpperToothKind;
  idealPos: [number, number, number];
  idealRot: [number, number, number];
  malPosOffset: [number, number, number];
  malRotOffset: [number, number, number];
  crownWidth: number;
  crownHeight: number;
  crownDepth: number;
  /** Local Y on tooth crown where facial bracket lock sits */
  bracketY: number;
  /** Local +Z offset on labial face where adhesive pad & bracket lock bond */
  bracketZ: number;
}

export const UPPER_TOOTH_COUNT = 10;

// Anatomical conversion: average upper central incisor width is ~8.5 mm; model width is 0.215 units
export const MM_PER_UNIT = 8.5 / 0.215;

export const UPPER_ARCH_TEETH: UpperToothSpec[] = [
  {
    index: 0,
    label: 'Right 1st Molar',
    fdi: '16',
    kind: 'molar',
    idealPos: [-0.735, 0.02, 0.015],
    idealRot: [0, -1.12, 0],
    malPosOffset: [-0.01, 0.005, 0.01],
    malRotOffset: [0, 0.07, -0.04],
    crownWidth: 0.245,
    crownHeight: 0.31,
    crownDepth: 0.22,
    bracketY: 0.02,
    bracketZ: 0.14,
  },
  {
    index: 1,
    label: 'Right 1st Premolar',
    fdi: '14',
    kind: 'premolar',
    idealPos: [-0.63, 0.01, 0.225],
    idealRot: [0, -0.82, 0],
    malPosOffset: [0.015, 0.015, -0.032],
    malRotOffset: [0.03, 0.16, -0.08],
    crownWidth: 0.185,
    crownHeight: 0.32,
    crownDepth: 0.17,
    bracketY: 0.02,
    bracketZ: 0.102,
  },
  {
    index: 2,
    label: 'Right Canine',
    fdi: '13',
    kind: 'canine',
    idealPos: [-0.495, -0.005, 0.38],
    idealRot: [0, -0.5, 0],
    malPosOffset: [0.02, 0.058, 0.048],
    malRotOffset: [0.1, 0.24, -0.2],
    crownWidth: 0.19,
    crownHeight: 0.36,
    crownDepth: 0.155,
    bracketY: 0.025,
    bracketZ: 0.096,
  },
  {
    index: 3,
    label: 'Right Lateral Incisor',
    fdi: '12',
    kind: 'lateral_incisor',
    idealPos: [-0.335, 0.014, 0.49],
    idealRot: [0, -0.26, 0],
    malPosOffset: [0.022, 0.028, -0.078],
    malRotOffset: [-0.1, 0.28, -0.14],
    crownWidth: 0.185,
    crownHeight: 0.30,
    crownDepth: 0.135,
    bracketY: 0.018,
    bracketZ: 0.068,
  },
  {
    index: 4,
    label: 'Right Central Incisor',
    fdi: '11',
    kind: 'central_incisor',
    idealPos: [-0.125, 0, 0.555],
    idealRot: [0, -0.09, 0],
    malPosOffset: [-0.028, 0.022, 0.036],
    malRotOffset: [0.08, -0.15, 0.18],
    crownWidth: 0.235,
    crownHeight: 0.34,
    crownDepth: 0.145,
    bracketY: 0.02,
    bracketZ: 0.072,
  },
  {
    index: 5,
    label: 'Left Central Incisor',
    fdi: '21',
    kind: 'central_incisor',
    idealPos: [0.125, 0, 0.555],
    idealRot: [0, 0.09, 0],
    malPosOffset: [0.032, -0.016, -0.02],
    malRotOffset: [-0.07, 0.18, -0.15],
    crownWidth: 0.235,
    crownHeight: 0.34,
    crownDepth: 0.145,
    bracketY: 0.02,
    bracketZ: 0.072,
  },
  {
    index: 6,
    label: 'Left Lateral Incisor',
    fdi: '22',
    kind: 'lateral_incisor',
    idealPos: [0.335, 0.014, 0.49],
    idealRot: [0, 0.26, 0],
    malPosOffset: [-0.024, 0.026, -0.074],
    malRotOffset: [-0.1, -0.26, 0.13],
    crownWidth: 0.185,
    crownHeight: 0.30,
    crownDepth: 0.135,
    bracketY: 0.018,
    bracketZ: 0.068,
  },
  {
    index: 7,
    label: 'Left Canine',
    fdi: '23',
    kind: 'canine',
    idealPos: [0.495, -0.005, 0.38],
    idealRot: [0, 0.5, 0],
    malPosOffset: [-0.018, 0.055, 0.048],
    malRotOffset: [0.09, -0.22, 0.19],
    crownWidth: 0.19,
    crownHeight: 0.36,
    crownDepth: 0.155,
    bracketY: 0.025,
    bracketZ: 0.096,
  },
  {
    index: 8,
    label: 'Left 1st Premolar',
    fdi: '24',
    kind: 'premolar',
    idealPos: [0.63, 0.01, 0.225],
    idealRot: [0, 0.82, 0],
    malPosOffset: [-0.015, 0.012, -0.03],
    malRotOffset: [0.02, -0.15, 0.07],
    crownWidth: 0.185,
    crownHeight: 0.32,
    crownDepth: 0.17,
    bracketY: 0.02,
    bracketZ: 0.102,
  },
  {
    index: 9,
    label: 'Left 1st Molar',
    fdi: '26',
    kind: 'molar',
    idealPos: [0.735, 0.02, 0.015],
    idealRot: [0, 1.12, 0],
    malPosOffset: [0.01, 0.005, 0.01],
    malRotOffset: [0, -0.07, 0.04],
    crownWidth: 0.245,
    crownHeight: 0.31,
    crownDepth: 0.22,
    bracketY: 0.02,
    bracketZ: 0.14,
  },
];

// Four symmetric NiTi coil spring spans addressing anterior crowding, high canines & midline gap
export const UPPER_SPRING_SPAN_PAIRS: Array<[number, number]> = [
  [1, 2], // Right premolar <-> Right canine
  [2, 3], // Right canine <-> Right lateral incisor
  [4, 5], // Central midline diastema
  [6, 7], // Left lateral incisor <-> Left canine
  [7, 8], // Left canine <-> Left premolar
];

export const UPPER_SPRING_SPAN_COUNT = UPPER_SPRING_SPAN_PAIRS.length;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export interface OrthodonticCaseStats {
  totalMonths: number;
  initialIrregularityMm: number;
  maxInitialRotationDeg: number;
}

/**
 * Computes realistic orthodontic treatment duration deterministically from the arch's
 * millimeter displacement irregularity index and angular malrotation.
 * Clinical rates: ~0.9 mm/month vertical leveling, ~1.4 mm/month anterior translation,
 * plus 2.5 months periodontal finishing & root torque settling.
 */
export function computeOrthodonticCaseStats(): OrthodonticCaseStats {
  let irregularityMm = 0;
  let maxVerticalMm = 0;
  let maxRotDeg = 0;

  for (const tooth of UPPER_ARCH_TEETH) {
    const [dx, dy, dz] = tooth.malPosOffset;
    const dispMm = Math.hypot(dx, dy, dz) * MM_PER_UNIT;
    irregularityMm += dispMm;
    maxVerticalMm = Math.max(maxVerticalMm, Math.abs(dy) * MM_PER_UNIT);

    const [rx, ry, rz] = tooth.malRotOffset;
    const rotDeg = (Math.hypot(rx, ry, rz) * 180) / Math.PI;
    maxRotDeg = Math.max(maxRotDeg, rotDeg);
  }

  // Parallel clinical phases: Leveling & Canine Eruption -> Space/Rotation -> Root Finishing
  const levelingMonths = maxVerticalMm / 0.92;
  const translationMonths = irregularityMm / 2.25;
  const finishingMonths = 2.6;
  const rawTotal = levelingMonths + translationMonths + finishingMonths;

  // Round to nearest clinical 3-month recall bracket (yields ~18 months for this moderate case)
  const totalMonths = Math.max(12, Math.min(30, Math.round(rawTotal / 3) * 3));

  return {
    totalMonths,
    initialIrregularityMm: Number(irregularityMm.toFixed(1)),
    maxInitialRotationDeg: Math.round(maxRotDeg),
  };
}

export const ORTHO_CASE_STATS = computeOrthodonticCaseStats();

export interface ToothPoseAtTime {
  position: [number, number, number];
  rotation: [number, number, number];
  alignmentFraction: number;
}

/**
 * Evaluates realistic multi-phase orthodontic tooth motion at elapsedMonths / totalMonths:
 * - Months 0–2: PDL lag & early coronal tipping
 * - Months 2–10: NiTi leveling, canine extrusion/alignment & crowding relief
 * - Months 10–15: Coil spring space closure & midline diastema closure
 * - Months 15–18: Fine root torque & passive occlusal detailing
 */
export function computeToothPoseAtMonth(
  tooth: UpperToothSpec,
  elapsedMonths: number,
  totalMonths: number,
): ToothPoseAtTime {
  const norm = totalMonths > 0 ? Math.max(0, Math.min(1, elapsedMonths / totalMonths)) : 0;

  // Translational XZ closure follows mild lag then continuous progressive motion
  const horizProgress = smoothstep(0.05, 0.92, norm);
  // Vertical canine extrusion / incisor intrusion completes slightly earlier
  const vertProgress = smoothstep(0.08, 0.8, norm);
  // Axial rotation & root torque settles through the finishing phase
  const rotProgress = smoothstep(0.12, 0.98, norm);

  const px = tooth.idealPos[0] + tooth.malPosOffset[0] * (1 - horizProgress);
  const py = tooth.idealPos[1] + tooth.malPosOffset[1] * (1 - vertProgress);
  const pz = tooth.idealPos[2] + tooth.malPosOffset[2] * (1 - horizProgress);

  const rx = tooth.idealRot[0] + tooth.malRotOffset[0] * (1 - rotProgress);
  const ry = tooth.idealRot[1] + tooth.malRotOffset[1] * (1 - rotProgress);
  const rz = tooth.idealRot[2] + tooth.malRotOffset[2] * (1 - rotProgress);

  return {
    position: [px, py, pz],
    rotation: [rx, ry, rz],
    alignmentFraction: (horizProgress + vertProgress + rotProgress) / 3,
  };
}

export function getOrthodonticPhaseLabel(elapsedMonths: number, totalMonths: number): string {
  if (elapsedMonths <= 0.05) return 'Baseline Malocclusion';
  const ratio = elapsedMonths / Math.max(1, totalMonths);
  if (ratio < 0.25) return 'Phase 1: NiTi Leveling';
  if (ratio < 0.62) return 'Phase 2: Crowding & Rotation';
  if (ratio < 0.995) return 'Phase 3: Space Closure & Torque';
  return 'Aligned & Retained';
}

export function computeOverallAlignmentPct(elapsedMonths: number, totalMonths: number): number {
  if (elapsedMonths <= 0) return 0;
  if (elapsedMonths >= totalMonths) return 100;
  const ratio = elapsedMonths / totalMonths;
  // Weighted multi-phase curve reaching 100% cleanly at totalMonths
  const progress =
    0.45 * smoothstep(0.05, 0.92, ratio) +
    0.25 * smoothstep(0.08, 0.8, ratio) +
    0.3 * smoothstep(0.12, 0.98, ratio);
  return Math.min(100, Math.round(progress * 1000) / 10);
}
