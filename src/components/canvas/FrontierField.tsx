import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { FrontierRenderer } from './frontierRenderer'

export interface FrontierFieldHandle {
  setProgress: (value: number) => void
  setIntro: (value: number) => void
}

/**
 * React wrapper for the Frontier Field renderer: sizing, pointer input and lifecycle.
 * Animates only while on screen and while the tab is visible.
 */
export function FrontierField({ ref, className }: { ref?: Ref<FrontierFieldHandle>; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rendererRef = useRef<FrontierRenderer | null>(null)
  const pending = useRef({ progress: 0, intro: 0 })
  const reduced = useReducedMotion()

  useImperativeHandle(
    ref,
    () => ({
      setProgress: (value) => {
        pending.current.progress = value
        rendererRef.current?.setProgress(value)
      },
      setIntro: (value) => {
        pending.current.intro = value
        rendererRef.current?.setIntro(value)
      },
    }),
    [],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let renderer: FrontierRenderer
    try {
      renderer = new FrontierRenderer(canvas, reduced)
    } catch {
      return // No 2D context: the CSS glow behind the canvas still carries the scene.
    }
    rendererRef.current = renderer
    renderer.setIntro(reduced ? 1 : pending.current.intro)
    renderer.setProgress(pending.current.progress)

    const resize = () => renderer.resize(canvas.clientWidth, canvas.clientHeight)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    let onScreen = true
    const sync = () => (onScreen && !document.hidden ? renderer.start() : renderer.stop())
    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting)
      sync()
    })
    intersection.observe(canvas)
    document.addEventListener('visibilitychange', sync)

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const inside = event.clientY >= rect.top && event.clientY <= rect.bottom
      renderer.setPointer(event.clientX, event.clientY, inside)
    }
    if (!reduced) window.addEventListener('pointermove', onPointerMove, { passive: true })

    sync()
    return () => {
      resizeObserver.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pointermove', onPointerMove)
      renderer.destroy()
      rendererRef.current = null
    }
  }, [reduced])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
