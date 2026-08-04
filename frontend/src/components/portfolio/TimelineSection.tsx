"use client";

import { motion } from "framer-motion";
import SectionReveal from "./SectionReveal";
import { EXPERIENCE } from "@/lib/portfolio-data";

export default function TimelineSection() {
  return (
    <SectionReveal id="timeline" className="section-light">
      <div className="max-w-4xl mx-auto">
        <div className="section-kicker text-center">Career</div>
        <h2 className="section-title text-center mt-4">
          Experience <span className="gradient-text">Timeline</span>
        </h2>

        <div className="relative mt-16">
          <div className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-0.5 timeline-line" />

          <div className="space-y-12">
            {EXPERIENCE.map((item, i) => {
              const isLeft = i % 2 === 0;
              return (
                <motion.div
                  key={i}
                  className={`relative flex items-start md:items-center ${
                    isLeft ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                  initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  viewport={{ once: true, margin: "-60px" }}
                >
                  <div
                    className="absolute left-4 md:left-1/2 -translate-x-1/2 w-3 h-3 rounded-full z-10"
                    style={{
                      background: "#101a2e",
                      boxShadow: "0 0 0 4px rgba(16,26,46,0.12)",
                    }}
                  />

                  <div
                    className={`ml-10 md:ml-0 md:w-[calc(50%-2rem)] pf-card rounded-2xl p-6 ${
                      isLeft ? "md:mr-auto md:pr-6" : "md:ml-auto md:pl-6"
                    }`}
                  >
                    <span className="text-xs font-semibold" style={{ color: "#63a6c9" }}>
                      {item.period}
                    </span>
                    <h3 className="text-lg font-semibold mt-1">{item.title}</h3>
                    <p className="text-sm pf-muted mb-2">{item.company}</p>
                    <p className="text-sm leading-relaxed mb-3 pf-muted">
                      {item.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="text-[10px] px-2 py-1 rounded-full border border-[rgba(16,26,46,0.15)] pf-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </SectionReveal>
  );
}
