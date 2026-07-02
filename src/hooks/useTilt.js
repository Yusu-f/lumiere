import { useMotionValue, useSpring } from 'framer-motion'

// Shared 3D hover-tilt: returns spring-smoothed rotateX/rotateY motion values
// plus pointer handlers. Attach the style to a motion element together with
// transformPerspective.
export default function useTilt({ max = 10 } = {}) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, { stiffness: 180, damping: 18 })
  const rotateY = useSpring(ry, { stiffness: 180, damping: 18 })
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(50)

  const onMouseMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width - 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5
    rx.set(-ny * max)
    ry.set(nx * max * 1.2)
    glareX.set((nx + 0.5) * 100)
    glareY.set((ny + 0.5) * 100)
  }
  const onMouseLeave = () => {
    rx.set(0)
    ry.set(0)
    glareX.set(50)
    glareY.set(50)
  }

  return { rotateX, rotateY, glareX, glareY, onMouseMove, onMouseLeave }
}
