import { ArrowUp, Mail, MessageSquare } from "lucide-react";
import { FooterSilkString } from "@/components/site/FooterSilkString";
import { buttonVariants } from "@/components/ui/button-variants";
import { CopyButton } from "@/components/ui/copy-button";
import { profile } from "@/data/profile";

export function SiteFooter() {
  return (
    <footer className="relative bg-canvas pt-10 pb-28 text-ink-muted-80 sm:py-11">
      <FooterSilkString />
      <div className="relative z-10 mx-auto w-full max-w-[1080px] px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center sm:gap-8">
          <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[15px] leading-[1.47] text-muted">
            <span className="text-[18px] font-semibold tracking-[-0.015em] text-ink">
              {profile.name}
            </span>
            <span aria-hidden="true" className="text-ink-muted-48">
              ·
            </span>
            <span>{profile.headline}</span>
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <CopyButton
              variant="pearl"
              size="sm"
              value={profile.email}
              label="复制邮箱"
              toastMessage="邮箱已复制"
              icon={<Mail className="size-3.5" />}
            />
            <CopyButton
              variant="pearl"
              size="sm"
              value={profile.wechat}
              label="复制微信"
              toastMessage="微信已复制"
              icon={<MessageSquare className="size-3.5" />}
            />
            <a
              href="#overview"
              className={buttonVariants({ variant: "pearl", size: "sm" })}
              aria-label="回到顶部"
            >
              <ArrowUp className="size-3.5 shrink-0" />
              <span>顶部</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
