import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sriram Portfolio",
  description:
    "Portfolio of Sriram — ML Engineer, Data Scientist, and Software Engineer specializing in AI systems, from NLP and computer vision to RAG and MLOps.",
};

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
