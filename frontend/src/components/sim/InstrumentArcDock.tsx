import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { DentalTool } from '../../store/useSimStore';

export type ArcInstrumentId = DentalTool | 'bottle';

export interface ArcInstrumentItem {
  id: ArcInstrumentId;
  label: string;
  shortLabel: string;
  isActive: boolean;
  onClick: () => void;
}

interface InstrumentArcDockProps {
  items: ArcInstrumentItem[];
}

export const SHORT_TOOL_LABELS: Record<ArcInstrumentId, string> = {
  bottle: 'Bottle',
  syringe: 'Syringe',
  diamond_bur: 'Bur',
  excavator: 'Excavator',
  suction: 'Suction',
  prophy_polisher: 'Polisher',
  gingival_barrier: 'Barrier',
  whitening_gel: 'Gel',
  uv_light: 'UV Light',
  etch_bond: 'Etch/Bond',
  composite_applicator: 'Composite',
  elevator: 'Elevator',
  forceps: 'Forceps',
  new_tooth: 'New Tooth',
  implant_driver: 'Driver',
  ortho_paste: 'Bond Paste',
  bracket_lock: 'Locks',
  archwire: 'Archwire',
  ortho_spring: 'Springs',
};

function DentalInstrumentGraphic({ id }: { id: ArcInstrumentId }) {
  switch (id) {
    case 'bottle':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="11.5" y="4" width="9" height="3.2" rx="1" fill="currentColor" opacity="0.9" />
          <path d="M12.5 7.2h7l1.5 3.3v15.2a2.3 2.3 0 0 1-2.3 2.3h-5.4a2.3 2.3 0 0 1-2.3-2.3V10.5l1.5-3.3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M11.6 17h8.8v8.4a1.2 1.2 0 0 1-1.2 1.2h-6.4a1.2 1.2 0 0 1-1.2-1.2V17Z" fill="currentColor" opacity="0.28" />
          <line x1="12" y1="13" x2="20" y2="13" stroke="currentColor" strokeWidth="1.5" />
          <line x1="14" y1="20.5" x2="18" y2="20.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'syringe':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <g transform="rotate(-38 16 16)">
            <line x1="2.5" y1="16" x2="9.5" y2="16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <rect x="9.5" y="12.5" width="12.5" height="7" rx="1.6" stroke="currentColor" strokeWidth="1.8" />
            <rect x="10.5" y="13.6" width="6.5" height="4.8" rx="0.8" fill="currentColor" opacity="0.35" />
            <line x1="13.5" y1="12.5" x2="13.5" y2="15" stroke="currentColor" strokeWidth="1.2" />
            <line x1="17" y1="12.5" x2="17" y2="15" stroke="currentColor" strokeWidth="1.2" />
            <line x1="22" y1="16" x2="27.5" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="28.5" cy="16" r="2" stroke="currentColor" strokeWidth="1.6" />
          </g>
        </svg>
      );

    case 'diamond_bur':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5 24.5 16.5 13l4.2 1.8L9 26.5A2.2 2.2 0 0 1 5 24.5Z" fill="currentColor" opacity="0.28" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <rect x="17" y="9" width="6" height="5.5" rx="1.5" transform="rotate(-35 17 9)" fill="currentColor" opacity="0.9" />
          <path d="M21 12.2 26.5 6.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="27.2,6.1 25,7 26.3,8.3" fill="currentColor" />
        </svg>
      );

    case 'excavator':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5.5 26.5 17.2 14.8" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M17.2 14.8 22.8 9.2l1.8-3.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="25.2" cy="5.2" r="2.1" fill="currentColor" />
        </svg>
      );

    case 'suction':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 25.5c2.2-5 6-8.8 11.2-11.2l4.8-7.4 3.4 2.1-4.8 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 26c1.8-4.5 5-7.8 9.8-10.2" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" opacity="0.32" />
          <line x1="21.5" y1="6.5" x2="25.6" y2="9.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'prophy_polisher':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5.5 24.5 17 13l3.2 3.2L8.7 27.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18.8 11.2 22 8l3.5 3.5-3.2 3.2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M23.5 6.5 27 5l-1.5 3.5-2-2Z" fill="currentColor" />
        </svg>
      );

    case 'gingival_barrier':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <g transform="rotate(-38 16 16)">
            <path d="M4.5 16h5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="10" y="13" width="13" height="6" rx="2" fill="currentColor" opacity="0.28" stroke="currentColor" strokeWidth="1.8" />
            <path d="M23 16h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'whitening_gel':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6.5 25.5 18 14l4 4L10.5 29.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19.5 12.5 24 8c1.5-1.4 3.4.5 2 2l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M25.5 5.2c1.2 1.8 1.8 3.2.5 4.3a1.9 1.9 0 0 1-2.6-2.6c.7-.8 1.5-1.2 2.1-1.7Z" fill="currentColor" />
        </svg>
      );

    case 'uv_light':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 25 16.5 14.5l3.2 3.2L9.2 28.2" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.5 13.5 22 9l3.2 3.2-4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M21 6.5c2.2 0 4.5 2.3 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="25.5" y1="6.5" x2="28" y2="4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="26.5" y1="10" x2="29.5" y2="10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'etch_bond':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 26 21 11" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M21 11l3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="25.8" cy="6.2" r="2.6" fill="currentColor" />
        </svg>
      );

    case 'elevator':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M7 25 14 18" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M14 18 22.5 9.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M21.5 8.5c2.2-2.2 4.5-2.6 5.5-1.5s-.2 3.3-2.5 5.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'forceps':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M7 25c3.5-4 6.5-7 9-9.5M11.5 27c3.2-3.8 5.2-6.8 6-9.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="17" cy="14.5" r="2" fill="currentColor" />
          <path d="M18.5 13c2.8-2.8 5.5-4.5 7.5-3.2M17 16c2.6-2 4.8-2.2 6.8-4.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'new_tooth':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M10.5 7.2c1.8 0 3.3 1.2 5.5 1.2s3.7-1.2 5.5-1.2c3 0 4.6 2.6 4 6.2-.5 3.1-1.9 5.3-2.4 9-.4 2.5-1.3 4.2-2.5 4.2s-2-2.2-2.6-4.7c-.4-1.7-1-2.5-2-2.5s-1.6.8-2 2.5c-.6 2.5-1.4 4.7-2.6 4.7s-2.1-1.7-2.5-4.2c-.5-3.7-1.9-5.9-2.4-9-.6-3.6 1-6.2 4-6.2Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M21 5.5v4M19 7.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'implant_driver':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M7 11.5h15.5" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="22.5" cy="11.5" r="3" stroke="currentColor" strokeWidth="2" />
          <path d="M22.5 14.5v8.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M20.8 23h3.4l-.8 3.5h-1.8L20.8 23Z" fill="currentColor" />
        </svg>
      );
    case 'ortho_paste':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M7 25 18 14" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M18 14 23.5 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="25.5" cy="6.5" r="2.6" fill="currentColor" opacity="0.85" />
          <path d="M22 25c2.2 0 4-1.5 4-3.2 0-1.6-1.8-2.6-4-2.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case 'bracket_lock':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="8.5" y="8.5" width="15" height="15" rx="2.5" stroke="currentColor" strokeWidth="2" />
          <line x1="16" y1="8.5" x2="16" y2="23.5" stroke="currentColor" strokeWidth="1.8" />
          <line x1="6" y1="16" x2="26" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <rect x="12" y="12" width="8" height="8" rx="1" fill="currentColor" opacity="0.32" />
        </svg>
      );
    case 'archwire':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M5 10c0 11 4.5 16 11 16s11-5 11-16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="7.5" cy="17.5" r="2" fill="currentColor" />
          <circle cx="16" cy="26" r="2.2" fill="currentColor" />
          <circle cx="24.5" cy="17.5" r="2" fill="currentColor" />
        </svg>
      );
    case 'ortho_spring':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M5.5 16h3l2-5 2.5 10 2.5-10 2.5 10 2.5-10 2 5h3.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="5.5" cy="16" r="1.8" fill="currentColor" />
          <circle cx="26.5" cy="16" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'composite_applicator':
    default:
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 26 17.5 14.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M17.5 14.5 22.8 9.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="22.8" y="4.8" width="4.4" height="5.5" rx="1" transform="rotate(42 22.8 4.8)" fill="currentColor" />
        </svg>
      );
  }
}

const DOME_WIDTH = 620;
const DOME_HEIGHT = 192;
const ARC_CX = 310;
const ARC_CY = 342;
const ARC_R = 295;
const MAX_ANGLE_DEG = 46;
const SWEEP_OFFSET_RAD = (16 * Math.PI) / 180;

function getArcPoint(thetaRad: number): { leftPct: number; topPx: number; svgX: number } {
  const x = ARC_CX + ARC_R * Math.sin(thetaRad);
  const y = ARC_CY - ARC_R * Math.cos(thetaRad);
  return {
    leftPct: (x / DOME_WIDTH) * 100,
    topPx: y,
    svgX: x,
  };
}

export function InstrumentArcDock({ items }: InstrumentArcDockProps) {
  const count = items.length;
  const itemsKey = items.map((item) => item.id).join('|');

  const containerRef = useRef<HTMLDivElement>(null);
  const rimPathRef = useRef<SVGPathElement>(null);
  const domeClipRectRef = useRef<SVGRectElement>(null);
  const cometHaloRef = useRef<SVGCircleElement>(null);
  const cometCoreRef = useRef<SVGCircleElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scaleRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    slotRefs.current = slotRefs.current.slice(0, count);
    scaleRefs.current = scaleRefs.current.slice(0, count);

    const rimPath = rimPathRef.current;
    if (!rimPath || !containerRef.current) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const totalLen = rimPath.getTotalLength();

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        rimPath.style.strokeDasharray = `${totalLen}`;
        rimPath.style.strokeDashoffset = '0';
        domeClipRectRef.current?.setAttribute('width', String(DOME_WIDTH));
        cometHaloRef.current?.setAttribute('opacity', '0');
        cometCoreRef.current?.setAttribute('opacity', '0');
        return;
      }

      rimPath.style.strokeDasharray = `${totalLen}`;
      rimPath.style.strokeDashoffset = `${totalLen}`;
      domeClipRectRef.current?.setAttribute('width', '0');

      const tl = gsap.timeline();

      // 1. Sweep the orbital rim and dome fill smoothly from bottom-left to bottom-right
      const sweepProxy = { progress: 0 };
      tl.to(
        sweepProxy,
        {
          progress: 1,
          duration: 0.92,
          ease: 'power3.inOut',
          onUpdate: () => {
            const p = sweepProxy.progress;
            rimPath.style.strokeDashoffset = String(totalLen * (1 - p));
            const pt = rimPath.getPointAtLength(p * totalLen);
            domeClipRectRef.current?.setAttribute('width', String(Math.max(0, pt.x)));

            const tipOpacity =
              p < 0.05 ? p / 0.05 : p > 0.86 ? Math.max(0, (1 - p) / 0.14) : 1;
            if (cometHaloRef.current) {
              cometHaloRef.current.setAttribute('cx', String(pt.x));
              cometHaloRef.current.setAttribute('cy', String(pt.y));
              cometHaloRef.current.setAttribute('opacity', String(tipOpacity * 0.38));
            }
            if (cometCoreRef.current) {
              cometCoreRef.current.setAttribute('cx', String(pt.x));
              cometCoreRef.current.setAttribute('cy', String(pt.y));
              cometCoreRef.current.setAttribute('opacity', String(tipOpacity));
            }
          },
          onComplete: () => {
            rimPath.style.strokeDashoffset = '0';
            domeClipRectRef.current?.setAttribute('width', String(DOME_WIDTH));
            cometHaloRef.current?.setAttribute('opacity', '0');
            cometCoreRef.current?.setAttribute('opacity', '0');
          },
        },
        0,
      );

      // 2. Glide each dental instrument along the arc left-to-right into its seat
      for (let idx = 0; idx < count; idx++) {
        const slotEl = slotRefs.current[idx];
        const btnEl = scaleRefs.current[idx];
        if (!slotEl || !btnEl) continue;

        const norm = count <= 1 ? 0 : (idx / (count - 1)) * 2 - 1;
        const targetTheta = (norm * MAX_ANGLE_DEG * Math.PI) / 180;
        const startTheta = targetTheta - SWEEP_OFFSET_RAD;
        const startPt = getArcPoint(startTheta);
        const endPt = getArcPoint(targetTheta);

        slotEl.style.left = `${startPt.leftPct}%`;
        slotEl.style.top = `${startPt.topPx}px`;
        slotEl.style.opacity = '0';
        gsap.set(btnEl, { scale: 0.58 });

        const slotProgress = count <= 1 ? 0.5 : idx / (count - 1);
        const startAt = 0.08 + slotProgress * 0.46;

        const orbitProxy = { t: 0 };
        tl.to(
          orbitProxy,
          {
            t: 1,
            duration: 0.46,
            ease: 'back.out(1.4)',
            onUpdate: () => {
              const curTheta = startTheta + (targetTheta - startTheta) * orbitProxy.t;
              const curPt = getArcPoint(curTheta);
              slotEl.style.left = `${curPt.leftPct}%`;
              slotEl.style.top = `${curPt.topPx}px`;
              slotEl.style.opacity = String(Math.min(1, orbitProxy.t * 1.65));
            },
            onComplete: () => {
              slotEl.style.left = `${endPt.leftPct}%`;
              slotEl.style.top = `${endPt.topPx}px`;
              slotEl.style.opacity = '1';
            },
          },
          startAt,
        );

        tl.to(
          btnEl,
          {
            scale: 1,
            duration: 0.44,
            ease: 'back.out(1.6)',
            clearProps: 'transform',
          },
          startAt,
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [count, itemsKey]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute bottom-0 left-1/2 z-20 -translate-x-1/2 max-w-[calc(100vw-1rem)] flex justify-center"
    >
      <div className="relative w-[620px] h-[192px] origin-bottom scale-[0.74] sm:scale-[0.82] lg:scale-95 xl:scale-100">
        {/* Orbital Dome Arc Rising from Bottom Center */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${DOME_WIDTH} ${DOME_HEIGHT}`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="arcDomeFill" x1="310" y1="47" x2="310" y2="192" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.09" />
              <stop offset="55%" stopColor="#27272a" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0e0e10" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="arcRimStroke" x1="56" y1="192" x2="564" y2="192" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3f3f46" stopOpacity="0.15" />
              <stop offset="22%" stopColor="#52525b" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#71717a" stopOpacity="0.95" />
              <stop offset="78%" stopColor="#52525b" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3f3f46" stopOpacity="0.15" />
            </linearGradient>
            <clipPath id="arcDomeReveal">
              <rect ref={domeClipRectRef} x="0" y="0" width={DOME_WIDTH} height={DOME_HEIGHT} />
            </clipPath>
          </defs>

          <path
            d="M 56 192 A 295 295 0 0 1 564 192 Z"
            fill="url(#arcDomeFill)"
            clipPath="url(#arcDomeReveal)"
          />
          <path
            ref={rimPathRef}
            d="M 56 192 A 295 295 0 0 1 564 192"
            stroke="url(#arcRimStroke)"
            strokeWidth="1.5"
          />
          <circle ref={cometHaloRef} cx="56" cy="192" r="10" fill="#3b82f6" opacity="0" />
          <circle ref={cometCoreRef} cx="56" cy="192" r="3.5" fill="#93c5fd" opacity="0" />
        </svg>

        {/* Direct Dental Instruments Positioned Around the Top Rim */}
        {items.map((item, idx) => {
          const norm = count <= 1 ? 0 : (idx / (count - 1)) * 2 - 1;
          const theta = (norm * MAX_ANGLE_DEG * Math.PI) / 180;
          const { leftPct, topPx } = getArcPoint(theta);

          return (
            <div
              key={item.id}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              style={{ left: `${leftPct}%`, top: `${topPx}px` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-6"
            >
              <button
                ref={(el) => {
                  scaleRefs.current[idx] = el;
                }}
                type="button"
                onClick={item.onClick}
                title={item.label}
                aria-label={item.label}
                aria-pressed={item.isActive}
                className="group pointer-events-auto flex flex-col items-center focus:outline-none"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-lg transition-all duration-150 group-hover:scale-105 ${
                    item.isActive
                      ? 'border-[#3b82f6] bg-[#3b82f6] text-black'
                      : 'border-[#3a3a42] bg-[#202024] text-[#3b82f6] group-hover:bg-[#2a2a30] group-active:border-[#3b82f6] group-active:bg-[#3b82f6] group-active:text-black'
                  }`}
                >
                  <DentalInstrumentGraphic id={item.id} />
                </span>
                <span
                  className={`mt-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-tight transition-colors ${
                    item.isActive
                      ? 'bg-[#3b82f6] text-black'
                      : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] group-active:bg-[#3b82f6] group-active:text-black'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
