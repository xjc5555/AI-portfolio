import { HeroStage } from "@/components/home/HeroStage";
import { BentoCard } from "@/components/bento/BentoCard";
import { HeroActions } from "@/components/home/HeroActions";
import { HeroPortraitFrame } from "@/components/home/HeroPortraitFrame";
import { Badge } from "@/components/ui/badge";
import { profile } from "@/data/profile";

export function HeroSection() {
  return (
    <div id="overview" className="scroll-mt-4 sm:scroll-mt-20">
      <HeroStage className="hero-stage-band relative flex flex-col justify-center overflow-hidden pt-12 pb-20 sm:min-h-[min(82vh,740px)] sm:pt-32 sm:pb-24 md:pb-28">
        <div className="relative z-10 mx-auto w-full max-w-[1080px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
            <div className="flex flex-col items-center text-center md:col-span-7 md:items-start md:text-left">
              <p className="liquid-glass inline-flex max-w-full items-center justify-center gap-2.5 rounded-full border-accent/25 bg-white/80 px-4 py-2.5 text-[14px] leading-snug shadow-[0_6px_22px_rgba(0,102,204,0.10)] sm:gap-3 sm:px-5 sm:text-[18px] dark:border-accent/35 dark:bg-white/[0.08] dark:shadow-[0_6px_24px_rgba(41,151,255,0.16)]">
                <span className="live-dot-lg shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-normal text-muted">求职意向：</span>
                  <span className="font-semibold text-accent">AI产品经理 / 技术产品经理</span>
                </span>
              </p>

              <h1 className="mt-6 text-[42px] font-semibold leading-[1.07] tracking-[-0.025em] text-ink sm:text-[52px] md:text-[56px]">
                {profile.name}
              </h1>

              <p className="mt-2 font-mono text-[14px] text-muted">{profile.englishName}</p>

              <p className="mt-5 text-[18px] font-light leading-[1.55] text-ink-muted-80 sm:text-[20px]">
                {profile.summary}
              </p>

              <HeroActions email={profile.email} wechat={profile.wechat} />
            </div>

            <div className="flex justify-center md:col-span-5 md:justify-end">
              <HeroPortraitFrame
                name={profile.name}
                realSrc={profile.avatar}
                comicSrc={profile.comicPortrait}
              />
            </div>
          </div>
        </div>
      </HeroStage>

      <section className="band-to-canvas pt-8 pb-12 md:pt-12 md:pb-16">
        <div className="mx-auto w-full max-w-[1080px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
            <BentoCard className="md:col-span-7">
              <div className="flex h-full flex-col p-5 sm:p-7">
                <h2 className="text-[14px] font-semibold tracking-[-0.016em] text-muted">教育背景</h2>
                <div className="mt-5 flex flex-1 flex-col justify-center gap-5">
                  {profile.education.map((item) => (
                    <article key={`${item.school}-${item.period}`}>
                      <p className="font-mono text-[12px] text-ink-muted-48">{item.period}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <h3 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-ink sm:text-[28px]">
                          {item.school}
                        </h3>
                        {item.badges.map((badge) => (
                          <Badge key={badge} variant="accent">
                            {badge}
                          </Badge>
                        ))}
                      </div>
                      <p className="mt-1.5 text-[17px] font-normal leading-[1.47] text-muted">
                        {item.major} · {item.degree}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </BentoCard>

            <BentoCard className="md:col-span-5">
              <div className="flex h-full flex-col p-5 sm:p-7">
                <h2 className="text-[14px] font-semibold tracking-[-0.016em] text-muted">核心聚焦方向</h2>
                <ul className="mt-5 flex flex-1 flex-col justify-between gap-3">
                  {profile.focusAreas.map((area) => (
                    <li
                      key={area}
                      className="rounded-[12px] border border-line bg-parchment px-4 py-3.5 text-[17px] font-semibold leading-[1.3] tracking-[-0.02em] text-ink"
                    >
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            </BentoCard>
          </div>
        </div>
      </section>
    </div>
  );
}
