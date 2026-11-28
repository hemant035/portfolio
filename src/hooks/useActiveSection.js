import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] ?? 'home');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setIsScrolled(scrollY >= 50);

      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (!section) continue;
        const sectionTop = section.offsetTop - 58;
        const sectionHeight = section.offsetHeight;
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          setActiveSection(id);
          return;
        }
      }
      if (scrollY <= 58 && sectionIds[0]) {
        setActiveSection(sectionIds[0]);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sectionIds]);

  return { activeSection, isScrolled };
}
