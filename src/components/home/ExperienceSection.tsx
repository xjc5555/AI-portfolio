import { BentoCard } from "@/components/bento/BentoCard";
import { ExperienceCard } from "@/components/home/ExperienceCard";
import { experiences } from "@/data/experience";

export function ExperienceSection() {
  return (
    <section id="experience" className="band-to-parchment scroll-mt-4 pt-10 pb-12 sm:scroll-mt-20 md:pt-12 md:pb-16">
      <div className="mx-auto w-full max-w-[1080px] px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">
            实习经历
          </h2>
        </div>
        <div className="mt-7 grid grid-cols-1 gap-5 md:gap-6">
          {experiences.map((item) => (
            <article key={item.id} aria-label={item.slotLabel}>
              <BentoCard dashed={item.isPlaceholder} variant="soft">
                <ExperienceCard item={item} />
              </BentoCard>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
