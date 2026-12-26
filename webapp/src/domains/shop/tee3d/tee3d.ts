import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CurvePath,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  LineCurve3,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  sRGBEncoding,
  Texture,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { LETTER_OUTLINE, MESH_PARTS } from './teeMesh'

/*
 * The 3D tee of the shop. Loaded on demand (three.js is heavy): the page works without it.
 * The print is not baked in: textures are masks (red = ink, green = seams) coloured by the shader,
 * so one mesh and one set of textures serve every colourway.
 *
 * Heavy steps (textures, shaders) run before the scene is shown, behind a picture of the same view:
 * once the tee starts to float, nothing is left to prepare.
 */

export type TeeColors = { tee: string; ink: string }

export type TeeStage = {
  setColors: (colors: TeeColors) => void
  flip: () => void
  dispose: () => void
}

export type Tee3d = {
  createStage: (
    canvas: HTMLCanvasElement,
    colors: TeeColors,
    onFacingChange: (showsFront: boolean) => void,
  ) => Promise<TeeStage>
  /** Draws a still tee in a plain 2D canvas, sized by its width and height attributes */
  drawStill: (canvas: HTMLCanvasElement, colors: TeeColors, angle: number) => void
  dispose: () => void
}

const STAGE_BACK = Math.PI - 0.42
const STAGE_FRONT = 0.35
const TURN = 2 * Math.PI
const FLOAT_IN_SECONDS = 3

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pixelRatio = () => Math.min(window.devicePixelRatio, 2)
const linear = (hex: string) => new Color(hex).convertSRGBToLinear()

/** Decodes the picture away from the main thread, so nothing freezes, where the browser can */
const loadMask = async (src: string): Promise<Texture> => {
  const response = await fetch(src)
  if (!response.ok) {
    throw new Error(`Cannot load ${src} (${response.status})`)
  }
  const blob = await response.blob()
  const image =
    'createImageBitmap' in window ? await createImageBitmap(blob) : await decodeImage(blob)
  // The type only knows <img>, but three.js uploads bitmaps as well
  const texture = new Texture(image as HTMLImageElement)
  texture.flipY = false // the files are already upside down, as WebGL wants them
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

const decodeImage = async (blob: Blob) => {
  const image = new Image()
  image.src = URL.createObjectURL(blob)
  await image.decode()
  URL.revokeObjectURL(image.src)
  return image
}

/** Lets the browser draw between two heavy steps */
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

const loadMesh = async () => {
  const response = await fetch('/shop/tee.bin')
  if (!response.ok) {
    throw new Error(`Cannot load the tee mesh (${response.status})`)
  }
  return response.arrayBuffer()
}

const context2d = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext('2d')
  if (context === null) {
    throw new Error('2D canvas is not available')
  }
  return context
}

const readGeometry = (buffer: ArrayBuffer, part: (typeof MESH_PARTS)['front']) => {
  const { vertices, triangles } = part
  const normalsAt = part.offset + vertices * 6
  const uvsAt = normalsAt + vertices * 6
  const indicesAt = uvsAt + vertices * 4
  const positions = Float32Array.from(
    new Int16Array(buffer, part.offset, vertices * 3),
    (v) => v / 30000,
  )
  const normals = Float32Array.from(
    new Int16Array(buffer, normalsAt, vertices * 3),
    (v) => v / 32000,
  )
  const uvs = Float32Array.from(new Uint16Array(buffer, uvsAt, vertices * 2), (v) => v / 65535)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2))
  geometry.setIndex(new BufferAttribute(new Uint16Array(buffer, indicesAt, triangles * 3), 1))
  return geometry
}

/** Small seam pattern, repeated along a part */
const drawPattern = (
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = context2d(canvas)
  context.fillStyle = '#000'
  context.fillRect(0, 0, width, height)
  paint(context)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.anisotropy = 8
  return texture
}

/** Ribs of the collar: its UVs go around the neck */
const drawRib = () => {
  const texture = drawPattern(16, 4, (context) => {
    const gradient = context.createLinearGradient(0, 0, 16, 0)
    gradient.addColorStop(0, '#0b0')
    gradient.addColorStop(0.5, '#000')
    gradient.addColorStop(1, '#0b0')
    context.fillStyle = gradient
    context.fillRect(0, 0, 16, 4)
  })
  texture.repeat.set(300, 1)
  return texture
}

/** Double stitch above the hem of the sleeves: their UVs go from the hem to the shoulder */
const drawSleeveStitch = () => {
  const texture = drawPattern(1024, 16, (context) => {
    context.fillStyle = '#0a0'
    context.fillRect(40, 0, 5, 10)
    context.fillRect(60, 0, 5, 10)
  })
  texture.repeat.set(1, 80)
  return texture
}

type TeePart = { geometry: BufferGeometry; texture: Texture }

const createTee = (parts: TeePart[]) => {
  const uniforms = { uTee: { value: new Color() }, uInk: { value: new Color() } }
  const group = new Group()
  const materials = parts.map(({ geometry, texture }) => {
    const material = new MeshStandardMaterial({
      map: texture,
      roughness: 0.92,
      metalness: 0,
      side: DoubleSide,
    })
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uTee;uniform vec3 uInk;')
        .replace(
          '#include <map_fragment>',
          `vec4 mask = texture2D(map, vUv);
          diffuseColor.rgb = gl_FrontFacing
            ? mix(uTee * (1. - .5 * mask.g), uInk, mask.r)
            : uTee * .55;`,
        )
        .replace(
          '#include <dithering_fragment>',
          `float rim = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.);
          gl_FragColor.rgb += (gl_FrontFacing ? 1. : 0.) * rim * .16 * (uTee + .12);
          #include <dithering_fragment>`,
        )
    }
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
    return material
  })
  return { group, uniforms, dispose: () => materials.forEach((material) => material.dispose()) }
}

const addLights = (scene: Scene) => {
  scene.add(new HemisphereLight(0xffffff, 0x8a8a94, 0.52))
  const key = new DirectionalLight(0xffffff, 0.8)
  key.position.set(-1.1, 1.5, 1.7)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 5
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.006
  Object.assign(key.shadow.camera, {
    left: -0.6,
    right: 0.6,
    top: 0.6,
    bottom: -0.6,
    near: 0.5,
    far: 5,
  })
  scene.add(key)
  const fill = new DirectionalLight(0xffffff, 0.4)
  fill.position.set(1.8, 0.5, -0.4)
  scene.add(fill)
}

const createRenderer = (canvas: HTMLCanvasElement, preserveDrawingBuffer = false) => {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer,
  })
  renderer.outputEncoding = sRGBEncoding
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  return renderer
}

/** The « P » of the print, repeated behind the tee */
const createEcho = () => {
  const corners = LETTER_OUTLINE.map(([x, y]) => new Vector3((x - 400) / 800, (400 - y) / 800, 0))
  const path = new CurvePath<Vector3>()
  corners.forEach((corner, index) => {
    // The first corner follows the last one: the outline is closed
    const next = corners[(index + 1) % corners.length] ?? corner
    path.add(new LineCurve3(corner, next))
  })
  // TubeGeometry only needs the Curve methods that CurvePath inherits
  const geometry = new TubeGeometry(path as unknown as LineCurve3, 420, 0.0028, 5, true)
  const material = new MeshBasicMaterial({ transparent: true })
  const group = new Group()
  for (let i = 0; i < 11; i++) {
    const letter = new Mesh(geometry, material)
    letter.position.set(-0.6 + i * 0.122, 0.1 - i * 0.008, -0.42 - i * 0.015)
    letter.scale.setScalar(0.92 - i * 0.035)
    letter.rotation.z = 0.24 - i * 0.012
    group.add(letter)
  }
  return {
    group,
    material,
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}

const createStage = async (
  parts: TeePart[],
  canvas: HTMLCanvasElement,
  colors: TeeColors,
  onFacingChange: (showsFront: boolean) => void,
): Promise<TeeStage> => {
  const renderer = createRenderer(canvas)
  await nextFrame()
  const scene = new Scene()
  const camera = new PerspectiveCamera(24, 1, 0.1, 20)
  const tee = createTee(parts)
  const echo = createEcho()
  addLights(scene)
  scene.add(tee.group, echo.group)

  const target = { tee: linear(colors.tee), ink: linear(colors.ink) }
  tee.uniforms.uTee.value.copy(target.tee)
  tee.uniforms.uInk.value.copy(target.ink)

  let rotation = STAGE_BACK
  let velocity = 0
  let goal: number | null = null
  let tilt = 0
  let tiltGoal = 0
  let drag: { x: number; y: number } | null = null
  let visible = true
  let showsFront = false
  let lastTime = 0
  let animation = 0
  let life = 0

  const nearest = (angle: number) => angle + Math.round((rotation - angle) / TURN) * TURN
  const turnTo = (angle: number) => {
    if (prefersReducedMotion()) {
      rotation = angle
      goal = null
    } else {
      goal = angle
    }
  }

  const resize = () => {
    const { clientWidth, clientHeight } = canvas
    if (clientWidth === 0 || clientHeight === 0) {
      return
    }
    const portrait = clientWidth < clientHeight
    renderer.setPixelRatio(pixelRatio())
    renderer.setSize(clientWidth, clientHeight, false)
    camera.aspect = clientWidth / clientHeight
    camera.position.set(0, 0, portrait ? 2.25 : 2.12)
    camera.lookAt(0, portrait ? 0.02 : 0.005, 0)
    camera.updateProjectionMatrix()
  }

  const draw = (elapsed: number) => {
    if (goal !== null) {
      rotation += (goal - rotation) * Math.min(1, elapsed * 5)
      if (Math.abs(goal - rotation) < 0.004) {
        goal = null
      }
    } else if (drag === null) {
      rotation += velocity
      velocity *= Math.pow(0.02, elapsed)
    }

    const still = prefersReducedMotion()
    const blend = still ? 1 : Math.min(1, elapsed * 6)
    tee.uniforms.uTee.value.lerp(target.tee, blend)
    tee.uniforms.uInk.value.lerp(target.ink, blend)
    echo.material.color.copy(tee.uniforms.uTee.value)

    // Slow drift, as if the tee was hanging
    if (!still) {
      life += elapsed
    }
    // The drift grows from zero: the tee leaves its picture without a jolt
    const progress = Math.min(1, life / FLOAT_IN_SECONDS)
    const drift = progress * progress * (3 - 2 * progress)
    tilt += (tiltGoal - tilt) * Math.min(1, elapsed * 5)
    tee.group.rotation.set(
      tilt,
      rotation + Math.sin(life * 0.55) * 0.16 * drift,
      Math.sin(life * 0.8) * 0.012 * drift,
    )
    tee.group.position.y = Math.sin(life * 0.9) * 0.006 * drift
    echo.group.rotation.y = Math.sin(rotation) * 0.22
    echo.group.children.forEach((letter, i) => {
      letter.position.z = -0.42 - i * 0.015 + Math.sin(life * 0.9 - i * 0.45) * 0.035 * drift
    })

    if (Math.cos(rotation) > 0 !== showsFront) {
      showsFront = !showsFront
      onFacingChange(showsFront)
    }
    renderer.render(scene, camera)
  }

  const frame = (time: number) => {
    animation = requestAnimationFrame(frame)
    const elapsed = Math.min((time - lastTime) / 1000, 0.05)
    lastTime = time
    if (visible) {
      draw(elapsed)
    }
  }

  const onPointerDown = (event: PointerEvent) => {
    drag = { x: event.clientX, y: event.clientY }
    velocity = 0
    goal = null
    canvas.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent) => {
    if (drag === null) {
      return
    }
    velocity = (event.clientX - drag.x) * 0.008
    rotation += velocity
    tiltGoal = Math.max(-0.35, Math.min(0.35, tiltGoal + (event.clientY - drag.y) * 0.003))
    drag = { x: event.clientX, y: event.clientY }
  }
  const onPointerEnd = () => {
    drag = null
    tiltGoal = 0
  }
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerEnd)
  canvas.addEventListener('pointercancel', onPointerEnd)

  const visibility = new IntersectionObserver((entries) => {
    visible = entries.some(({ isIntersecting }) => isIntersecting)
  })
  visibility.observe(canvas)
  const size = new ResizeObserver(resize)
  size.observe(canvas)
  resize()
  // First image: compiles the shaders and uploads the textures, which takes a while
  draw(0)
  await nextFrame()
  lastTime = performance.now()
  animation = requestAnimationFrame(frame)

  return {
    setColors: (next) => {
      target.tee = linear(next.tee)
      target.ink = linear(next.ink)
      if (!prefersReducedMotion()) {
        goal = nearest(STAGE_BACK) + TURN
      }
    },
    flip: () => {
      const angle = nearest(showsFront ? STAGE_BACK : STAGE_FRONT)
      turnTo(Math.abs(angle - rotation) < 0.6 ? angle + TURN : angle)
    },
    dispose: () => {
      cancelAnimationFrame(animation)
      visibility.disconnect()
      size.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerEnd)
      canvas.removeEventListener('pointercancel', onPointerEnd)
      tee.dispose()
      echo.dispose()
      renderer.dispose()
    },
  }
}

/** Renders stills in plain canvases, with a single WebGL context: browsers limit their number */
const createStillRenderer = (parts: TeePart[]) => {
  const renderer = createRenderer(document.createElement('canvas'), true)
  const scene = new Scene()
  const camera = new PerspectiveCamera(20, 1, 0.1, 20)
  const tee = createTee(parts)
  addLights(scene)
  scene.add(tee.group)

  return {
    draw: (canvas: HTMLCanvasElement, colors: TeeColors, angle: number) => {
      const { width, height } = canvas
      if (width === 0 || height === 0) {
        return
      }
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.position.z = Math.max(2.3, 0.94 / (camera.aspect * 0.3526))
      camera.updateProjectionMatrix()
      tee.uniforms.uTee.value.copy(linear(colors.tee))
      tee.uniforms.uInk.value.copy(linear(colors.ink))
      tee.group.rotation.y = angle
      renderer.render(scene, camera)
      const context = context2d(canvas)
      context.clearRect(0, 0, width, height)
      context.drawImage(renderer.domElement, 0, 0)
    },
    dispose: () => {
      tee.dispose()
      renderer.dispose()
    },
  }
}

export const loadTee3d = async (): Promise<Tee3d> => {
  const [buffer, front, back] = await Promise.all([
    loadMesh(),
    loadMask('/shop/tee-mask-front.webp'),
    loadMask('/shop/tee-mask-back.webp'),
  ])
  const parts: TeePart[] = [
    { geometry: readGeometry(buffer, MESH_PARTS.front), texture: front },
    { geometry: readGeometry(buffer, MESH_PARTS.back), texture: back },
    { geometry: readGeometry(buffer, MESH_PARTS.sleeves), texture: drawSleeveStitch() },
    { geometry: readGeometry(buffer, MESH_PARTS.trim), texture: drawPattern(4, 4, () => {}) },
    { geometry: readGeometry(buffer, MESH_PARTS.collar), texture: drawRib() },
  ]
  // Created the first time a still is needed, not while the page starts
  let stills: ReturnType<typeof createStillRenderer> | null = null

  return {
    createStage: (canvas, colors, onFacingChange) =>
      createStage(parts, canvas, colors, onFacingChange),
    drawStill: (canvas, colors, angle) => {
      stills ??= createStillRenderer(parts)
      stills.draw(canvas, colors, angle)
    },
    dispose: () => {
      stills?.dispose()
      parts.forEach(({ geometry, texture }) => {
        geometry.dispose()
        texture.dispose()
      })
    },
  }
}
