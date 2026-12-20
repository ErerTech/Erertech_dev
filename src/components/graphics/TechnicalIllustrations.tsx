import type {
  ApproachStep,
  ArticleItem,
  IndustryItem,
  ProjectItem,
  ServiceItem,
} from '../../types';

/**
 * Architectural orthographic drafting illustrations for the six ErerTech disciplines.
 * Rendered unboxed directly on the canvas using currentColor + brand accent.
 */
export function ServiceIllustration({
  variant,
  className = 'w-full h-full',
}: {
  variant: ServiceItem['illustrationKey'];
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Fine architectural axis & registration crosshairs */}
      <g stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.75">
        <line x1="12" y1="110" x2="348" y2="110" strokeDasharray="2 6" />
        <line x1="180" y1="12" x2="180" y2="208" strokeDasharray="2 6" />
        {/* Corner registration marks */}
        <path d="M12 22V12H22 M338 12H348V22 M12 198V208H22 M338 208H348V198" strokeOpacity="0.32" />
      </g>

      {variant === 'software' && (
        <g>
          {/* Precision layered service architecture & message bus */}
          <rect x="44" y="34" width="104" height="42" stroke="currentColor" strokeWidth="1.25" />
          <rect x="212" y="34" width="104" height="42" stroke="currentColor" strokeWidth="1.25" />
          <rect x="108" y="142" width="144" height="46" stroke="currentColor" strokeWidth="1.5" />
          {/* Internal drafting lines */}
          <line x1="58" y1="50" x2="118" y2="50" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
          <line x1="58" y1="62" x2="96" y2="62" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="226" y1="50" x2="292" y2="50" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
          <line x1="226" y1="62" x2="268" y2="62" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="124" y1="160" x2="236" y2="160" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
          <line x1="124" y1="173" x2="196" y2="173" stroke="var(--accent)" strokeWidth="1.6" />
          {/* Signal routing bus */}
          <polyline points="96,76 96,110 264,110 264,76" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
          <polyline points="96,110 180,110 180,142" stroke="var(--accent)" strokeWidth="1.8" />
          <rect x="176" y="106" width="8" height="8" fill="var(--accent)" />
          <circle cx="96" cy="76" r="2.5" fill="currentColor" />
          <circle cx="264" cy="76" r="2.5" fill="currentColor" />
          <circle cx="180" cy="142" r="2.5" fill="var(--accent)" />
        </g>
      )}

      {variant === 'web' && (
        <g>
          {/* Editorial 12-column viewport wireframe & twin-peak focal mark */}
          <rect x="34" y="28" width="292" height="164" stroke="currentColor" strokeWidth="1.35" />
          <line x1="34" y1="52" x2="326" y2="52" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
          <rect x="48" y="37" width="6" height="6" fill="var(--accent)" />
          <line x1="66" y1="40" x2="128" y2="40" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
          <line x1="274" y1="40" x2="312" y2="40" stroke="var(--accent)" strokeWidth="1.4" />
          {/* Asymmetric editorial grid divisions */}
          <line x1="174" y1="52" x2="174" y2="192" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.9" />
          <line x1="52" y1="80" x2="150" y2="80" stroke="currentColor" strokeWidth="2.8" />
          <line x1="52" y1="96" x2="132" y2="96" stroke="currentColor" strokeWidth="2.8" />
          <line x1="52" y1="118" x2="144" y2="118" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.1" />
          <line x1="52" y1="130" x2="122" y2="130" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.1" />
          <rect x="52" y="152" width="58" height="20" fill="var(--accent)" />
          {/* Twin-peak geometry on right canvas */}
          <polyline points="196,170 242,82 276,170" stroke="currentColor" strokeWidth="1.5" />
          <polyline points="256,124 282,84 312,162" stroke="var(--accent)" strokeWidth="1.75" />
          <rect x="239" y="79" width="6" height="6" fill="currentColor" />
          <rect x="279" y="81" width="6" height="6" fill="var(--accent)" />
        </g>
      )}

      {variant === 'mobile' && (
        <g>
          {/* Orthographic dual-device elevation & state sync */}
          <rect x="76" y="24" width="88" height="172" stroke="currentColor" strokeWidth="1.4" />
          <rect x="196" y="38" width="88" height="158" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.15" />
          <line x1="108" y1="36" x2="132" y2="36" stroke="currentColor" strokeWidth="1.4" />
          {/* Primary screen architecture */}
          <polyline points="88,104 114,62 134,104 144,76 154,104" stroke="var(--accent)" strokeWidth="1.5" />
          <line x1="88" y1="122" x2="148" y2="122" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.4" />
          <line x1="88" y1="134" x2="130" y2="134" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.1" />
          <rect x="88" y="156" width="64" height="22" fill="var(--accent)" />
          {/* Sync bridge */}
          <line x1="164" y1="98" x2="196" y2="98" stroke="var(--accent)" strokeWidth="1.6" />
          <rect x="176" y="94" width="8" height="8" fill="var(--accent)" />
          {/* Secondary cache screen */}
          <line x1="210" y1="62" x2="270" y2="62" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
          <line x1="210" y1="80" x2="270" y2="80" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
          <line x1="210" y1="98" x2="256" y2="98" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
          <line x1="210" y1="116" x2="270" y2="116" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
          <rect x="210" y="136" width="60" height="40" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1" />
          <line x1="210" y1="156" x2="270" y2="156" stroke="var(--accent)" strokeWidth="1.2" />
        </g>
      )}

      {variant === 'enterprise' && (
        <g>
          {/* Multi-branch federated ledger & central governance hub */}
          <rect x="132" y="76" width="96" height="68" stroke="var(--accent)" strokeWidth="1.7" />
          <rect x="34" y="30" width="64" height="36" stroke="currentColor" strokeWidth="1.2" />
          <rect x="262" y="30" width="64" height="36" stroke="currentColor" strokeWidth="1.2" />
          <rect x="34" y="154" width="64" height="36" stroke="currentColor" strokeWidth="1.2" />
          <rect x="262" y="154" width="64" height="36" stroke="currentColor" strokeWidth="1.2" />
          {/* Orthogonal routing lines */}
          <polyline points="98,48 116,48 116,96 132,96" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.15" />
          <polyline points="262,48 244,48 244,96 228,96" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.15" />
          <polyline points="98,172 116,172 116,124 132,124" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.15" />
          <polyline points="262,172 244,172 244,124 228,124" stroke="var(--accent)" strokeWidth="1.4" />
          {/* Core hub internals */}
          <line x1="146" y1="98" x2="214" y2="98" stroke="currentColor" strokeWidth="1.4" />
          <line x1="146" y1="112" x2="196" y2="112" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="146" y1="126" x2="206" y2="126" stroke="var(--accent)" strokeWidth="1.5" />
          <rect x="128" y="92" width="6" height="6" fill="currentColor" />
          <rect x="226" y="121" width="6" height="6" fill="var(--accent)" />
        </g>
      )}

      {variant === 'consulting' && (
        <g>
          {/* Strategic architectural trajectory & milestone calibration */}
          <line x1="36" y1="176" x2="328" y2="176" stroke="currentColor" strokeWidth="1.2" />
          <line x1="36" y1="176" x2="36" y2="30" stroke="currentColor" strokeWidth="1.2" />
          {/* Calibration ticks */}
          <line x1="108" y1="172" x2="108" y2="180" stroke="currentColor" strokeOpacity="0.45" />
          <line x1="180" y1="172" x2="180" y2="180" stroke="currentColor" strokeOpacity="0.45" />
          <line x1="252" y1="172" x2="252" y2="180" stroke="currentColor" strokeOpacity="0.45" />
          <line x1="316" y1="172" x2="316" y2="180" stroke="currentColor" strokeOpacity="0.45" />
          {/* Baseline vs target trajectory */}
          <polyline
            points="52,158 108,148 180,136 252,126 316,112"
            stroke="currentColor"
            strokeOpacity="0.38"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <polyline
            points="52,158 108,132 180,104 252,66 316,42"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          {/* Vertical architectural drop lines */}
          <line x1="180" y1="104" x2="180" y2="176" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
          <line x1="252" y1="66" x2="252" y2="176" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
          <rect x="104" y="128" width="8" height="8" fill="var(--accent)" />
          <rect x="176" y="100" width="8" height="8" fill="var(--accent)" />
          <rect x="248" y="62" width="8" height="8" fill="var(--accent)" />
          <rect x="312" y="38" width="8" height="8" fill="currentColor" />
        </g>
      )}

      {variant === 'cybersecurity' && (
        <g>
          {/* Defense-in-depth hexagonal perimeter & hardened core */}
          <polygon
            points="180,20 278,64 262,162 180,200 98,162 82,64"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <polygon
            points="180,46 250,78 238,148 180,174 122,148 110,78"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1.15"
          />
          <polygon
            points="180,74 220,94 212,134 180,148 148,134 140,94"
            stroke="var(--accent)"
            strokeWidth="1.9"
          />
          <line x1="180" y1="20" x2="180" y2="74" stroke="var(--accent)" strokeWidth="1.2" />
          <line x1="180" y1="148" x2="180" y2="200" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
          <rect x="174" y="104" width="12" height="12" fill="var(--accent)" />
        </g>
      )}
    </svg>
  );
}

/**
 * Museum-grade architectural exhibition plates for concept portfolio studies.
 * No nested dashboard cards—pure high-contrast drafting surfaces with bespoke vector geometry.
 */
export function ProjectVisualStudy({
  visualType,
  className = 'w-full h-full',
}: {
  visualType: ProjectItem['visualType'];
  className?: string;
}) {
  if (visualType === 'enterprise-ops') {
    return (
      <div
        className={`relative w-full h-full bg-[#101010] dark:bg-[#141414] text-white overflow-hidden p-7 sm:p-10 flex flex-col justify-between ${className}`}
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-[#FF5700]" />
            <span className="type-tech text-white/90">OPS-LEDGER · ARCHITECTURE PLATE 01</span>
          </div>
          <span className="type-tech text-white/50">CONCEPT STUDY</span>
        </div>

        <div className="my-6 flex-1 flex items-center justify-center">
          <svg viewBox="0 0 640 280" fill="none" aria-hidden="true" className="w-full h-auto">
            {/* Architectural elevation grid */}
            <g stroke="white" strokeOpacity="0.09" strokeWidth="0.8">
              <line x1="0" y1="70" x2="640" y2="70" />
              <line x1="0" y1="140" x2="640" y2="140" />
              <line x1="0" y1="210" x2="640" y2="210" />
              <line x1="160" y1="0" x2="160" y2="280" />
              <line x1="320" y1="0" x2="320" y2="280" />
              <line x1="480" y1="0" x2="480" y2="280" />
            </g>

            {/* Left branch index column */}
            <g fontFamily="Geist Mono, monospace" fontSize="8.8" letterSpacing="0.9" fill="white" fillOpacity="0.58">
              <text x="14" y="54">01 · PROCUREMENT</text>
              <text x="14" y="104" fill="#FF640F">02 · WAREHOUSE SYNC</text>
              <text x="14" y="154">03 · APPROVAL QUEUE</text>
              <text x="14" y="204">04 · FINANCE LEDGER</text>
            </g>
            <g stroke="white" strokeOpacity="0.18" strokeWidth="1">
              <line x1="14" y1="66" x2="148" y2="66" />
              <line x1="14" y1="116" x2="148" y2="116" stroke="#FF640F" strokeOpacity="0.85" />
              <line x1="14" y1="166" x2="148" y2="166" />
              <line x1="14" y1="216" x2="148" y2="216" />
            </g>

            {/* Central federated branch topology */}
            <rect x="200" y="42" width="168" height="72" stroke="white" strokeOpacity="0.55" strokeWidth="1.2" />
            <rect x="200" y="164" width="168" height="72" stroke="white" strokeOpacity="0.32" strokeWidth="1" />
            <rect x="434" y="88" width="184" height="104" stroke="#FF640F" strokeWidth="1.8" />

            {/* Orthogonal routing paths */}
            <polyline points="368,78 400,78 400,124 434,124" stroke="#FF640F" strokeWidth="1.8" />
            <polyline points="368,200 400,200 400,156 434,156" stroke="white" strokeOpacity="0.5" strokeWidth="1.2" />

            {/* Ledger wave inside master hub */}
            <polyline
              points="454,164 484,144 514,152 544,116 574,126 600,106"
              stroke="#FF640F"
              strokeWidth="2"
            />
            <polyline
              points="454,174 484,166 514,160 544,148 574,144 600,132"
              stroke="white"
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />

            {/* Architectural anchor nodes */}
            <rect x="396" y="120" width="8" height="8" fill="#FF640F" />
            <rect x="596" y="102" width="8" height="8" fill="white" />
            <text
              x="216"
              y="68"
              fontFamily="Geist Mono, monospace"
              fontSize="9"
              letterSpacing="0.9"
              fill="white"
              fillOpacity="0.88"
            >
              REGIONAL BRANCHES
            </text>
            <text
              x="216"
              y="190"
              fontFamily="Geist Mono, monospace"
              fontSize="9"
              letterSpacing="0.9"
              fill="white"
              fillOpacity="0.62"
            >
              IMMUTABLE AUDIT LOG
            </text>
            <text
              x="452"
              y="110"
              fontFamily="Geist Mono, monospace"
              fontSize="9.2"
              letterSpacing="1"
              fill="#FF640F"
            >
              MASTER LEDGER CORE
            </text>
          </svg>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[11px] tracking-[0.14em] uppercase text-white/55">
          <span>ROLE-SCOPED WORKFLOW · MULTI-BRANCH SYNC</span>
          <span>ERERTECH STUDIO</span>
        </div>
      </div>
    );
  }

  if (visualType === 'mobile-commerce') {
    return (
      <div
        className={`relative w-full h-full bg-[var(--surface)] text-[var(--foreground)] overflow-hidden p-7 sm:p-10 flex flex-col justify-between ${className}`}
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-[var(--accent)]" />
            <span className="type-tech text-[var(--foreground)]">MOBILE COMMERCE · PLATE 02</span>
          </div>
          <span className="type-tech text-[var(--muted)]">CONCEPT STUDY</span>
        </div>

        <div className="my-6 flex-1 flex items-center justify-center">
          <svg viewBox="0 0 520 260" fill="none" aria-hidden="true" className="w-full h-auto">
            <g stroke="currentColor" strokeOpacity="0.1" strokeWidth="0.8">
              <line x1="0" y1="65" x2="520" y2="65" />
              <line x1="0" y1="130" x2="520" y2="130" />
              <line x1="0" y1="195" x2="520" y2="195" />
              <line x1="130" y1="0" x2="130" y2="260" />
              <line x1="260" y1="0" x2="260" y2="260" />
              <line x1="390" y1="0" x2="390" y2="260" />
            </g>

            {/* Primary Mobile Orthographic Frame */}
            <rect x="64" y="20" width="132" height="220" stroke="currentColor" strokeWidth="1.6" />
            <line x1="112" y1="34" x2="148" y2="34" stroke="currentColor" strokeWidth="1.4" />
            <rect x="80" y="54" width="100" height="72" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
            {/* ErerTech geometric product motif inside viewport */}
            <polyline points="94,114 124,68 148,114" stroke="currentColor" strokeWidth="1.6" />
            <polyline points="134,92 152,68 172,110" stroke="var(--accent)" strokeWidth="1.7" />
            <line x1="80" y1="146" x2="158" y2="146" stroke="currentColor" strokeWidth="2.4" />
            <line x1="80" y1="160" x2="132" y2="160" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.4" />
            <rect x="80" y="192" width="100" height="28" fill="var(--accent)" />
            <text
              x="98"
              y="210"
              fontFamily="Geist Mono, monospace"
              fontSize="9"
              letterSpacing="1.2"
              fill="#101010"
            >
              CHECKOUT
            </text>

            {/* Signal Bridge to Offline Cache & Fulfillment Timeline */}
            <line x1="196" y1="112" x2="278" y2="112" stroke="var(--accent)" strokeWidth="1.8" />
            <rect x="232" y="108" width="8" height="8" fill="var(--accent)" />

            <g fontFamily="Geist Mono, monospace" fontSize="10" letterSpacing="1.3" fill="currentColor">
              <text x="292" y="64" fill="var(--accent-text)">LOCAL-FIRST CACHE</text>
              <line x1="292" y1="78" x2="478" y2="78" stroke="currentColor" strokeOpacity="0.22" />
              <text x="292" y="102" fillOpacity="0.7">CATALOG &amp; CART DRAFT</text>
              <text x="292" y="122" fillOpacity="0.7">LOW-BANDWIDTH DELTA SYNC</text>

              <text x="292" y="174" fillOpacity="0.55">ORDER STATE TIMELINE</text>
            </g>
            {/* Minimal linear progression bar */}
            <line x1="292" y1="198" x2="478" y2="198" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
            <line x1="292" y1="198" x2="416" y2="198" stroke="var(--accent)" strokeWidth="2.4" />
            <rect x="292" y="194" width="8" height="8" fill="var(--accent)" />
            <rect x="354" y="194" width="8" height="8" fill="var(--accent)" />
            <rect x="412" y="194" width="8" height="8" fill="var(--accent)" />
            <rect x="470" y="194" width="8" height="8" stroke="currentColor" strokeOpacity="0.4" fill="none" />
          </svg>
        </div>

        <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between font-mono-tech text-[11px] tracking-[0.14em] uppercase text-[var(--muted)]">
          <span>OFFLINE-RESILIENT UX</span>
          <span>ANDROID / IOS</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-[#161616] dark:bg-[#191919] text-white overflow-hidden p-7 sm:p-10 flex flex-col justify-between ${className}`}
    >
      <div className="flex items-center justify-between border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 bg-[#FF5700]" />
          <span className="type-tech text-white/90">PUBLIC PORTAL · PLATE 03</span>
        </div>
        <span className="type-tech text-white/50">CONCEPT STUDY</span>
      </div>

      <div className="my-6 flex-1 flex items-center justify-center">
        <svg viewBox="0 0 460 250" fill="none" aria-hidden="true" className="w-full h-auto">
          <g stroke="white" strokeOpacity="0.09" strokeWidth="0.8">
            <line x1="0" y1="62" x2="460" y2="62" />
            <line x1="0" y1="125" x2="460" y2="125" />
            <line x1="0" y1="188" x2="460" y2="188" />
            <line x1="115" y1="0" x2="115" y2="250" />
            <line x1="230" y1="0" x2="230" y2="250" />
            <line x1="345" y1="0" x2="345" y2="250" />
          </g>

          {/* Four structured intake architectural planes */}
          <rect x="28" y="42" width="84" height="148" stroke="white" strokeOpacity="0.32" strokeWidth="1.1" />
          <rect x="134" y="42" width="84" height="148" stroke="#FF640F" strokeWidth="1.9" />
          <rect x="240" y="42" width="84" height="148" stroke="white" strokeOpacity="0.45" strokeWidth="1.1" />
          <rect x="346" y="42" width="84" height="148" stroke="white" strokeOpacity="0.24" strokeWidth="1.1" />

          {/* Connecting verification vector */}
          <line x1="70" y1="214" x2="388" y2="214" stroke="white" strokeOpacity="0.22" strokeWidth="1.2" />
          <line x1="70" y1="214" x2="176" y2="214" stroke="#FF640F" strokeWidth="2.2" />
          <rect x="66" y="210" width="8" height="8" fill="white" />
          <rect x="172" y="210" width="8" height="8" fill="#FF640F" />
          <rect x="278" y="210" width="8" height="8" stroke="white" strokeOpacity="0.45" fill="none" />
          <rect x="384" y="210" width="8" height="8" stroke="white" strokeOpacity="0.25" fill="none" />

          {/* Active verification detail lines inside step 02 */}
          <line x1="148" y1="86" x2="204" y2="86" stroke="#FF640F" strokeWidth="1.6" />
          <line x1="148" y1="104" x2="194" y2="104" stroke="white" strokeOpacity="0.65" strokeWidth="1.2" />
          <line x1="148" y1="120" x2="188" y2="120" stroke="white" strokeOpacity="0.35" strokeWidth="1.2" />
          <polyline points="148,164 166,144 182,164 192,150 204,164" stroke="#FF640F" strokeWidth="1.5" />

          <g fontFamily="Geist Mono, monospace" fontSize="9.5" letterSpacing="1.3" fill="white" fillOpacity="0.65">
            <text x="42" y="64">01 INTAKE</text>
            <text x="148" y="64" fill="#FF640F">02 VERIFY</text>
            <text x="254" y="64">03 REVIEW</text>
            <text x="360" y="64" fillOpacity="0.4">04 ISSUE</text>
          </g>
        </svg>
      </div>

      <div className="pt-4 border-t border-white/15 flex items-center justify-between font-mono-tech text-[11px] tracking-[0.14em] uppercase text-white/55">
        <span>WCAG 2.2 AA · REF TRACKING</span>
        <span>ACCESSIBLE WEB</span>
      </div>
    </div>
  );
}

/**
 * Unboxed floating architectural plate for the 6-step Approach section.
 */
export function ApproachDiagram({
  visualKey,
  stepNumber,
}: {
  visualKey: ApproachStep['visualKey'];
  stepNumber: string;
}) {
  return (
    <div className="w-full max-w-[360px] mx-auto pt-4 border-t border-[var(--border)] flex flex-col justify-between">
      <div className="flex items-center justify-between type-tech text-[var(--muted)]">
        <span className="text-[var(--accent-text)]">PLATE {stepNumber}</span>
        <span>DELIVERY GEOMETRY</span>
      </div>

      <svg viewBox="0 0 260 260" fill="none" aria-hidden="true" className="w-full h-auto my-4">
        <g stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.75">
          <line x1="16" y1="130" x2="244" y2="130" strokeDasharray="2 5" />
          <line x1="130" y1="16" x2="130" y2="244" strokeDasharray="2 5" />
          <circle cx="130" cy="130" r="94" strokeDasharray="2 6" />
          <path d="M16 26V16H26 M234 16H244V26 M16 234V244H26 M234 244H244V234" strokeOpacity="0.3" />
        </g>

        {visualKey === 'discover' && (
          <g>
            <circle cx="130" cy="130" r="62" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="130" cy="130" r="28" stroke="var(--accent)" strokeWidth="1.8" />
            <line x1="34" y1="130" x2="102" y2="130" stroke="var(--accent)" strokeWidth="1.5" />
            <line x1="158" y1="130" x2="226" y2="130" stroke="var(--accent)" strokeWidth="1.5" />
            <line x1="130" y1="34" x2="130" y2="68" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
            <line x1="130" y1="192" x2="130" y2="226" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
            <rect x="125" y="125" width="10" height="10" fill="var(--accent)" />
          </g>
        )}

        {visualKey === 'strategize' && (
          <g>
            <rect x="38" y="48" width="68" height="44" stroke="currentColor" strokeWidth="1.4" />
            <rect x="154" y="48" width="68" height="44" stroke="currentColor" strokeWidth="1.4" />
            <rect x="96" y="168" width="68" height="44" stroke="var(--accent)" strokeWidth="1.9" />
            <polyline points="72,92 72,130 188,130 188,92" stroke="currentColor" strokeWidth="1.2" />
            <line x1="130" y1="130" x2="130" y2="168" stroke="var(--accent)" strokeWidth="1.9" />
            <rect x="125" y="125" width="10" height="10" fill="var(--accent)" />
          </g>
        )}

        {visualKey === 'design' && (
          <g>
            <rect x="40" y="40" width="180" height="180" stroke="currentColor" strokeWidth="1.35" />
            <line x1="40" y1="82" x2="220" y2="82" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
            <line x1="108" y1="82" x2="108" y2="220" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
            <rect x="56" y="100" width="36" height="36" fill="var(--accent)" />
            <line x1="124" y1="106" x2="202" y2="106" stroke="currentColor" strokeWidth="2.8" />
            <line x1="124" y1="122" x2="182" y2="122" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.6" />
            <polyline points="124,196 152,152 176,196 192,166 208,196" stroke="var(--accent)" strokeWidth="1.8" />
          </g>
        )}

        {visualKey === 'engineer' && (
          <g>
            <polygon points="130,30 216,80 216,180 130,230 44,180 44,80" stroke="currentColor" strokeWidth="1.4" />
            <polyline points="44,80 130,130 216,80" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" />
            <line x1="130" y1="130" x2="130" y2="230" stroke="var(--accent)" strokeWidth="2" />
            <polyline points="80,158 130,84 180,158" stroke="var(--accent)" strokeWidth="1.9" />
            <rect x="125" y="79" width="10" height="10" fill="var(--accent)" />
          </g>
        )}

        {visualKey === 'launch' && (
          <g>
            <polyline points="36,202 114,56 172,202" stroke="currentColor" strokeWidth="2" />
            <polyline points="140,126 178,60 228,188" stroke="var(--accent)" strokeWidth="2.1" />
            <line x1="28" y1="202" x2="232" y2="202" stroke="currentColor" strokeWidth="1.15" />
            <rect x="109" y="51" width="10" height="10" fill="var(--accent)" />
            <rect x="173" y="55" width="10" height="10" fill="var(--accent)" />
          </g>
        )}

        {visualKey === 'evolve' && (
          <g>
            <path d="M44 184 C 86 184, 96 122, 130 122 C 164 122, 178 60, 218 60" stroke="var(--accent)" strokeWidth="2.2" />
            <path d="M44 204 C 94 204, 112 152, 148 152 C 182 152, 196 108, 218 108" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.25" />
            <line x1="130" y1="122" x2="130" y2="204" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
            <rect x="126" y="118" width="8" height="8" fill="var(--accent)" />
            <rect x="214" y="56" width="8" height="8" fill="currentColor" />
          </g>
        )}
      </svg>

      <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between type-tech text-[var(--muted)]">
        <span>SYSTEMATIC DELIVERY</span>
        <span>0{stepNumber.slice(-1)} / 06</span>
      </div>
    </div>
  );
}

/**
 * Unboxed sector-adaptive architectural schematic for the Industries accordion.
 */
export function IndustryDiagram({
  industry,
  index,
  total,
}: {
  industry: IndustryItem;
  index?: number;
  total?: number;
}) {
  return (
    <div className="flex flex-col justify-between">
      <div className="w-10 h-[2px] bg-[var(--accent)] mb-6" aria-hidden="true" />
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-display text-5xl font-medium tracking-[-0.04em] leading-none text-[var(--foreground)] tabular-nums">
          {index ? String(index).padStart(2, '0') : '01'}
          {total ? (
            <span className="text-lg text-[var(--muted)] font-normal ml-1">
              /{String(total).padStart(2, '0')}
            </span>
          ) : null}
        </span>
        <span className="type-tech text-[var(--accent-text)] text-right">{industry.name}</span>
      </div>

      <svg viewBox="0 0 360 190" fill="none" aria-hidden="true" className="w-full h-auto my-8">
        <g stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.75">
          <line x1="12" y1="95" x2="348" y2="95" strokeDasharray="2 6" />
          <line x1="180" y1="12" x2="180" y2="178" strokeDasharray="2 6" />
          <path d="M12 22V12H22 M338 12H348V22 M12 168V178H22 M338 178H348V168" strokeOpacity="0.3" />
        </g>

        {(industry.diagramType === 'finance' || industry.diagramType === 'government') && (
          <g>
            <rect x="38" y="34" width="284" height="122" stroke="currentColor" strokeWidth="1.35" />
            <line x1="132" y1="34" x2="132" y2="156" stroke="currentColor" strokeOpacity="0.35" />
            <line x1="228" y1="34" x2="228" y2="156" stroke="currentColor" strokeOpacity="0.35" />
            <polyline points="56,128 112,88 176,98 246,56 304,70" stroke="var(--accent)" strokeWidth="2" />
            <rect x="242" y="52" width="8" height="8" fill="var(--accent)" />
            <rect x="300" y="66" width="8" height="8" fill="currentColor" />
          </g>
        )}

        {(industry.diagramType === 'healthcare' || industry.diagramType === 'education') && (
          <g>
            <circle cx="110" cy="95" r="54" stroke="currentColor" strokeWidth="1.35" />
            <circle cx="250" cy="95" r="54" stroke="currentColor" strokeWidth="1.35" />
            <line x1="164" y1="95" x2="196" y2="95" stroke="var(--accent)" strokeWidth="2" />
            <rect x="176" y="91" width="8" height="8" fill="var(--accent)" />
            <line x1="110" y1="71" x2="110" y2="119" stroke="var(--accent)" strokeWidth="1.7" />
            <line x1="86" y1="95" x2="134" y2="95" stroke="var(--accent)" strokeWidth="1.7" />
            <circle cx="250" cy="95" r="18" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
        )}

        {(industry.diagramType === 'retail' || industry.diagramType === 'logistics') && (
          <g>
            <rect x="32" y="58" width="74" height="74" stroke="currentColor" strokeWidth="1.35" />
            <rect x="143" y="58" width="74" height="74" stroke="var(--accent)" strokeWidth="1.9" />
            <rect x="254" y="58" width="74" height="74" stroke="currentColor" strokeWidth="1.35" />
            <line x1="106" y1="95" x2="143" y2="95" stroke="var(--accent)" strokeWidth="1.7" />
            <line x1="217" y1="95" x2="254" y2="95" stroke="var(--accent)" strokeWidth="1.7" />
            <rect x="176" y="91" width="8" height="8" fill="var(--accent)" />
          </g>
        )}

        {(industry.diagramType === 'manufacturing' || industry.diagramType === 'realestate') && (
          <g>
            <polyline points="52,152 142,36 226,152" stroke="currentColor" strokeWidth="1.6" />
            <polyline points="154,152 232,52 312,152" stroke="var(--accent)" strokeWidth="1.9" />
            <line x1="34" y1="152" x2="326" y2="152" stroke="currentColor" strokeWidth="1.2" />
            <rect x="138" y="32" width="8" height="8" fill="currentColor" />
            <rect x="228" y="48" width="8" height="8" fill="var(--accent)" />
          </g>
        )}

        {(industry.diagramType === 'agriculture' || industry.diagramType === 'startups') && (
          <g>
            <polyline points="40,148 118,116 182,78 248,96 320,38" stroke="var(--accent)" strokeWidth="2.1" />
            <polyline points="40,148 118,140 182,122 248,128 320,100" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.3" />
            <line x1="40" y1="158" x2="320" y2="158" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
            <rect x="178" y="74" width="8" height="8" fill="var(--accent)" />
            <rect x="316" y="34" width="8" height="8" fill="currentColor" />
          </g>
        )}
      </svg>

      <div className="pt-5 border-t border-[var(--border)]">
        <div className="type-tech text-[var(--muted)] mb-3">ARCHITECTURAL PRIORITIES</div>
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs font-mono-tech text-[var(--foreground)]">
          {industry.focusAreas.map((focus, idx) => (
            <span key={focus}>
              {focus}
              {idx < industry.focusAreas.length - 1 ? ' ·' : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Distinct Swiss architectural poster covers for Insights essays.
 */
export function ArticleCoverGraphic({
  variant,
  className = 'w-full aspect-[16/10]',
}: {
  variant: ArticleItem['coverVariant'];
  className?: string;
}) {
  const isDarkPlate = variant === 'scalability' || variant === 'security-by-design';

  return (
    <div
      className={`overflow-hidden relative ${
        isDarkPlate
          ? 'bg-[#101010] dark:bg-[#151515] text-white'
          : 'bg-[var(--surface)] text-[var(--foreground)]'
      } ${className}`}
    >
      <svg viewBox="0 0 480 300" fill="none" aria-hidden="true" className="w-full h-full">
        <g stroke="currentColor" strokeOpacity={isDarkPlate ? '0.1' : '0.12'} strokeWidth="0.8">
          <line x1="0" y1="75" x2="480" y2="75" />
          <line x1="0" y1="150" x2="480" y2="150" />
          <line x1="0" y1="225" x2="480" y2="225" />
          <line x1="120" y1="0" x2="120" y2="300" />
          <line x1="240" y1="0" x2="240" y2="300" />
          <line x1="360" y1="0" x2="360" y2="300" />
        </g>

        {variant === 'scalability' && (
          <g>
            <rect x="56" y="182" width="84" height="68" stroke="white" strokeOpacity="0.45" strokeWidth="1.4" />
            <rect x="164" y="128" width="112" height="122" stroke="white" strokeOpacity="0.75" strokeWidth="1.5" />
            <rect x="300" y="54" width="124" height="196" stroke="#FF640F" strokeWidth="2.1" />
            <line x1="40" y1="250" x2="440" y2="250" stroke="white" strokeOpacity="0.4" strokeWidth="1.2" />
            <polyline points="98,182 220,128 362,54" stroke="#FF640F" strokeWidth="2" />
            <rect x="357" y="49" width="10" height="10" fill="#FF640F" />
          </g>
        )}

        {variant === 'custom-software' && (
          <g>
            <rect x="64" y="52" width="154" height="196" stroke="currentColor" strokeWidth="1.5" />
            <rect x="262" y="52" width="154" height="84" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.3" />
            <rect x="262" y="164" width="154" height="84" fill="var(--accent)" />
            <line x1="218" y1="94" x2="262" y2="94" stroke="currentColor" strokeWidth="1.2" />
            <line x1="218" y1="206" x2="262" y2="206" stroke="var(--accent)" strokeWidth="2" />
            <polyline points="96,204 142,96 190,204" stroke="currentColor" strokeWidth="1.8" />
            <rect x="137" y="91" width="10" height="10" fill="var(--accent)" />
          </g>
        )}

        {variant === 'security-by-design' && (
          <g>
            <polygon points="240,28 394,88 370,224 240,272 110,224 86,88" stroke="white" strokeOpacity="0.65" strokeWidth="1.5" />
            <polygon points="240,66 346,108 330,198 240,234 150,198 134,108" stroke="white" strokeOpacity="0.32" strokeWidth="1.2" />
            <polygon points="240,104 300,128 290,178 240,198 190,178 180,128" stroke="#FF640F" strokeWidth="2.1" />
            <rect x="234" y="144" width="12" height="12" fill="#FF640F" />
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * Oversized restrained mountain contour lines derived directly from the ErerTech twin-peak mark.
 */
export function BrandMountainContours({
  strokeColor = '#101010',
  opacity = 0.16,
  className = '',
}: {
  strokeColor?: string;
  opacity?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1440 640"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <g stroke={strokeColor} strokeOpacity={opacity} strokeWidth="1.2">
        <polyline points="-40,620 420,96 740,620" />
        <polyline points="560,350 790,104 1260,590" />
        <polyline points="35,640 448,158 722,640" strokeOpacity={opacity * 0.55} />
        <polyline points="604,386 818,166 1208,610" strokeOpacity={opacity * 0.55} />
        <line x1="0" y1="532" x2="1440" y2="532" strokeOpacity={opacity * 0.35} />
      </g>
    </svg>
  );
}
