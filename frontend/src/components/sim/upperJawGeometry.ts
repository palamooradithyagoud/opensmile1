import * as THREE from 'three';
import {
  UPPER_ARCH_TEETH,
  UpperToothKind,
  UpperToothSpec,
  computeToothPoseAtMonth,
} from './orthoBiometrics';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getArchCenterPoint(u: number): { x: number; z: number; nx: number; nz: number } {
  const s = clamp(u, -1, 1);
  const absS = Math.abs(s);
  const x = Math.sign(s) * (0.75 * Math.sin(absS * 1.18));
  const z = 0.575 - 0.565 * s * s;

  const eps = 0.01;
  const s2 = clamp(s + eps, -1, 1);
  const absS2 = Math.abs(s2);
  const x2 = Math.sign(s2) * (0.75 * Math.sin(absS2 * 1.18));
  const z2 = 0.575 - 0.565 * s2 * s2;
  const dx = x2 - x;
  const dz = z2 - z;
  const len = Math.hypot(dx, dz) || 1;
  return { x, z, nx: -dz / len, nz: dx / len };
}

/**
 * Builds a realistic, contoured U-shaped upper maxillary gingiva with curved alveolar mucosa,
 * subtle root eminences, scalloped collars, and interdental papillae.
 */
export function buildUpperMaxillaryGumGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BoxGeometry(2.0, 0.28, 1.0, 96, 16, 36);
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i); // [-1, 1]
    const vy = pos.getY(i); // [-0.14, 0.14]
    const vz = pos.getZ(i); // [-0.5, 0.5]

    const u = vx;
    const ny = vy / 0.14; // -1 = bottom tooth collar margin, +1 = superior vestibule
    const nz = vz / 0.5; // -1 = palatal side, +1 = labial/buccal side

    const { x: cx, z: cz, nx: archNx, nz: archNz } = getArchCenterPoint(u);

    const endRound = Math.pow(Math.max(0, Math.abs(u) - 0.84) / 0.16, 2);
    // Smooth organic superior taper & palatal fold rounding so there is no flat cylinder lip
    const topTaper = ny > -0.1 ? 1 - 0.44 * Math.pow((ny + 0.1) / 1.1, 1.45) : 1;
    const baseThick = (0.128 + 0.022 * Math.abs(u)) * (1 - 0.3 * endRound) * topTaper;

    // Subtle alveolar root ridge eminences along the front gingival fold
    let rootBulge = 0;
    if (nz > 0.25 && ny > -0.65) {
      const prelimX = cx + archNx * nz * baseThick;
      const prelimZ = cz + archNz * nz * baseThick;
      for (const tooth of UPPER_ARCH_TEETH) {
        const dt = Math.hypot((prelimX - tooth.idealPos[0]) / 0.09, (prelimZ - tooth.idealPos[2]) / 0.12);
        rootBulge = Math.max(rootBulge, 0.015 * Math.exp(-dt * dt) * (1 - ny * ny * 0.45));
      }
    }

    const latOffset =
      nz >= 0
        ? nz * baseThick + rootBulge
        : nz * (baseThick * (1.28 + 0.35 * clamp((ny + 1) * 0.5, 0, 1)));

    const x = cx + archNx * latOffset;
    const z = cz + archNz * latOffset;

    // Arch top drops slightly posteriorly & rounds smoothly backward
    const archTopSlope = ny > 0 ? -0.038 * u * u * ny : 0;
    const roundDrop = 0.072 * (endRound + Math.pow(nz, 2) * 0.6);
    let y = 0.23 + vy * 0.96 - ny * roundDrop * 0.52 + archTopSlope;

    if (ny < 0.28) {
      const botMix = THREE.MathUtils.smoothstep(-ny, -0.28, 1.0);
      let collarLift = 0;
      let socketRecess = 0;

      for (const tooth of UPPER_ARCH_TEETH) {
        const dx = (x - tooth.idealPos[0]) / (tooth.crownWidth * 0.53);
        const dz = (z - tooth.idealPos[2]) / (tooth.crownDepth * 0.58);
        const d = Math.hypot(dx, dz);

        if (d < 1.3) {
          collarLift = Math.max(collarLift, 0.042 * Math.exp(-Math.pow(d - 0.9, 2) / 0.14));
          if (d < 0.85) {
            socketRecess = Math.min(socketRecess, -0.1 * Math.pow(1 - d / 0.85, 1.25));
          }
        }
      }

      // Smooth coral-pink interdental papillae dropping between neighboring teeth
      let papillaDrop = 0;
      for (let tIdx = 0; tIdx < UPPER_ARCH_TEETH.length - 1; tIdx++) {
        const a = UPPER_ARCH_TEETH[tIdx];
        const b = UPPER_ARCH_TEETH[tIdx + 1];
        const mx = (a.idealPos[0] + b.idealPos[0]) * 0.5;
        const mz = (a.idealPos[2] + b.idealPos[2]) * 0.5;
        const dm = Math.hypot((x - mx) / 0.056, (z - mz) / 0.09);
        papillaDrop = Math.min(papillaDrop, -0.048 * Math.exp(-dm * dm));
      }

      y += (collarLift - socketRecess + papillaDrop) * botMix;
    }

    pos.setXYZ(i, x, y, z);
  }

  geom.computeVertexNormals();

  // Soft healthy coral gingiva gradient
  const attachedPink = new THREE.Color('#de7088');
  const marginRose = new THREE.Color('#c34b67');
  const superiorMucosa = new THREE.Color('#e895a8');
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    tmp.copy(attachedPink);

    const superiorMix = clamp((py - 0.21) / 0.14, 0, 1);
    tmp.lerp(superiorMucosa, superiorMix * 0.55);

    if (py < 0.19) {
      let nearCollar = 0;
      for (const tooth of UPPER_ARCH_TEETH) {
        const d = Math.hypot((px - tooth.idealPos[0]) / 0.14, (pz - tooth.idealPos[2]) / 0.12);
        nearCollar = Math.max(nearCollar, Math.exp(-Math.pow(d - 0.88, 2) / 0.26));
      }
      tmp.lerp(marginRose, nearCollar * 0.45);
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Builds glass-smooth superellipsoid maxillary teeth from a high-resolution SphereGeometry
 * with wide rounded chisel biting edges (incisors), pointed cusps (canines), and cusped
 * posterior occlusal surfaces — completely eliminating faceted box corners.
 */
export function buildAnatomicalUpperToothGeometry(
  kind: UpperToothKind,
  width: number,
  height: number,
  depth: number,
): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(0.5, 32, 24);
  const pos = geom.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i); // [-0.5, 0.5]
    const vy = pos.getY(i); // [-0.5, 0.5]
    const vz = pos.getZ(i); // [-0.5, 0.5]

    const ny = clamp(vy * 2, -1, 1); // -1 = bottom biting edge, +1 = root tip
    const rHoriz = Math.hypot(vx, vz) || 1e-5;
    const ux = vx / rHoriz; // unit cosine on ring
    const uz = vz / rHoriz; // unit sine on ring
    const ringFactor = clamp(rHoriz * 2, 0, 1); // 0 at pole, ~sqrt(1-ny^2) along wall

    let y = vy * height;

    if (kind === 'central_incisor' || kind === 'lateral_incisor') {
      // Superellipsoid horizontal curve keeps wide square-rounded chisel edge near ny=-0.92
      const wideEnvelope = Math.pow(Math.max(0.0, 1 - ny * ny), 0.18);
      const cervicalTaper = ny > 0.25 ? 1 - 0.22 * Math.pow((ny - 0.25) / 0.75, 1.3) : 1;
      const rx =
        ringFactor < 1e-4
          ? 0
          : Math.sign(ux) * Math.pow(Math.abs(ux), 0.78) * (width * 0.5) * wideEnvelope * cervicalTaper;

      // Keep chisel depth smoothly curved and thin toward incisal edge
      const depthEnv = Math.pow(Math.max(0.0, 1 - ny * ny), 0.34);
      const edgeThin =
        ny < 0.25
          ? 0.28 + 0.72 * Math.pow(clamp((ny + 1) / 1.25, 0, 1), 0.65)
          : 1 - 0.2 * Math.pow((ny - 0.25) / 0.75, 1.3);
      let rz = ringFactor < 1e-4 ? 0 : uz * (depth * 0.5) * depthEnv * edgeThin;
      if (uz < -0.15 && ny < 0.15 && ny > -0.82) {
        rz += 0.015 * (1 - ux * ux) * (1 - ny * ny);
      }

      if (kind === 'lateral_incisor' && ny < -0.5) {
        y += 0.016 * Math.pow(Math.abs(ux), 1.5) * ((-ny - 0.5) / 0.5);
      }
      // Subtle flattening along incisal edge so incisors read as crisp flat teeth
      if (ny < -0.84) {
        y = -0.84 * (height * 0.5) + (y + 0.84 * (height * 0.5)) * 0.32;
      }

      pos.setXYZ(i, rx, y + height * 0.09, rz);
    } else if (kind === 'canine') {
      const wideEnvelope = Math.pow(Math.max(0.0, 1 - ny * ny), 0.28);
      const cervicalTaper = ny > 0.18 ? 1 - 0.34 * Math.pow((ny - 0.18) / 0.82, 1.25) : 1;
      const cuspNarrow = ny < -0.35 ? 0.68 + 0.32 * ((ny + 1) / 0.65) : 1;
      const rx =
        ringFactor < 1e-4
          ? 0
          : ux * (width * 0.5) * wideEnvelope * cervicalTaper * cuspNarrow;

      const depthEnv = Math.pow(Math.max(0.0, 1 - ny * ny), 0.36);
      const depthCervicalTaper = ny > 0.18 ? 1 - 0.36 * Math.pow((ny - 0.18) / 0.82, 1.25) : 1;
      const labialRidge =
        uz > 0.18 && ny < 0.25 ? 0.014 * (1 - ux * ux) * (1 - ny * ny * 0.45) : 0;
      const rz =
        ringFactor < 1e-4
          ? 0
          : uz *
              (depth * 0.5) *
              depthEnv *
              depthCervicalTaper *
              (ny < 0.2 ? 0.38 + 0.62 * ((ny + 1) / 1.2) : 1) +
            labialRidge;

      if (ny < -0.3) {
        y += 0.042 * Math.pow(Math.abs(ux), 1.4) * ((-ny - 0.3) / 0.7);
      }
      pos.setXYZ(i, rx, y + height * 0.09, rz);
    } else if (kind === 'premolar') {
      const wideEnv = Math.pow(Math.max(0.002, 1 - ny * ny), 0.22);
      const rootTaper = ny > 0.3 ? 1 - 0.26 * ((ny - 0.3) / 0.7) : 1;
      const rx = Math.sign(ux) * Math.pow(Math.abs(ux), 0.84) * (width * 0.52) * wideEnv * rootTaper;
      const rz = Math.sign(uz) * Math.pow(Math.abs(uz), 0.84) * (depth * 0.52) * wideEnv * rootTaper;
      if (ny < -0.58) {
        const occMix = (-ny - 0.58) / 0.42;
        const groove = -0.02 * Math.exp(-(uz * uz) / 0.16);
        const cusps = 0.016 * Math.exp(-Math.pow(Math.abs(uz) - 0.6, 2) / 0.16);
        y -= (cusps + groove) * occMix;
      }
      pos.setXYZ(i, rx, y + height * 0.1, rz);
    } else {
      const wideEnv = Math.pow(Math.max(0.002, 1 - ny * ny), 0.2);
      const rootTaper = ny > 0.34 ? 1 - 0.28 * ((ny - 0.34) / 0.66) : 1;
      const rx = Math.sign(ux) * Math.pow(Math.abs(ux), 0.78) * (width * 0.52) * wideEnv * rootTaper;
      const rz = Math.sign(uz) * Math.pow(Math.abs(uz), 0.78) * (depth * 0.52) * wideEnv * rootTaper;
      if (ny < -0.55) {
        const occMix = (-ny - 0.55) / 0.45;
        const fossa = -0.022 * Math.exp(-(ux * ux + uz * uz) / 0.26);
        const cusp4 =
          0.02 *
          Math.exp(-Math.pow(Math.abs(ux) - 0.56, 2) / 0.16) *
          Math.exp(-Math.pow(Math.abs(uz) - 0.56, 2) / 0.16);
        y -= (cusp4 + fossa) * occMix;
      }
      pos.setXYZ(i, rx, y + height * 0.1, rz);
    }
  }

  geom.computeVertexNormals();

  // Natural enamel pearl gradient with warm cervical dentin shading near gum margin
  const crownPearl = new THREE.Color('#faf6ed');
  const neckIvory = new THREE.Color('#e3d7be');
  const grooveShadow = new THREE.Color('#d7cbb2');
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    tmp.copy(crownPearl);

    const neckMix = clamp((py - height * 0.06) / (height * 0.34), 0, 1);
    tmp.lerp(neckIvory, neckMix * 0.62);

    if ((kind === 'premolar' || kind === 'molar') && py < -height * 0.22) {
      const centerFossa = Math.max(0, 1 - Math.hypot(px / (width * 0.4), pz / (depth * 0.4)));
      tmp.lerp(grooveShadow, centerFossa * 0.4);
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.computeBoundingSphere();
  return geom;
}

/** Computes stage-space world coordinates of all 10 bracket archwire slots at elapsedMonths */
export function computeBracketSlotWorldPoints(
  elapsedMonths: number,
  totalMonths: number,
): THREE.Vector3[] {
  const euler = new THREE.Euler(0, 0, 0, 'XYZ');
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();

  return UPPER_ARCH_TEETH.map((tooth: UpperToothSpec) => {
    const pose = computeToothPoseAtMonth(tooth, elapsedMonths, totalMonths);
    euler.set(pose.rotation[0], pose.rotation[1], pose.rotation[2]);
    quat.setFromEuler(euler);
    pos.set(0, tooth.bracketY, tooth.bracketZ + 0.014).applyQuaternion(quat);
    pos.x += pose.position[0];
    pos.y += pose.position[1];
    pos.z += pose.position[2];
    return pos.clone();
  });
}

/** Builds continuous curved superelastic NiTi archwire through every animated bracket slot */
export function buildNiTiArchwireGeometry(slotPoints: THREE.Vector3[]): THREE.BufferGeometry {
  if (slotPoints.length < 2) {
    return new THREE.BufferGeometry();
  }
  const first = slotPoints[0];
  const last = slotPoints[slotPoints.length - 1];
  const rightTail = first.clone().add(new THREE.Vector3(-0.025, 0.004, -0.075));
  const leftTail = last.clone().add(new THREE.Vector3(0.025, 0.004, -0.075));

  const curve = new THREE.CatmullRomCurve3([rightTail, ...slotPoints, leftTail], false, 'centripetal', 0.35);
  return new THREE.TubeGeometry(curve, 96, 0.0085, 10, false);
}

/** Builds a realistic 3D helical orthodontic coil spring spanning between two bracket hooks */
export function buildHelicalSpringGeometry(
  startPt: THREE.Vector3,
  endPt: THREE.Vector3,
  turns = 11,
  coilRadius = 0.0155,
): THREE.BufferGeometry {
  const axis = new THREE.Vector3().subVectors(endPt, startPt);
  const len = axis.length();
  if (len < 1e-4) return new THREE.BufferGeometry();

  const dir = axis.clone().divideScalar(len);
  const fallbackUp = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const orthoA = new THREE.Vector3().crossVectors(dir, fallbackUp).normalize();
  const orthoB = new THREE.Vector3().crossVectors(dir, orthoA).normalize();

  const pts: THREE.Vector3[] = [];
  const samples = turns * 10;
  pts.push(startPt.clone());
  for (let s = 0; s <= samples; s++) {
    const u = s / samples;
    const tAlong = 0.09 + u * 0.82;
    const angle = u * turns * Math.PI * 2;
    const taper = Math.sin(Math.min(1, u * 8) * (Math.PI / 2)) * Math.sin(Math.min(1, (1 - u) * 8) * (Math.PI / 2));
    const r = coilRadius * (0.45 + 0.55 * taper);

    const p = startPt
      .clone()
      .lerp(endPt, tAlong)
      .addScaledVector(orthoA, Math.cos(angle) * r)
      .addScaledVector(orthoB, Math.sin(angle) * r);
    pts.push(p);
  }
  pts.push(endPt.clone());

  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, Math.max(48, samples), 0.0038, 6, false);
}
