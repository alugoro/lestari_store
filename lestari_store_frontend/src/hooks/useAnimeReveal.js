import { useEffect, useRef } from 'react';
import anime from 'animejs'; // ✅ Import yang benar untuk Vite

/**
 * Custom hook untuk animasi reveal dengan Anime.js
 * @param {Object} options - Opsi konfigurasi animasi
 */
export const useAnimeReveal = (options = {}) => {
  const elementRef = useRef(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const defaultOptions = {
      opacity: [0, 1],
      translateY: [30, 0],
      duration: 800,
      easing: 'easeOutExpo',
      delay: 0,
    };

    anime({
      targets: elementRef.current,
      ...defaultOptions,
      ...options,
    });
  }, []);

  return elementRef;
};

/**
 * Hook untuk animasi fade in
 */
export const useAnimeFadeIn = (delay = 0) => {
  return useAnimeReveal({
    opacity: [0, 1],
    duration: 600,
    delay,
    easing: 'easeOutQuad',
  });
};

/**
 * Hook untuk animasi slide in dari kiri
 */
export const useAnimeSlideInLeft = (delay = 0) => {
  return useAnimeReveal({
    opacity: [0, 1],
    translateX: [-50, 0],
    duration: 700,
    delay,
    easing: 'easeOutCubic',
  });
};

/**
 * Hook untuk animasi slide in dari kanan
 */
export const useAnimeSlideInRight = (delay = 0) => {
  return useAnimeReveal({
    opacity: [0, 1],
    translateX: [50, 0],
    duration: 700,
    delay,
    easing: 'easeOutCubic',
  });
};

/**
 * Hook untuk animasi scale up
 */
export const useAnimeScaleUp = (delay = 0) => {
  return useAnimeReveal({
    opacity: [0, 1],
    scale: [0.8, 1],
    duration: 600,
    delay,
    easing: 'easeOutBack',
  });
};

/**
 * Hook untuk animasi stagger (multiple elements)
 */
export const useAnimeStagger = (selector, options = {}) => {
  useEffect(() => {
    const elements = document.querySelectorAll(selector);
    if (elements.length === 0) return;

    const defaultOptions = {
      opacity: [0, 1],
      translateY: [30, 0],
      duration: 800,
      delay: anime.stagger(100), // 100ms delay per item
      easing: 'easeOutExpo',
    };

    anime({
      targets: elements,
      ...defaultOptions,
      ...options,
    });
  }, [selector]);
};

/**
 * Function untuk trigger manual animation
 */
export const triggerAnime = (target, options = {}) => {
  return anime({
    targets: target,
    duration: 600,
    easing: 'easeOutExpo',
    ...options,
  });
};

export default useAnimeReveal;