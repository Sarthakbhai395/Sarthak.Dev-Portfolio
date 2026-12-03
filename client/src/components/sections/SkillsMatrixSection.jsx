import { motion } from 'framer-motion';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SKILL_CATEGORIES } from '@/constants/portfolio';
import { StaggerGrid, StaggerItem } from '@/animations/motionPrimitives';
import { useMotionPreference } from '@/hooks/useMotionPreference';

export function SkillsMatrixSection({ skills = [] }) {
  const { reducedMotion } = useMotionPreference();
  const grouped = SKILL_CATEGORIES.map((category) => ({
    category,
    items: skills.filter((s) => s.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <section id="skills" className="py-14 sm:py-20 lg:py-22 hairline-t">
      <div className="container-editorial">
        <SectionHeader
          index="04"
          eyebrow="Technical Stack"
          title="Core engineering capabilities."
          description="Structured stack across frontend, backend, database management, authentication, API design, state, animation, testing, and deployment."
        />

        {grouped.length === 0 ? (
          <div className="editorial-surface p-6 text-sm text-bone-400 sm:p-8">
            Skills matrix is empty. Manage technical skills in the Admin CMS.
          </div>
        ) : (
          <StaggerGrid className="grid gap-px border border-charcoal-700 bg-charcoal-700 sm:grid-cols-2 lg:grid-cols-3">
            {grouped.map((group, idx) => (
              <StaggerItem key={group.category} className="flex">
                <motion.div
                  whileHover={reducedMotion ? undefined : { backgroundColor: '#111417' }}
                  transition={{ duration: 0.25 }}
                  className="group flex w-full flex-col justify-between space-y-4 bg-charcoal-950 p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-charcoal-700/70 pb-3">
                    <h3 className="font-display text-sm font-semibold text-bone-100 transition-colors group-hover:text-lime-accent">
                      {group.category}
                    </h3>
                    <span className="font-mono text-[11px] text-lime-accent">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <ul className="flex-1 space-y-2.5">
                    {group.items.map((skill) => (
                      <motion.li
                        key={skill._id || skill.name}
                        whileHover={reducedMotion ? undefined : { x: 4 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        className="flex items-center justify-between gap-3 text-sm text-bone-300"
                      >
                        <span className="flex items-center gap-2">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-lime-accent/70" />
                          <span>{skill.name}</span>
                        </span>
                        {skill.proficiencyLevel && (
                          <span
                            className={`shrink-0 font-mono text-[10px] uppercase tracking-wider ${
                              skill.proficiencyLevel === 'Core'
                                ? 'text-lime-accent/85'
                                : 'text-bone-500'
                            }`}
                          >
                            {skill.proficiencyLevel}
                          </span>
                        )}
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </section>
  );
}
