"use client";

import { useState } from "react";
import TopicCard3D from "./TopicCard3D";
import type { TopicDetail } from "@/lib/knowledge-sector-details";

export default function TopicCardGrid({ topics }: { topics: TopicDetail[] }) {
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {topics.map((topic, i) => (
        <TopicCard3D
          key={topic.slug}
          topic={topic}
          index={i}
          delay={i * 0.055}
          expanded={expandedSlug === topic.slug}
          onToggle={() => setExpandedSlug(expandedSlug === topic.slug ? null : topic.slug)}
        />
      ))}
    </div>
  );
}
