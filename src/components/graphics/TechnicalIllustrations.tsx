import type {
  ApproachStep,
  ArticleItem,
  IndustryItem,
  ProjectItem,
  ServiceItem,
} from '../../types';
import { EditorialImage } from '../ui/EditorialImage';

type ImageDefinition = { src: string; alt: string };

const SERVICE_IMAGES: Record<ServiceItem['illustrationKey'], ImageDefinition> = {
  software: {
    src: '/images/service-software.jpg',
    alt: 'Engineers collaborating on a custom software architecture',
  },
  web: {
    src: '/images/service-web.jpg',
    alt: 'Designers reviewing a responsive website on modern displays',
  },
  mobile: {
    src: '/images/service-mobile.jpg',
    alt: 'A mobile application experience in a contemporary city',
  },
  enterprise: {
    src: '/images/service-enterprise.jpg',
    alt: 'An enterprise team reviewing connected operational systems',
  },
  consulting: {
    src: '/images/service-consulting.jpg',
    alt: 'Technology consultants discussing a digital transformation roadmap',
  },
  cybersecurity: {
    src: '/images/service-cybersecurity.jpg',
    alt: 'A security analyst monitoring a modern security operations workspace',
  },
};

const PROJECT_IMAGES: Record<ProjectItem['visualType'], ImageDefinition> = {
  'enterprise-ops': {
    src: '/images/project-enterprise.jpg',
    alt: 'Connected enterprise operations in a modern logistics environment',
  },
  'mobile-commerce': {
    src: '/images/project-mobile-commerce.jpg',
    alt: 'A mobile commerce experience in a contemporary urban setting',
  },
  'digital-portal': {
    src: '/images/project-portal.jpg',
    alt: 'A digital service portal used in a contemporary service center',
  },
};

const APPROACH_IMAGES: Record<ApproachStep['visualKey'], ImageDefinition> = {
  discover: {
    src: '/images/service-consulting.jpg',
    alt: 'A team discovering requirements together',
  },
  strategize: {
    src: '/images/service-enterprise.jpg',
    alt: 'A team shaping an operational technology strategy',
  },
  design: {
    src: '/images/service-web.jpg',
    alt: 'Designers crafting a digital product experience',
  },
  engineer: {
    src: '/images/service-software.jpg',
    alt: 'Engineers building a reliable software system',
  },
  launch: {
    src: '/images/project-portal.jpg',
    alt: 'A digital product ready for launch',
  },
  evolve: {
    src: '/images/hero-studio.jpg',
    alt: 'A studio team continuously improving digital products',
  },
};

const INDUSTRY_IMAGES: Record<IndustryItem['diagramType'], ImageDefinition> = {
  finance: {
    src: '/images/service-enterprise.jpg',
    alt: 'Financial operations supported by connected digital systems',
  },
  healthcare: {
    src: '/images/project-portal.jpg',
    alt: 'A modern digital service experience for healthcare teams',
  },
  education: {
    src: '/images/service-web.jpg',
    alt: 'A digital learning platform designed on modern displays',
  },
  government: {
    src: '/images/service-consulting.jpg',
    alt: 'Public service teams planning a digital transformation',
  },
  retail: {
    src: '/images/project-mobile-commerce.jpg',
    alt: 'Mobile retail and commerce in a contemporary city',
  },
  logistics: {
    src: '/images/project-enterprise.jpg',
    alt: 'Connected logistics and inventory operations',
  },
  manufacturing: {
    src: '/images/service-enterprise.jpg',
    alt: 'Enterprise systems supporting manufacturing operations',
  },
  realestate: {
    src: '/images/service-web.jpg',
    alt: 'A digital property experience built for modern audiences',
  },
  agriculture: {
    src: '/images/hero-studio.jpg',
    alt: 'Technology supporting agricultural organizations',
  },
  startups: {
    src: '/images/service-software.jpg',
    alt: 'A startup team building custom software',
  },
};

const ARTICLE_IMAGES: Record<ArticleItem['coverVariant'], ImageDefinition> = {
  scalability: {
    src: '/images/project-enterprise.jpg',
    alt: 'Scalable digital infrastructure in a modern operations environment',
  },
  'custom-software': {
    src: '/images/service-software.jpg',
    alt: 'Custom software being engineered by a product team',
  },
  'security-by-design': {
    src: '/images/service-cybersecurity.jpg',
    alt: 'Security by design in a modern engineering workspace',
  },
};

const imageMotion =
  'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]';

/** Photographic service visuals replace the former schematic placeholders. */
export function ServiceIllustration({
  variant,
  className = 'w-full',
}: {
  variant: ServiceItem['illustrationKey'];
  className?: string;
}) {
  const image = SERVICE_IMAGES[variant];
  return (
    <EditorialImage
      src={image.src}
      alt={image.alt}
      ratio="4 / 3"
      className={className}
      imageClassName={imageMotion}
    />
  );
}

/** Cinematic photography for concept portfolio studies. */
export function ProjectVisualStudy({
  visualType,
  className = 'min-h-[280px] w-full',
}: {
  visualType: ProjectItem['visualType'];
  className?: string;
}) {
  const image = PROJECT_IMAGES[visualType];
  return (
    <EditorialImage
      src={image.src}
      alt={image.alt}
      className={className}
      imageClassName={imageMotion}
    />
  );
}

/** Photographic delivery plates for the six-step approach story. */
export function ApproachDiagram({
  visualKey,
  stepNumber,
}: {
  visualKey: ApproachStep['visualKey'];
  stepNumber: string;
}) {
  const image = APPROACH_IMAGES[visualKey];
  return (
    <div className="w-full max-w-[360px] mx-auto pt-4 border-t border-[var(--border)] flex flex-col justify-between">
      <div className="flex items-center justify-between type-tech text-[var(--muted)]">
        <span className="text-[var(--accent-text)]">PLATE {stepNumber}</span>
        <span>DELIVERY IN PRACTICE</span>
      </div>
      <EditorialImage
        src={image.src}
        alt={image.alt}
        ratio="1 / 1"
        className="my-4 w-full"
        imageClassName={imageMotion}
      />
      <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between type-tech text-[var(--muted)]">
        <span>SYSTEMATIC DELIVERY</span>
        <span>0{stepNumber.slice(-1)} / 06</span>
      </div>
    </div>
  );
}

/** Sector-specific photography paired with the existing industry dossier. */
export function IndustryDiagram({
  industry,
  index,
  total,
}: {
  industry: IndustryItem;
  index?: number;
  total?: number;
}) {
  const image = INDUSTRY_IMAGES[industry.diagramType];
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
      <EditorialImage
        src={image.src}
        alt={image.alt}
        ratio="4 / 3"
        className="my-8 w-full"
        imageClassName={imageMotion}
      />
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

/** Photographic editorial covers for Insights essays. */
export function ArticleCoverGraphic({
  variant,
  className = 'w-full',
  ratio = '16 / 10',
}: {
  variant: ArticleItem['coverVariant'];
  className?: string;
  ratio?: string;
}) {
  const image = ARTICLE_IMAGES[variant];
  return (
    <EditorialImage
      src={image.src}
      alt={image.alt}
      ratio={ratio}
      className={className}
      imageClassName={imageMotion}
    />
  );
}

/** Restrained brand geometry remains as an intentional decorative accent. */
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
