import { useEffect, useRef } from 'react'

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

// cell: mosaic size in px. mode: 'dither' (patterned edges) or 'threshold' (hard edges).
// level: 0 to 1, higher fills more. src: optional video file instead of the generated pattern.
export default function Dither({ cell = 8, mode = 'dither', level = 0.5, src = '' }) {
  const canvas = useRef(null)
  const probe = useRef(null)
  const video = useRef(null)

  useEffect(() => {
    const c = canvas.current
    const ctx = c.getContext('2d')
    const off = document.createElement('canvas')
    const octx = off.getContext('2d', { willReadFrequently: true })
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let w, h, raf, last = -100

    const resize = () => {
      w = Math.ceil(innerWidth / cell)
      h = Math.ceil(innerHeight / cell)
      c.width = off.width = w
      c.height = off.height = h
    }

    const draw = now => {
      if (!reduce) raf = requestAnimationFrame(draw)
      if (now - last < 50) return // about 20 frames per second
      last = now
      const t = reduce ? 0 : now / 1000
      const [r, g, b] = getComputedStyle(probe.current).color.match(/\d+/g).map(Number)
      const img = ctx.createImageData(w, h)
      let frame = null
      if (src && video.current?.readyState >= 2) {
        octx.drawImage(video.current, 0, 0, w, h)
        frame = octx.getImageData(0, 0, w, h).data
      }
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4
          let v
          if (frame) {
            v = (frame[i] * 0.3 + frame[i + 1] * 0.59 + frame[i + 2] * 0.11) / 255
          } else {
            const nx = x / w * 2, ny = y / w * 2
            v = 0.5 + 0.125 * (
              Math.sin(nx * 4 + t * 0.6) + Math.sin(ny * 5 - t * 0.4) +
              Math.sin((nx + ny) * 3 + t * 0.5) +
              Math.sin(Math.hypot(nx - 1, ny - 0.5) * 8 - t * 0.8)
            )
          }
          const thr = mode === 'dither' ? (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 : 0.5
          if (v + (level - 0.5) > thr) {
            img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255
          }
        }
      }
      ctx.putImageData(img, 0, 0)
    }

    resize()
    draw(0)
    const onResize = () => { resize(); last = -100; if (reduce) draw(0) }
    addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', onResize) }
  }, [cell, mode, level, src])

  return (
    <>
      <span ref={probe} className="dither-probe" aria-hidden="true" />
      <canvas ref={canvas} className="dither" aria-hidden="true" />
      {src && <video ref={video} src={src} muted loop autoPlay playsInline style={{ display: 'none' }} />}
    </>
  )
}