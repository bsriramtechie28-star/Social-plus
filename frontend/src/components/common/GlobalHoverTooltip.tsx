"use client";

import { useEffect, useRef, useState } from "react";

type TooltipState = {
  text: string;
  visible: boolean;
  x: number;
  y: number;
};

const TOOLTIP_SELECTOR = "[title],[data-sp-tooltip-title]";
const TOOLTIP_MARGIN = 12;
const TOOLTIP_OFFSET = 14;

function getTooltipElement(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  return target.closest(TOOLTIP_SELECTOR) as HTMLElement | null;
}

export default function GlobalHoverTooltip() {
  const [mounted, setMounted] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState>({
    text: "",
    visible: false,
    x: 0,
    y: 0,
  });

  const tooltipRef = useRef<HTMLDivElement>(null);
  const activeElementRef = useRef<HTMLElement | null>(null);
  const activeTitleRef = useRef("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return undefined;

    const restoreTitle = () => {
      const activeElement = activeElementRef.current;
      const activeTitle = activeTitleRef.current;

      if (activeElement && activeTitle && !activeElement.getAttribute("title")) {
        activeElement.setAttribute("title", activeTitle);
      }

      activeElementRef.current = null;
      activeTitleRef.current = "";
    };

    const positionTooltip = () => {
      const activeElement = activeElementRef.current;
      const tooltipNode = tooltipRef.current;
      if (!activeElement || !tooltipNode) return;

      const rect = activeElement.getBoundingClientRect();
      const tooltipRect = tooltipNode.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let x = rect.left + rect.width / 2;
      let y = rect.bottom + TOOLTIP_OFFSET;

      const halfWidth = tooltipRect.width / 2;
      if (x - halfWidth < TOOLTIP_MARGIN) {
        x = TOOLTIP_MARGIN + halfWidth;
      } else if (x + halfWidth > viewportWidth - TOOLTIP_MARGIN) {
        x = viewportWidth - TOOLTIP_MARGIN - halfWidth;
      }

      if (y + tooltipRect.height > viewportHeight - TOOLTIP_MARGIN) {
        y = Math.max(TOOLTIP_MARGIN, rect.top - tooltipRect.height - 10);
      }

      setTooltip((current) => (
        current.visible
          ? { ...current, x, y }
          : current
      ));
    };

    const showTooltip = (element: HTMLElement | null) => {
      if (!element) return;

      const title = (
        element.getAttribute("title")
        || element.getAttribute("data-sp-tooltip-title")
        || ""
      ).trim();

      if (!title) return;

      if (activeElementRef.current && activeElementRef.current !== element) {
        restoreTitle();
      }

      activeElementRef.current = element;
      activeTitleRef.current = title;
      element.setAttribute("data-sp-tooltip-title", title);
      if (element.getAttribute("title")) {
        element.removeAttribute("title");
      }

      setTooltip({
        text: title,
        visible: true,
        x: 0,
        y: 0,
      });

      window.requestAnimationFrame(positionTooltip);
    };

    const hideTooltip = () => {
      restoreTitle();
      setTooltip((current) => (
        current.visible
          ? { ...current, visible: false, text: "" }
          : current
      ));
    };

    const handleMouseOver = (event: MouseEvent) => {
      const tooltipElement = getTooltipElement(event.target);
      if (!tooltipElement) return;
      showTooltip(tooltipElement);
    };

    const handleMouseOut = (event: MouseEvent) => {
      const activeElement = activeElementRef.current;
      if (!activeElement) return;

      const relatedTarget = event.relatedTarget as Node | null;
      if (relatedTarget && activeElement.contains(relatedTarget)) return;

      const nextTooltipElement = getTooltipElement(relatedTarget);
      if (nextTooltipElement) {
        showTooltip(nextTooltipElement);
        return;
      }

      hideTooltip();
    };

    const handleFocusIn = (event: FocusEvent) => {
      showTooltip(getTooltipElement(event.target));
    };

    const handleFocusOut = (event: FocusEvent) => {
      const nextTooltipElement = getTooltipElement(event.relatedTarget);
      if (nextTooltipElement) {
        showTooltip(nextTooltipElement);
        return;
      }

      hideTooltip();
    };

    const handlePointerDown = () => {
      hideTooltip();
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        hideTooltip();
      }
    };

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    document.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("scroll", positionTooltip, true);
    window.addEventListener("resize", positionTooltip);
    window.addEventListener("keydown", handleEscape);

    return () => {
      restoreTitle();
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      document.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("scroll", positionTooltip, true);
      window.removeEventListener("resize", positionTooltip);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mounted]);

  if (!mounted) {
    return null;
  }

  return (
    <div
      ref={tooltipRef}
      className={`sp-platform-tooltip ${tooltip.visible ? "sp-platform-tooltip-visible" : ""}`}
      style={{
        left: tooltip.x,
        top: tooltip.y,
      }}
      role="tooltip"
      aria-hidden={!tooltip.visible}
    >
      <span className="sp-platform-tooltip-text">{tooltip.text}</span>
    </div>
  );
}
