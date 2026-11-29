import { useEffect } from 'react';

// netliify badge
export default function RemoveBadge() {
  useEffect(() => {
    const removeBadge = () => {
      document.querySelectorAll('#nl-badge-frame').forEach((iframe) => {
        iframe.remove();
      });
    };

    removeBadge();

    const observer = new MutationObserver(removeBadge);

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  return null;
}