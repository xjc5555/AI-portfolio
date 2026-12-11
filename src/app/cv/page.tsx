import type { Metadata } from "next";
import { PdfResumeViewer } from "@/components/cv/PdfResumeViewer";

export const metadata: Metadata = {
  title: "在线简历",
  description: "徐佳聪（AI 产品经理 / 技术产品经理）原版 PDF 在线简历预览与下载。",
};

export default function CvPage() {
  return (
    <div className="cv-page min-h-screen bg-parchment pt-8 pb-28 sm:pt-28 sm:pb-20">
      <PdfResumeViewer />
    </div>
  );
}
