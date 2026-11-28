import { useId } from 'react';

type ToothNavKind = 'home' | 'simulators' | 'roadmaps' | 'courses' | 'profile';

interface ToothNavItem {
  id: string;
  label: string;
  kind: ToothNavKind;
}

export interface ToothNavbarProps {
  activeTab: string;
  profileOpen: boolean;
  onSelectTab: (label: string) => void;
  onOpenProfile: () => void;
}

const NAV_ITEMS: ToothNavItem[] = [
  { id: 'Home', label: 'Home', kind: 'home' },
  { id: 'Simulators', label: 'Simulators', kind: 'simulators' },
  { id: 'Roadmaps', label: 'Roadmaps', kind: 'roadmaps' },
  { id: 'Free Courses', label: 'Free Courses', kind: 'courses' },
  { id: 'Profile', label: 'Profile', kind: 'profile' },
];

function ToothNavIcon({ kind }: { kind: ToothNavKind }) {
  switch (kind) {
    case 'home':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
          <path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6" />
        </svg>
      );

    case 'simulators':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4.5" width="18" height="13" rx="2.8" />
          <polygon points="10.2,8.4 15.6,11 10.2,13.6" fill="currentColor" stroke="none" />
          <path d="M8.5 20.5h7" />
        </svg>
      );

    case 'roadmaps':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
          <path d="M9 4v13.5" />
          <path d="M15 6.5V20" />
          <path d="M18 10v3" />
        </svg>
      );

    case 'courses':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M22 10 12 5 2 10l10 5 10-5Z" />
          <path d="M6 12v4.5c0 1.6 2.7 3 6 3s6-1.4 6-3V12" />
          <path d="M21 10.5v5" />
        </svg>
      );

    case 'profile':
    default:
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="3.6" />
          <path d="M5.5 20a6.5 6.5 0 0 1 13 0Z" />
        </svg>
      );
  }
}

function ToothNavButton({
  item,
  isActive,
  onClick,
}: {
  item: ToothNavItem;
  isActive: boolean;
  onClick: () => void;
}) {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `tooth-body-${uid}`;
  const crownPitGradId = `tooth-pit-${uid}`;
  const glossLeftId = `tooth-gloss-l-${uid}`;
  const glossRightId = `tooth-gloss-r-${uid}`;
  const groundShadowId = `tooth-shadow-${uid}`;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      title={item.label}
      className={`group relative flex items-center justify-center w-[54px] h-[52px] sm:w-[68px] sm:h-[64px] transition-all duration-200 focus:outline-none ${
        isActive
          ? 'scale-[1.07] -translate-y-0.5 drop-shadow-[0_12px_16px_rgba(15,23,42,0.24)]'
          : 'hover:-translate-y-0.5 hover:scale-[1.04] active:scale-95 drop-shadow-[0_9px_13px_rgba(15,23,42,0.16)]'
      }`}
    >
      {/* Glossy 3D Porcelain / Azure Molar Silhouette */}
      <svg
        viewBox="0 0 112 104"
        className="pointer-events-none h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {isActive ? (
            <radialGradient id={bodyGradId} cx="42%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#65b8ff" />
              <stop offset="46%" stopColor="#2684ff" />
              <stop offset="82%" stopColor="#145ce0" />
              <stop offset="100%" stopColor="#0c3fa8" />
            </radialGradient>
          ) : (
            <radialGradient id={bodyGradId} cx="44%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="56%" stopColor="#f5f7fb" />
              <stop offset="84%" stopColor="#e3e8f0" />
              <stop offset="100%" stopColor="#cfd6e3" />
            </radialGradient>
          )}

          <linearGradient id={crownPitGradId} x1="56" y1="8" x2="56" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isActive ? '#0c43b5' : '#cbd5e1'} stopOpacity="0.65" />
            <stop offset="100%" stopColor={isActive ? '#2684ff' : '#ffffff'} stopOpacity="0" />
          </linearGradient>

          <linearGradient id={glossLeftId} x1="16" y1="18" x2="26" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={isActive ? '0.62' : '0.98'} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={glossRightId} x1="94" y1="18" x2="84" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={isActive ? '0.52' : '0.92'} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={groundShadowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0f172a" stopOpacity={isActive ? '0.26' : '0.18'} />
            <stop offset="65%" stopColor="#0f172a" stopOpacity={isActive ? '0.09' : '0.06'} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft neutral background floor shadow */}
        <ellipse
          cx="56"
          cy="97"
          rx="36"
          ry="6"
          fill={`url(#${groundShadowId})`}
        />

        {/* 3D Tooth Outer Contour */}
        <path
          d="M 27 11 C 14 11, 7 22, 10 40 C 12 54, 19 67, 24 84 C 27 94, 38 94, 43 81 C 47 71, 51 67, 56 67 C 61 67, 65 71, 69 81 C 74 94, 85 94, 88 84 C 93 67, 100 54, 102 40 C 105 22, 98 11, 85 11 C 73 11, 65 18, 56 18 C 47 18, 39 11, 27 11 Z"
          fill={`url(#${bodyGradId})`}
          stroke={isActive ? 'rgba(12, 63, 168, 0.25)' : 'rgba(203, 213, 225, 0.65)'}
          strokeWidth="1.2"
        />

        {/* Upper occlusal valley shading */}
        <path
          d="M 26 12 C 38 12, 46 21, 56 21 C 66 21, 74 12, 86 12 C 74 17, 65 25, 56 25 C 47 25, 38 17, 26 12 Z"
          fill={`url(#${crownPitGradId})`}
        />

        {/* Glossy left & right enamel highlights */}
        <path
          d="M 18 22 C 13 30, 14 45, 21 58 C 19 45, 19 31, 25 21 Z"
          fill={`url(#${glossLeftId})`}
        />
        <path
          d="M 94 22 C 99 30, 98 44, 91 56 C 93 43, 93 30, 87 21 Z"
          fill={`url(#${glossRightId})`}
        />
      </svg>

      {/* Crisp Centered Navigation Icon */}
      <span
        className={`pointer-events-none absolute inset-0 flex items-center justify-center pb-2.5 transition-colors ${
          isActive ? 'text-white' : 'text-neutral-900'
        }`}
      >
        <ToothNavIcon kind={item.kind} />
      </span>

      {/* Subtle Hover / Focus Label Pill */}
      <span className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-neutral-900 px-2.5 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
        {item.label}
      </span>
    </button>
  );
}

export function ToothNavbar({
  activeTab,
  profileOpen,
  onSelectTab,
  onOpenProfile,
}: ToothNavbarProps) {
  return (
    <header className="fixed top-3.5 left-1/2 -translate-x-1/2 z-50 pointer-events-none max-w-[calc(100vw-1rem)]">
      <nav
        aria-label="OpenSmile portal navigation"
        className="pointer-events-auto flex items-center justify-center gap-2.5 sm:gap-4"
      >
        {NAV_ITEMS.map((item) => {
          const isProfile = item.kind === 'profile';
          const isActive = isProfile ? profileOpen : !profileOpen && activeTab === item.id;

          return (
            <ToothNavButton
              key={item.id}
              item={item}
              isActive={isActive}
              onClick={() => {
                if (isProfile) {
                  onOpenProfile();
                } else {
                  onSelectTab(item.id);
                }
              }}
            />
          );
        })}
      </nav>
    </header>
  );
}
