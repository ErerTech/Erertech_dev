import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ExperienceProvider } from './components/experience/ExperienceProvider';
import { ThemeProvider } from './hooks/useTheme';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';

const StudioPage = lazy(() =>
  import('./pages/StudioPage').then((m) => ({ default: m.StudioPage })),
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })),
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })),
);
const WorkPage = lazy(() =>
  import('./pages/WorkPage').then((m) => ({ default: m.WorkPage })),
);
const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
);
const IndustriesPage = lazy(() =>
  import('./pages/IndustriesPage').then((m) => ({ default: m.IndustriesPage })),
);
const TechnologiesPage = lazy(() =>
  import('./pages/TechnologiesPage').then((m) => ({ default: m.TechnologiesPage })),
);
const InsightsPage = lazy(() =>
  import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage })),
);
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage })),
);
const CareersPage = lazy(() =>
  import('./pages/CareersPage').then((m) => ({ default: m.CareersPage })),
);
const JobDetailPage = lazy(() =>
  import('./pages/CareersPage').then((m) => ({ default: m.JobDetailPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const StartProjectPage = lazy(() =>
  import('./pages/StartProjectPage').then((m) => ({ default: m.StartProjectPage })),
);
const PrivacyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="erer-container min-h-[60svh] flex items-center"
    >
      <span className="type-tech text-[var(--muted)]">LOADING</span>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ExperienceProvider>
        <BrowserRouter>
          <MainLayout>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/studio" element={<StudioPage />} />

                <Route path="/services" element={<ServicesPage />} />
                <Route
                  path="/services/software-development"
                  element={<ServiceDetailPage slug="software-development" />}
                />
                <Route
                  path="/services/web-development"
                  element={<ServiceDetailPage slug="web-development" />}
                />
                <Route
                  path="/services/mobile-development"
                  element={<ServiceDetailPage slug="mobile-development" />}
                />
                <Route
                  path="/services/enterprise-systems"
                  element={<ServiceDetailPage slug="enterprise-systems" />}
                />
                <Route
                  path="/services/technology-consulting"
                  element={<ServiceDetailPage slug="technology-consulting" />}
                />
                <Route
                  path="/services/cybersecurity"
                  element={<ServiceDetailPage slug="cybersecurity" />}
                />

                <Route path="/work" element={<WorkPage />} />
                <Route path="/work/:slug" element={<ProjectDetailPage />} />

                <Route path="/industries" element={<IndustriesPage />} />
                <Route path="/technologies" element={<TechnologiesPage />} />

                <Route path="/insights" element={<InsightsPage />} />
                <Route path="/insights/:slug" element={<ArticleDetailPage />} />

                <Route path="/careers" element={<CareersPage />} />
                <Route path="/careers/:slug" element={<JobDetailPage />} />

                <Route path="/contact" element={<ContactPage />} />
                <Route path="/start-project" element={<StartProjectPage />} />

                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />

                <Route path="/404" element={<NotFoundPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </MainLayout>
        </BrowserRouter>
      </ExperienceProvider>
    </ThemeProvider>
  );
}
