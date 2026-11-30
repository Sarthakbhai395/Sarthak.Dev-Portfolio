import { SectionHeader } from '@/components/ui/SectionHeader';
import { SKILL_CATEGORIES } from '@/constants/portfolio';
import { StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';

export function SkillsMatrixSection({ skills = [] }) {
  const grouped = SKILL_CATEGORIES.map((category) => ({
    category,
    items: skills.filter((s) => s.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <section id="skills" className="py-16 sm:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="04"
          eyebrow="Technical Stack"
          title="Core engineering capabilities."
          description="Structured stack across frontend, backend, database management, authentication, API design, state, animation, testing, and deployment."
        />

        {grouped.length === 0 ? (
          <div className="editorial-surface p-8 text-sm text-bone-400">
            Skills matrix is empty. Manage technical skills in the Admin CMS.
          </div>
        ) : (
          <StaggerGrid className="grid gap-px border border-charcoal-700 bg-charcoal-700 sm:grid-cols-2 lg:grid-cols-3">
            {grouped.map((group, idx) => (
              <StaggerItem key={group.category} className="flex">
                <div className="flex w-full flex-col justify-between bg-charcoal-950 p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-charcoal-700/70 pb-3">
                    <h3 className="font-display text-sm font-semibold text-bone-100">
                      {group.category}
                    </h3>
                    <span className="font-mono text-[11px] text-lime-accent">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <ul className="space-y-2.5 flex-1">
                    {group.items.map((skill) => (
                      <li
                        key={skill._id || skill.name}
                        className="flex items-center justify-between gap-3 text-sm text-bone-300"
                      >
                        <span>{skill.name}</span>
                        {skill.proficiencyLevel && (
                          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-bone-500">
                            {skill.proficiencyLevel}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}
