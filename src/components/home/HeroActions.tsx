"use client";

import { FileText, Mail, MessageSquare } from "lucide-react";
import { useEffect } from "react";
import { useHeroAmbient } from "@/components/home/HeroStage";
import { warmResumeForDevice } from "@/lib/warm-resume";
import { useSiteUi } from "@/components/site/UiProvider";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { MagneticLink } from "@/components/ui/magnetic-button";

export function HeroActions({ email, wechat }: { email: string; wechat: string }) {
  const { setAiOpen } = useSiteUi();
  const { setCtaFocus } = useHeroAmbient();

  useEffect(() => {
    return () => setCtaFocus(false);
  }, [setCtaFocus]);

  return (
    <div className="mt-8 flex flex-col items-center gap-4 md:items-start">
      <div className="flex flex-wrap items-center justify-center gap-3.5 md:justify-start">
        <Button
          magnetic
          variant="accent"
          onClick={() => setAiOpen(true)}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") {
              setCtaFocus(true, event.currentTarget);
            }
          }}
          onPointerLeave={() => setCtaFocus(false)}
          onFocus={(event) => setCtaFocus(true, event.currentTarget)}
          onBlur={() => setCtaFocus(false)}
        >
          体验 AI 简历分身
        </Button>
        <MagneticLink
          href="/cv"
          variant="secondary"
          ripple="blue"
          prefetch={true}
          onPointerEnter={warmResumeForDevice}
          onTouchStart={warmResumeForDevice}
        >
          <FileText className="size-4" />
          查看在线简历
        </MagneticLink>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
        <CopyButton
          variant="pearl"
          size="sm"
          value={email}
          label={`复制邮箱 ${email}`}
          toastMessage="邮箱已复制"
          icon={<Mail className="size-3.5" />}
          className="h-auto max-w-full justify-center whitespace-normal text-center"
        />
        <CopyButton
          variant="pearl"
          size="sm"
          value={wechat}
          label={`复制微信 ${wechat}`}
          toastMessage="微信已复制"
          icon={<MessageSquare className="size-3.5" />}
          className="h-auto max-w-full justify-center whitespace-normal text-center"
        />
      </div>
    </div>
  );
}
