import type Lenis from 'lenis'
import { useCallback, useSyncExternalStore } from 'react'
import { useReducedMotion } from '../hooks/useMediaQuery'

/*
 * The page has one smooth scroller. It lives in a tiny external store (owned by <SmoothScroll>)
 * so any component can read it without prop drilling and re-render when it appears or goes.
 */
let current: Lenis | null = null
const listeners = new Set<() => void>()

export const lenisStore = {
  set(instance: Lenis | null) {
    current = instance
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get: () => current,
}

/** The active Lenis instance, or null when smooth scrolling is off (reduced motion). */
export function useLenis() {
  return useSyncExternalStore(lenisStore.subscribe, lenisStore.get, () => null)
}

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - 2 ** (-10 * t))

/**
 * Scrolls to an in-page target (selector, element or y offset) and moves keyboard focus to the
 * destination so screen-reader and keyboard users land where sighted users do.
 */
export function useScrollTo() {
  const lenis = useLenis()
  const reduced = useReducedMotion()

  return useCallback(
    (target: string | HTMLElement | number, options: { immediate?: boolean } = {}) => {
      const element = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
      const destination = typeof element === 'number' ? element : (element ?? 0)

      const focusTarget = () => {
        if (!(element instanceof HTMLElement)) return
        if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1')
        element.focus({ preventScroll: true })
      }

      if (lenis) {
        lenis.scrollTo(destination, {
          duration: options.immediate ? 0 : 1.6,
          immediate: options.immediate ?? false,
          easing: easeOutExpo,
          force: true,
          onComplete: focusTarget,
        })
        return
      }

      const top =
        typeof destination === 'number' ? destination : destination.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top, behavior: reduced || options.immediate ? 'auto' : 'smooth' })
      focusTarget()
    },
    [lenis, reduced],
  )
}
