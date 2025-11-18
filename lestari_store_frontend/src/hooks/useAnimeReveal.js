import { useEffect, useRef } from 'react';
import anime from 'animejs/lib/anime.es.js';

/**
 * Simple hook to animate a container and its children on mount.
 * Usage:
 *   const ref = useAnimeReveal();
 *   return <div ref={ref}>...</div>
 */
function useAnimeReveal({
  translateY = [24, 0],
  opacity = [0, 1],
  delayStep = 40,
  duration = 500,
  easing = 'easeOutQuad',
} = {}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const children = container.querySelectorAll(':scope > *');

    anime.set(container, { opacity: 1 });

    anime({
      targets: children.length ? children : container,
      translateY,
      opacity,
      delay: anime.stagger(delayStep),
      duration,
      easing,
    });
  }, [translateY, opacity, delayStep, duration, easing]);

  return containerRef;
}

export default useAnimeReveal;


