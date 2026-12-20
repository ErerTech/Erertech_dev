import { PROJECTS } from '../../data/projects';
import { getPublishedProjects } from '../../lib/filters';
import { SectionLabel } from '../ui/EditorialPrimitives';
import { AnimatedHeading, InteractiveLink } from '../ui/MotionPrimitives';
import { ProjectReveal } from './ProjectReveal';

/**
 * Act 04 — Selected Work (Sequential Cinematic Project Showcase).
 *
 * Presents published ErerTech concept studies as monumental, full-width
 * editorial chapters rather than a repetitive card grid.
 */
export function SelectedWorkSection() {
  const projects = getPublishedProjects(PROJECTS);

  return (
    <section
      aria-labelledby="selected-work-heading"
      className="erer-section border-b border-[var(--border)]"
    >
      <div className="erer-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mb-12 sm:mb-16 lg:mb-20">
          <div className="lg:col-span-8">
            <SectionLabel index="04" text="SELECTED WORK" showIndicator />
            <AnimatedHeading
              as="h2"
              lines={[
                <span key="work-title" id="selected-work-heading">
                  Ideas turned into reality<span className="text-[var(--accent)]">.</span>
                </span>,
              ]}
              className="type-section mt-4 sm:mt-6"
            />
          </div>

          <div className="lg:col-span-4 lg:text-right flex flex-col lg:items-end gap-3">
            <p className="text-sm sm:text-base text-[var(--muted)] max-w-sm lg:text-right">
              Architectural product studies illustrating how we structure enterprise, mobile,
              and public-facing digital systems.
            </p>
            <InteractiveLink to="/work" icon="up-right" cursor="link">
              View all work
            </InteractiveLink>
          </div>
        </div>

        <div>
          {projects.map((project, index) => (
            <ProjectReveal key={project.slug} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
