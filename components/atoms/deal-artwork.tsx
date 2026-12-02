import type { DealArtworkType } from "@/lib/mock-home-data"
import { cn } from "@/lib/utils"

interface DealArtworkProps {
  type: DealArtworkType
  className?: string
  compact?: boolean
}

const SURFACE_CLASS: Record<DealArtworkType, string> = {
  pizza: "bg-warning-subtle",
  coffee: "bg-muted",
  burger: "bg-warning-subtle",
  salad: "bg-success-subtle",
  sneaker: "bg-warning-subtle",
  sushi: "bg-brand-night",
  skincare: "bg-secondary",
  boba: "bg-secondary",
}

function ArtworkSvg({ type }: { type: DealArtworkType }) {
  switch (type) {
    case "pizza":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--brand-orange)" opacity="0.22" />
          <circle cx="130" cy="96" r="76" fill="var(--card)" />
          <circle cx="130" cy="96" r="68" fill="var(--brand-orange)" opacity="0.85" />
          <circle cx="130" cy="96" r="59" fill="var(--brand-yellow)" />
          <line x1="130" y1="37" x2="130" y2="155" stroke="var(--brand-orange)" strokeWidth="2" opacity="0.45" />
          <line x1="71" y1="96" x2="189" y2="96" stroke="var(--brand-orange)" strokeWidth="2" opacity="0.45" />
          <line x1="88" y1="54" x2="172" y2="138" stroke="var(--brand-orange)" strokeWidth="2" opacity="0.45" />
          <line x1="172" y1="54" x2="88" y2="138" stroke="var(--brand-orange)" strokeWidth="2" opacity="0.45" />
          {/* Pepperoni slices */}
          <circle cx="106" cy="74" r="10" fill="var(--destructive)" />
          <circle cx="152" cy="70" r="10" fill="var(--destructive)" />
          <circle cx="130" cy="98" r="11" fill="var(--destructive)" />
          <circle cx="94" cy="112" r="9.5" fill="var(--destructive)" />
          <circle cx="164" cy="110" r="9.5" fill="var(--destructive)" />
          {/* Basil leaves */}
          <ellipse cx="128" cy="64" rx="7" ry="4" transform="rotate(-25 128 64)" fill="var(--success)" />
          <ellipse cx="112" cy="96" rx="7" ry="4" transform="rotate(20 112 96)" fill="var(--success)" />
          <ellipse cx="148" cy="92" rx="7" ry="4" transform="rotate(-18 148 92)" fill="var(--success)" />
          <ellipse cx="132" cy="126" rx="7" ry="4" transform="rotate(12 132 126)" fill="var(--success)" />
        </svg>
      )

    case "coffee":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--brand-orange)" opacity="0.14" />
          {/* Steam */}
          <path d="M112 34 C108 24, 118 18, 114 8" stroke="var(--card)" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
          <path d="M130 30 C126 20, 136 14, 132 4" stroke="var(--card)" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
          <path d="M148 34 C144 24, 154 18, 150 8" stroke="var(--card)" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" />
          {/* Cup handle */}
          <path d="M174 68 C202 68, 202 114, 170 114" stroke="var(--card)" strokeWidth="10" fill="none" strokeLinecap="round" />
          {/* Cup body */}
          <path d="M84 54 L176 54 L166 130 C164 142, 150 148, 130 148 C110 148, 96 142, 94 130 Z" fill="var(--card)" />
          {/* Coffee top */}
          <ellipse cx="130" cy="54" rx="46" ry="13" fill="var(--brand-orange)" opacity="0.65" />
          {/* Latte heart */}
          <path d="M130 61 C124 55, 117 52, 121 48 C124 45, 128 48, 130 51 C132 48, 136 45, 139 48 C143 52, 136 55, 130 61 Z" fill="var(--card)" />
        </svg>
      )

    case "burger":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--brand-yellow)" opacity="0.3" />
          {/* Top bun */}
          <path d="M62 66 C62 24, 198 24, 198 66 Z" fill="var(--brand-orange)" />
          {/* Sesame seeds */}
          <ellipse cx="105" cy="40" rx="5" ry="2.5" fill="var(--brand-yellow)" />
          <ellipse cx="132" cy="34" rx="5" ry="2.5" fill="var(--brand-yellow)" />
          <ellipse cx="158" cy="42" rx="5" ry="2.5" fill="var(--brand-yellow)" />
          <ellipse cx="120" cy="50" rx="5" ry="2.5" fill="var(--brand-yellow)" />
          <ellipse cx="148" cy="52" rx="5" ry="2.5" fill="var(--brand-yellow)" />
          {/* Lettuce */}
          <rect x="54" y="66" width="152" height="14" rx="7" fill="var(--success)" />
          {/* Tomato */}
          <rect x="64" y="80" width="132" height="11" rx="5" fill="var(--destructive)" />
          {/* Cheese */}
          <path d="M60 91 L200 91 L194 102 L145 102 L130 112 L115 102 L66 102 Z" fill="var(--brand-yellow)" />
          {/* Patty */}
          <rect x="58" y="102" width="144" height="22" rx="10" fill="var(--brand-night)" opacity="0.88" />
          {/* Bottom bun */}
          <rect x="64" y="124" width="132" height="18" rx="9" fill="var(--brand-orange)" />
        </svg>
      )

    case "salad":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--success)" opacity="0.16" />
          {/* Greens */}
          <circle cx="96" cy="58" r="24" fill="var(--success)" />
          <circle cx="130" cy="46" r="26" fill="var(--success)" opacity="0.85" />
          <circle cx="164" cy="58" r="24" fill="var(--success)" />
          {/* Cherry tomatoes */}
          <circle cx="108" cy="56" r="10" fill="var(--destructive)" />
          <circle cx="152" cy="54" r="10" fill="var(--destructive)" />
          <circle cx="132" cy="64" r="9" fill="var(--brand-yellow)" />
          {/* Bowl */}
          <path d="M64 72 L196 72 C192 126, 166 146, 130 146 C94 146, 68 126, 64 72 Z" fill="var(--card)" />
          <rect x="62" y="68" width="136" height="8" rx="4" fill="var(--muted)" />
        </svg>
      )

    case "sneaker":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--brand-yellow)" opacity="0.35" />
          {/* Sneaker silhouette */}
          <path d="M48 108 L68 58 L104 66 L138 86 L204 94 C216 96, 222 104, 220 116 L48 116 Z" fill="var(--brand-purple)" />
          {/* Sole */}
          <rect x="44" y="114" width="178" height="16" rx="8" fill="var(--card)" />
          {/* Accent stripe */}
          <path d="M84 96 L170 104" stroke="var(--brand-yellow)" strokeWidth="7" strokeLinecap="round" />
          <path d="M114 70 L126 62 M126 77 L138 69 M138 84 L150 76" stroke="var(--card)" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )

    case "sushi":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--brand-night)" />
          {/* Oval plate */}
          <ellipse cx="130" cy="96" rx="96" ry="38" fill="var(--card)" />
          {/* Nigiri pieces */}
          <rect x="70" y="64" width="52" height="24" rx="12" fill="var(--brand-orange)" />
          <rect x="138" y="64" width="52" height="24" rx="12" fill="var(--destructive)" />
          <line x1="84" y1="64" x2="78" y2="88" stroke="var(--card)" strokeWidth="2.5" opacity="0.7" />
          <line x1="102" y1="64" x2="96" y2="88" stroke="var(--card)" strokeWidth="2.5" opacity="0.7" />
          <line x1="152" y1="64" x2="146" y2="88" stroke="var(--card)" strokeWidth="2.5" opacity="0.7" />
          <line x1="170" y1="64" x2="164" y2="88" stroke="var(--card)" strokeWidth="2.5" opacity="0.7" />
          {/* Maki rolls */}
          <circle cx="106" cy="112" r="14" fill="var(--brand-night)" />
          <circle cx="106" cy="112" r="9" fill="var(--card)" />
          <circle cx="106" cy="112" r="4" fill="var(--success)" />
          <circle cx="154" cy="112" r="14" fill="var(--brand-night)" />
          <circle cx="154" cy="112" r="9" fill="var(--card)" />
          <circle cx="154" cy="112" r="4" fill="var(--brand-orange)" />
        </svg>
      )

    case "skincare":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--brand-lilac)" />
          {/* Serum bottle */}
          <rect x="64" y="64" width="38" height="68" rx="10" fill="var(--card)" />
          <rect x="74" y="48" width="18" height="16" rx="4" fill="var(--brand-purple)" opacity="0.75" />
          <rect x="72" y="84" width="22" height="24" rx="4" fill="var(--brand-lilac)" />
          {/* Tall dropper */}
          <rect x="116" y="44" width="34" height="88" rx="10" fill="var(--brand-purple)" opacity="0.85" />
          <rect x="125" y="28" width="16" height="16" rx="4" fill="var(--brand-yellow)" />
          <rect x="124" y="66" width="18" height="36" rx="4" fill="var(--card)" opacity="0.9" />
          {/* Cream jar */}
          <rect x="164" y="82" width="44" height="50" rx="12" fill="var(--card)" />
          <rect x="164" y="74" width="44" height="14" rx="6" fill="var(--brand-orange)" opacity="0.7" />
        </svg>
      )

    case "boba":
      return (
        <svg
          viewBox="0 0 260 150"
          className="h-full w-full"
          aria-hidden="true"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="260" height="150" fill="var(--brand-lilac)" />
          {/* Straw */}
          <rect x="142" y="10" width="10" height="54" rx="5" transform="rotate(14 142 10)" fill="var(--brand-orange)" />
          {/* Cup */}
          <path d="M90 48 L170 48 L160 138 C159 144, 152 148, 130 148 C108 148, 101 144, 100 138 Z" fill="var(--card)" />
          <path d="M94 68 L166 68 L158 136 C157 141, 150 144, 130 144 C110 144, 103 141, 102 136 Z" fill="var(--brand-orange)" opacity="0.45" />
          {/* Lid */}
          <rect x="84" y="42" width="92" height="12" rx="6" fill="var(--card)" />
          {/* Tapioca pearls */}
          <circle cx="112" cy="130" r="6" fill="var(--brand-night)" />
          <circle cx="126" cy="133" r="6" fill="var(--brand-night)" />
          <circle cx="140" cy="131" r="6" fill="var(--brand-night)" />
          <circle cx="151" cy="126" r="5.5" fill="var(--brand-night)" />
          <circle cx="118" cy="118" r="5.5" fill="var(--brand-night)" />
          <circle cx="134" cy="120" r="5.5" fill="var(--brand-night)" />
        </svg>
      )
  }
}

export function DealArtwork({ type, className }: DealArtworkProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden",
        SURFACE_CLASS[type],
        className
      )}
    >
      <ArtworkSvg type={type} />
    </div>
  )
}
