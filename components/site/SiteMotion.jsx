"use client";

import { useEffect, useRef } from "react";

// Animates [data-reveal] elements as they scroll into view and draws the page progress bar.
export default function SiteMotion() {
  const progressRef = useRef(null);

  useEffect(() => {
    // Content is visible by default. Only items still below the screen are hidden for
    // the animation, and the tall top margin also reveals anything scrolled past quickly.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "100000px 0px 10% 0px" }
    );
    const pending = [...document.querySelectorAll("[data-reveal]")].filter(
      (element) =>
        element.getBoundingClientRect().top > window.innerHeight * 1.1
    );
    pending.forEach((element) => {
      element.classList.add("will-reveal");
      observer.observe(element);
    });

    const updateProgress = () => {
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? window.scrollY / distance : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });

    return () => {
      observer.disconnect();
      pending.forEach((element) => element.classList.remove("will-reveal"));
      window.removeEventListener("scroll", updateProgress);
    };
  }, []);

  return <div className="site-progress" ref={progressRef} aria-hidden="true" />;
}
