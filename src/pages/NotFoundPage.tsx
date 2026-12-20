import { useLocation } from 'react-router-dom';
import { BrandMountainContours } from '../components/graphics/TechnicalIllustrations';
import { PageSEO } from '../components/seo/PageSEO';
import { ActionLink, SectionLabel } from '../components/ui/EditorialPrimitives';
import { LOGO_LANDMARKS_2D, logoToSvg } from '../lib/digitalPeaksGeometry';
import { resolveNotFoundContext } from '../lib/routing';

export function NotFoundPage() {
  const { pathname } = useLocation();
  const context = resolveNotFoundContext(pathname);

  const p1L = logoToSvg(LOGO_LANDMARKS_2D.p1LeftBase, 360, 220, 26, 20);
  const p1A = logoToSvg(LOGO_LANDMARKS_2D.p1Apex, 360, 220, 26, 20);
  const p1R = logoToSvg(LOGO_LANDMARKS_2D.p1RightBase, 360, 220, 26, 20);
  const s = logoToSvg(LOGO_LANDMARKS_2D.saddle, 360, 220, 26, 20);
  const p2A = logoToSvg(LOGO_LANDMARKS_2D.p2Apex, 360, 220, 26, 20);
  const p2R = logoToSvg(LOGO_LANDMARKS_2D.p2RightBase, 360, 220, 26, 20);

  return (
    <>
      <PageSEO
        title="404 — Unfamiliar Terrain | ErerTech"
        description={context.description}
        path="/404"
        noIndex
      />

      <section className="relative min-h-[76vh] flex items-center overflow-hidden">
        <BrandMountainContours
          strokeColor="currentColor"
          opacity={0.09}
          className="absolute inset-0 w-full h-full text-[var(--foreground)]"
        />

        <div className="erer-container relative z-10 py-20 sm:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7">
              <SectionLabel text={context.label} showIndicator />
              <h1 className="type-page mt-6">
                {context.headline}
                <span className="text-[var(--accent)]">.</span>
              </h1>
              <p className="type-body-lg text-[var(--text)] mt-6 max-w-xl">
                {context.description}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <ActionLink to="/" variant="primary" icon="up-right">
                  Return home
                </ActionLink>
                <ActionLink
                  to={context.secondaryTo}
                  variant="secondary"
                  icon="up-right"
                >
                  {context.secondaryLabel}
                </ActionLink>
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[var(--border)] lg:pl-10">
              <div className="border-t-2 border-t-[var(--accent)] pt-5">
                <div className="flex items-center justify-between type-tech text-[var(--muted)] pb-4 border-b border-[var(--border)]">
                  <span>COORDINATES LOST</span>
                  <span className="text-[var(--accent-text)]">404</span>
                </div>
                <svg
                  viewBox="0 0 360 220"
                  fill="none"
                  aria-hidden="true"
                  className="w-full h-auto my-8 text-[var(--foreground)]"
                >
                  <line
                    x1="20"
                    y1={p1L.y}
                    x2="340"
                    y2={p1L.y}
                    stroke="currentColor"
                    strokeOpacity="0.22"
                  />
                  <polyline
                    points={`${p1L.x},${p1L.y} ${p1A.x},${p1A.y} ${p1R.x},${p1R.y}`}
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <polyline
                    points={`${s.x},${s.y} ${p2A.x},${p2A.y} ${p2R.x},${p2R.y}`}
                    stroke="var(--accent)"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <rect x={p1A.x - 4} y={p1A.y - 4} width="8" height="8" fill="currentColor" />
                  <rect x={p2A.x - 4} y={p2A.y - 4} width="8" height="8" fill="var(--accent)" />
                </svg>
                <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between gap-4 type-tech text-[var(--muted)]">
                  <span>BASE CAMP · ADDIS ABABA</span>
                  <span>09°01′N 38°45′E</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
