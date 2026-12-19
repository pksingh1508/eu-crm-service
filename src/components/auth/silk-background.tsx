'use client'

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

const VERTEX_SHADER = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`

// Two sheets of silk hang from opposite corners. Each has a crisp, slowly
// swaying edge and soft folds behind it; the middle stays dark for the form.
const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uTime;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 gold(float light) {
  vec3 color = mix(vec3(0.030, 0.022, 0.012), vec3(0.36, 0.19, 0.02), smoothstep(0.0, 0.45, light));
  color = mix(color, vec3(0.93, 0.62, 0.03), smoothstep(0.35, 0.8, light));
  return mix(color, vec3(1.0, 0.88, 0.52), smoothstep(0.8, 1.15, light));
}

// inward: unit vector from the corner towards the middle of the screen
vec4 sheet(vec2 p, vec2 corner, vec2 inward, float reach, float phase) {
  vec2 r = p - corner;
  float s = dot(r, vec2(-inward.y, inward.x));
  float t = uTime;

  float edge = reach
    + 0.085 * sin(s * 2.3 + t * 0.22 + phase)
    + 0.030 * sin(s * 4.7 - t * 0.17 + phase * 2.0);
  float d = edge - dot(r, inward);

  // Folds run roughly along the edge and fan out where the fabric bunches up
  float w = d * (13.0 + 6.0 * sin(s * 1.3 + phase))
    + 2.1 * sin(s * 1.9 + t * 0.16 + phase)
    + 0.6 * sin(s * 4.1 + d * 6.0 - t * 0.13);
  float broad = pow(0.5 + 0.5 * sin(w), 1.5);
  float fine = pow(0.5 + 0.5 * sin(w * 2.3 + s * 3.1 + phase), 4.0);
  float crease = pow(0.5 + 0.5 * sin(w * 0.5 - s * 2.2 + t * 0.08), 14.0);

  float light = 0.13 + 0.50 * broad + 0.15 * fine + 0.22 * crease;
  light += 0.30 * exp(-d * 16.0);
  light *= 0.78 + 0.26 * sin(s * 1.9 - t * 0.12 + phase * 1.3);

  float mask = smoothstep(0.0, 2.5 / min(uResolution.x, uResolution.y), d);
  return vec4(gold(light), mask);
}

void main() {
  float unit = min(uResolution.x, uResolution.y);
  vec2 halfSize = 0.5 * uResolution / unit;
  vec2 p = gl_FragCoord.xy / unit - halfSize;

  vec3 color = vec3(0.022, 0.020, 0.018);
  color += vec3(0.060, 0.038, 0.008) * exp(-2.2 * length(p - vec2(0.0, -halfSize.y)));

  // Wide screens have room for long sheets; on phones they stay in the corners
  float room = length(halfSize);
  float wide = smoothstep(0.8, 1.7, uResolution.x / uResolution.y);
  vec2 drift = uPointer * 0.018;

  vec4 top = sheet(p + drift, halfSize, normalize(vec2(-1.0, mix(-1.0, -0.62, wide))),
    room * mix(0.36, 0.52, wide), 0.4);
  vec4 bottom = sheet(p - drift * 0.7, -halfSize, normalize(vec2(1.0, mix(1.0, 0.95, wide))),
    room * mix(0.28, 0.42, wide), 3.1);

  color = mix(color, top.rgb, top.a);
  color = mix(color, bottom.rgb, bottom.a);

  // Keep the form column readable whatever the silk is doing behind it
  float column = 1.0 - smoothstep(0.24, 0.62, length(p * vec2(1.0, 0.72)));
  color *= 1.0 - 0.82 * column;

  color += (hash(gl_FragCoord.xy) - 0.5) * (0.020 + 0.11 * color.r);
  gl_FragColor = vec4(color, 1.0);
}
`

const MAX_PIXEL_RATIO = 1.5
// Where the animation starts, and the frame shown when motion is reduced
const START_TIME = 20

const createProgram = (gl: WebGLRenderingContext) => {
  const program = gl.createProgram()

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER]
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }

  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("[silk-background] shader failed", gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }

  return program
}

// Decorative animated backdrop. The CSS gradient underneath is what shows
// before the first frame, and for good when WebGL isn't available.
const SilkBackground = ({ className }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power"
    })
    if (!canvas || !gl) return

    const program = createProgram(gl)
    if (!program) return

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    // One triangle large enough to cover the whole canvas
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    )
    gl.useProgram(program)
    const position = gl.getAttribLocation(program, "position")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uResolution = gl.getUniformLocation(program, "uResolution")
    const uPointer = gl.getUniformLocation(program, "uPointer")
    const uTime = gl.getUniformLocation(program, "uTime")

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const target = { x: 0, y: 0 }
    const pointer = { x: 0, y: 0 }
    let time = START_TIME
    let lastFrame = 0
    let frame = 0

    const draw = () => {
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform2f(uPointer, pointer.x, pointer.y)
      gl.uniform1f(uTime, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.style.opacity = "1"
    }

    const tick = (now: number) => {
      // Capped so the silk doesn't jump after the tab was in the background
      const delta = Math.min((now - lastFrame) / 1000, 0.05)
      lastFrame = now
      time += delta
      const ease = 1 - Math.exp(-delta * 2.5)
      pointer.x += (target.x - pointer.x) * ease
      pointer.y += (target.y - pointer.y) * ease
      draw()
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      cancelAnimationFrame(frame)
      if (reducedMotion.matches) {
        draw()
      } else {
        lastFrame = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO)
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio))
      gl.viewport(0, 0, canvas.width, canvas.height)
      // Resizing clears the canvas, so repaint right away
      draw()
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      target.x = (event.clientX / window.innerWidth) * 2 - 1
      target.y = 1 - (event.clientY / window.innerHeight) * 2
    }

    const handleContextLost = () => {
      cancelAnimationFrame(frame)
      canvas.style.opacity = "0"
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    reducedMotion.addEventListener("change", start)
    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    canvas.addEventListener("webglcontextlost", handleContextLost)
    start()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reducedMotion.removeEventListener("change", start)
      window.removeEventListener("pointermove", handlePointerMove)
      canvas.removeEventListener("webglcontextlost", handleContextLost)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none bg-[#060505] bg-[radial-gradient(60%_70%_at_100%_0%,#5c3503_0%,transparent_70%),radial-gradient(45%_55%_at_0%_100%,#4a2a03_0%,transparent_70%)]",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        className="size-full opacity-0 transition-opacity duration-1000 ease-out motion-reduce:transition-none"
      />
    </div>
  )
}

export default SilkBackground
