import {
  AdditiveBlending, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry,
  DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, LatheGeometry,
  LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NearestFilter, OrthographicCamera, PlaneGeometry,
  Quaternion, RingGeometry, Scene, ShaderMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import borders from './borders.json'
import { BASE } from '../../config/site'
import { CANVAS_SCALE, GLOBE_RADIUS, HOME, MASK, arcPoint, fibonacciSphere, toVec, unproject } from '../../lib/globeMath'

const rad = Math.PI / 180
const UP = new Vector3(0, 1, 0)
const Z = new Vector3(0, 0, 1)
const LIGHT = 'const vec3 L = normalize(vec3(-.45,.55,.7));'
const FLIGHT = 3.4 // секунд в полёте
const HOLD = 1.5 // пауза на месте
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const ease = (t) => t * t * (3 - 2 * t)

async function loadMask() {
  const image = new Image()
  image.src = `${BASE}/images/globe-mask.png`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0)
  const { data, width, height } = ctx.getImageData(0, 0, image.width, image.height)
  const at = (lat, lon) => {
    const x = Math.min(width - 1, Math.floor(((lon + 180) / 360) * width))
    const y = Math.min(height - 1, Math.floor(((90 - lat) / 180) * height))
    return data[(y * width + x) * 4]
  }
  return { canvas, at }
}

// Океан: свет, блик, сетка параллелей, заливка стран и подсветка края
function buildOcean(maskCanvas, uniforms) {
  const texture = new CanvasTexture(maskCanvas)
  texture.minFilter = NearestFilter
  texture.magFilter = NearestFilter
  texture.generateMipmaps = false
  const material = new ShaderMaterial({
    uniforms: { ...uniforms, mask: { value: texture } },
    vertexShader: `varying vec3 n; varying vec3 p;
      void main(){ n = normalize(normalMatrix * normal); p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D mask; uniform float activeId; uniform float glow; varying vec3 n; varying vec3 p; ${LIGHT}
      float grid(float v){ float d = abs(fract(v - .5) - .5) / fwidth(v); return 1. - min(d, 1.); }
      void main(){
        vec3 N = normalize(n), P = normalize(p);
        float lon = atan(P.x, P.z), lat = asin(clamp(P.y, -1., 1.));
        float day = max(dot(N, L), 0.);
        vec3 c = mix(vec3(.105,.022,.25), vec3(.29,.11,.565), smoothstep(0., .65, day));
        c = mix(c, vec3(.51,.285,.84), smoothstep(.6, 1.05, day));
        float g = abs(P.y) > .97 ? 0. : max(grid(degrees(lon) / 20.), grid(degrees(lat) / 20.));
        c += g * .055 * N.z;
        float id = floor(texture2D(mask, vec2(lon / 6.2831853 + .5, lat / 3.1415927 + .5)).r * 255. + .5);
        if (id > ${(MASK.home + 20).toFixed(1)}) {
          float on = abs(id - activeId) < 5. ? glow : 0.;
          c = mix(c, vec3(.976,.827,.259), .17 + .33 * on);
        }
        c += pow(max(dot(reflect(-L, N), vec3(0.,0.,1.)), 0.), 14.) * .1;
        c += pow(1. - N.z, 3.) * vec3(.72,.55,1.) * (.28 + .6 * day);
        gl_FragColor = vec4(c, 1.);
      }`,
  })
  return new Mesh(new SphereGeometry(1, 96, 64), material)
}

// Свечение атмосферы, ярче с освещённой стороны
function buildAtmosphere() {
  const size = 1.45
  const mesh = new Mesh(
    new PlaneGeometry(size * 2, size * 2),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 v; void main(){ v = uv * ${(size * 2).toFixed(2)} - ${size.toFixed(2)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying vec2 v; void main(){
        float d = length(v); float a = pow(clamp(1. - (d - .98) / .4, 0., 1.), 3.2);
        float side = .5 + .5 * dot(v / d, normalize(vec2(-.6,.75)));
        gl_FragColor = vec4(mix(vec3(.62,.4,.95), vec3(.87,.75,1.), side), a * (.25 + .5 * side)); }`,
    }),
  )
  mesh.position.z = -1.6
  mesh.renderOrder = -1
  return mesh
}

// Суша из плоских кружков, лежащих на поверхности: у края они сплющиваются, как настоящие
function buildLand(at, count, uniforms) {
  const cells = []
  for (const [lat, lon] of fibonacciSphere(count)) {
    const id = at(lat, lon)
    if (id) cells.push([lat, lon, id])
  }
  const geometry = new CircleGeometry(1.32 / Math.sqrt(count), 7)
  const material = new ShaderMaterial({
    transparent: true,
    uniforms,
    vertexShader: `attribute float country; attribute float delay; uniform float activeId; uniform float glow; uniform float intro;
      varying float day; varying float z; varying float gold; varying float on; ${LIGHT}
      void main(){
        vec3 center = instanceMatrix[3].xyz;
        gold = country > ${(MASK.home + 20).toFixed(1)} ? 1. : 0.;
        on = gold * (abs(country - activeId) < 5. ? glow : 0.);
        float s = smoothstep(delay, delay + .25, intro * 1.25) * (1. + .3 * on);
        vec3 pos = center * (1. + .018 * on) + mat3(instanceMatrix) * position * s;
        vec3 N = normalize(normalMatrix * center);
        day = max(dot(N, L), 0.); z = N.z;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.);
      }`,
    fragmentShader: `varying float day; varying float z; varying float gold; varying float on;
      void main(){
        if (z < .02) discard;
        vec3 c = mix(mix(vec3(.5,.36,.78), vec3(.93,.88,1.), day), vec3(.976,.827,.259) * (.72 + .28 * day), gold);
        c = mix(c, vec3(1.,.95,.72), on * .55);
        gl_FragColor = vec4(c, (.35 + .6 * day + .3 * gold) * smoothstep(.02, .3, z));
      }`,
  })
  const mesh = new InstancedMesh(geometry, material, cells.length)
  const country = new Float32Array(cells.length)
  const delay = new Float32Array(cells.length)
  const home = new Vector3(...toVec(HOME.lat, HOME.lon))
  const matrix = new Matrix4()
  const q = new Quaternion()
  const one = new Vector3(1, 1, 1)
  cells.forEach(([lat, lon, id], i) => {
    const v = new Vector3(...toVec(lat, lon))
    country[i] = id
    // Суша проявляется волной от Бишкека
    delay[i] = v.angleTo(home) / Math.PI
    matrix.compose(v.clone().multiplyScalar(1.004), q.setFromUnitVectors(Z, v), one)
    mesh.setMatrixAt(i, matrix)
  })
  geometry.setAttribute('country', new InstancedBufferAttribute(country, 1))
  geometry.setAttribute('delay', new InstancedBufferAttribute(delay, 1))
  mesh.frustumCulled = false
  return mesh
}

function buildBorders() {
  const group = new Group()
  for (const [slug, rings] of Object.entries(borders)) {
    const xyz = []
    for (const ring of rings) {
      for (let i = 0; i + 3 < ring.length; i += 2) {
        xyz.push(...toVec(ring[i], ring[i + 1]).map((v) => v * 1.005), ...toVec(ring[i + 2], ring[i + 3]).map((v) => v * 1.005))
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
    group.add(new LineSegments(geometry, new LineBasicMaterial({ color: slug === 'home' ? '#FFFFFF' : '#F9D342', transparent: true, opacity: 0.85 })))
  }
  return group
}

// Маршрут: тонкая линия, по которой за ракетой тянется яркий след
function buildRoute(country) {
  const curve = new CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => new Vector3(...arcPoint(HOME, country, i / 48))))
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { head: { value: 0 }, power: { value: 0 }, intro: { value: 0 } },
    vertexShader: 'varying float t; void main(){ t = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float head; uniform float power; uniform float intro; varying float t;
      void main(){
        if (t > intro) discard;
        float trail = t < head ? exp((t - head) * 5.) : 0.;
        gl_FragColor = vec4(mix(vec3(.9,.8,1.), vec3(1.,.86,.36), power), .3 + power * (.12 + .6 * trail));
      }`,
  })
  return { curve, material, mesh: new Mesh(new TubeGeometry(curve, 72, 0.0062, 6), material) }
}

function buildRocket() {
  const rocket = new Group()
  const mat = (color, emissive = 0) => new MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.05, emissive: new Color(color), emissiveIntensity: emissive })
  const profile = [[0, 1], [0.07, 0.92], [0.17, 0.74], [0.26, 0.48], [0.3, 0.18], [0.29, -0.14], [0.21, -0.48], [0, -0.5]]
  const lathe = (points, material) => new Mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 28), material)
  const nose = lathe([[0, 1.008], [0.076, 0.92], [0.176, 0.74], [0.225, 0.6]], mat('#8E55DA', 0.25))
  const band = new Mesh(new CylinderGeometry(0.298, 0.29, 0.09, 28), mat('#5B259F', 0.3))
  band.position.y = -0.14
  const nozzle = new Mesh(new CylinderGeometry(0.13, 0.19, 0.14, 20), mat('#2A0D54', 0.2))
  nozzle.position.y = -0.55
  rocket.add(lathe(profile, mat('#ffffff', 0.18)), nose, band, nozzle)
  for (const side of [1, -1]) {
    const frame = new Mesh(new TorusGeometry(0.105, 0.03, 10, 24), mat('#F9D342', 0.3))
    frame.position.set(0, 0.3, 0.285 * side)
    const glass = new Mesh(new CircleGeometry(0.1, 24), mat('#5B259F', 0.4))
    glass.position.set(0, 0.3, 0.292 * side)
    if (side < 0) glass.rotation.y = Math.PI
    rocket.add(frame, glass)
  }
  for (let i = 0; i < 4; i++) {
    const holder = new Group()
    const fin = new Mesh(new ConeGeometry(0.19, 0.6, 4), mat('#F9D342', 0.28))
    fin.position.set(0.29, -0.4, 0)
    fin.scale.z = 0.28
    holder.rotation.y = (i * Math.PI) / 2 + Math.PI / 4
    holder.add(fin)
    rocket.add(holder)
  }
  const flame = new Group()
  for (const [r, h, color, opacity] of [[0.17, 0.85, '#F9A03F', 0.55], [0.1, 0.55, '#FFF3B8', 0.95]]) {
    const cone = new Mesh(new ConeGeometry(r, h, 18), new MeshBasicMaterial({ color, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false }))
    cone.rotation.x = Math.PI
    cone.position.y = -h / 2
    flame.add(cone)
  }
  flame.position.y = -0.6
  rocket.add(flame)
  return { rocket, flame }
}

function buildPulse(color) {
  const mesh = new Mesh(
    new RingGeometry(0.82, 1, 40),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { a: { value: 0 }, color: { value: new Color(color) } },
      vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform float a; uniform vec3 color; void main(){ gl_FragColor = vec4(color, a); }',
    }),
  )
  return {
    mesh,
    place({ lat, lon }) {
      const v = new Vector3(...toVec(lat, lon))
      mesh.quaternion.setFromUnitVectors(Z, v)
      mesh.position.copy(v.multiplyScalar(1.008))
    },
    set(phase, strength = 1) {
      mesh.scale.setScalar(0.02 + phase * 0.13)
      mesh.material.uniforms.a.value = (1 - phase) * 0.85 * strength
    },
  }
}

/**
 * canvas рисует, surface (круг поверх планеты) принимает мышь и касания.
 * Возвращает { hold(slug | null), dispose() }: hold отправляет ракету в страну и держит её там.
 */
export async function createGlobeScene(canvas, surface, { countries, center, isCancelled, onFrame, onReady, onTarget, onPick, onSlow }) {
  const mask = await loadMask()
  if (isCancelled()) return null

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  const half = (0.5 * CANVAS_SCALE) / GLOBE_RADIUS
  const camera = new OrthographicCamera(-half, half, half, -half, 0.1, 10)
  camera.position.z = 5
  const scene = new Scene()
  const key = new DirectionalLight('#ffffff', 2.4)
  key.position.set(-2, 3, 4)
  scene.add(new HemisphereLight('#ffffff', '#7a3fc4', 1.7), key)

  const small = canvas.clientWidth < 480
  const uniforms = { activeId: { value: 0 }, glow: { value: 0 }, intro: { value: 0 } }
  const planet = new Group()
  const outline = buildBorders()
  const routes = Object.fromEntries(countries.map((c) => [c.slug, buildRoute(c)]))
  const { rocket, flame } = buildRocket()
  const arrival = buildPulse('#F9D342')
  const homePulse = buildPulse('#FFFFFF')
  homePulse.place(HOME)
  planet.add(buildOcean(mask.canvas, uniforms), buildLand(mask.at, small ? 15000 : 26000, uniforms), outline, rocket, arrival.mesh, homePulse.mesh)
  for (const r of Object.values(routes)) planet.add(r.mesh)
  scene.add(buildAtmosphere(), planet)

  let maxRatio = 2
  const resize = () => {
    const size = canvas.clientWidth
    if (!size) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, maxRatio))
    renderer.setSize(size, size, false)
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  resize()

  // --- Маршрут ракеты
  let index = 0
  let target = countries[0]
  let clock = -0.9 // небольшая пауза, пока проявляется суша
  let held = null
  const flyTo = (country, delay = 0) => {
    target = country
    clock = -delay
    uniforms.activeId.value = MASK[country.slug]
    uniforms.glow.value = 0
    arrival.place(country)
    onTarget(country.slug)
  }
  flyTo(target, 0.9)
  const hold = (slug) => {
    const next = countries.find((c) => c.slug === slug) ?? null
    if (next && next !== target) flyTo(next)
    held = next
    if (next) index = countries.indexOf(next)
  }

  // --- Вращение, инерция и выбор страны
  const view = { ...center }
  const drag = { active: false, moved: 0, x: 0, y: 0, lon: 0, lat: 0, vLon: 0, vLat: 0 }
  const pick = (e) => {
    const box = canvas.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width - 0.5) * 2 * half
    const y = (0.5 - (e.clientY - box.top) / box.height) * 2 * half
    const point = unproject(x, y, view)
    if (!point) return null
    const id = mask.at(point.lat, point.lon)
    const hit = countries.find((c) => Math.abs(MASK[c.slug] - id) < 5)
    if (hit) return hit.slug
    // Небольшие страны ловим и рядом с меткой
    const v = new Vector3(...toVec(point.lat, point.lon))
    return countries.find((c) => v.angleTo(new Vector3(...toVec(c.lat, c.lon))) < 5 * rad)?.slug ?? null
  }
  let hovered = null
  const hover = (slug) => {
    if (slug === hovered) return
    hovered = slug
    surface.style.cursor = slug ? 'pointer' : ''
    hold(slug)
  }
  const listeners = {
    pointerdown(e) {
      Object.assign(drag, { active: true, moved: 0, x: e.clientX, y: e.clientY, vLon: 0, vLat: 0 })
      surface.setPointerCapture(e.pointerId)
    },
    pointermove(e) {
      if (!drag.active) {
        if (e.pointerType === 'mouse') hover(pick(e))
        return
      }
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      const k = 57.3 / (canvas.clientWidth / (2 * half)) // планета движется вслед за пальцем
      drag.moved += Math.abs(dx) + Math.abs(dy)
      drag.lon -= dx * k
      drag.lat = Math.max(-75, Math.min(35, drag.lat + dy * k))
      drag.vLon = drag.vLon * 0.5 - dx * k * 30
      drag.x = e.clientX
      drag.y = e.clientY
    },
    pointerup(e) {
      drag.active = false
      if (drag.moved < 6) {
        const slug = pick(e)
        if (slug) onPick(slug)
      }
    },
    pointercancel() {
      drag.active = false
    },
    pointerleave() {
      hover(null)
    },
  }
  for (const [name, fn] of Object.entries(listeners)) surface.addEventListener(name, fn)

  // --- Кадр
  const lean = { lon: 0, lat: 0 }
  const tangent = new Vector3()
  let raf = 0
  let last = 0
  let time = 0
  let ready = false
  let frames = 0
  let slowSum = 0

  const watchSpeed = (ms) => {
    // Медленно: сначала снижаем чёткость, затем возвращаем картинку
    slowSum += ms
    if (++frames < 60) return
    const average = slowSum / frames
    frames = 0
    slowSum = 0
    if (average < 45) return
    if (maxRatio > 1) {
      maxRatio = 1
      resize()
    } else onSlow()
  }

  const frame = (now) => {
    raf = requestAnimationFrame(frame)
    const real = now - last
    const dt = Math.min(real / 1000, 0.05)
    last = now
    time += dt
    clock += dt

    const intro = clamp01(time / 1.6)
    uniforms.intro.value = intro
    for (const line of outline.children) line.material.opacity = 0.85 * ease(clamp01(time - 0.8))

    // Полёт
    if (clock > FLIGHT + HOLD && !held) {
      index = (index + 1) % countries.length
      flyTo(countries[index])
    }
    const t = ease(clamp01(clock / FLIGHT))
    const arrived = clamp01((clock - FLIGHT * 0.86) / 0.5)
    uniforms.glow.value = Math.max(uniforms.glow.value, arrived)
    for (const [slug, route] of Object.entries(routes)) {
      const u = route.material.uniforms
      u.intro.value = ease(clamp01(time / 2.2))
      u.power.value += ((slug === target.slug ? 1 : 0) - u.power.value) * (1 - Math.exp(-dt * 6))
      if (slug === target.slug) u.head.value = t
    }
    const { curve } = routes[target.slug]
    curve.getPointAt(t, rocket.position)
    curve.getTangentAt(Math.min(t, 0.999), tangent)
    rocket.quaternion.setFromUnitVectors(UP, tangent)
    rocket.position.multiplyScalar(1.02)
    const grow = clamp01(clock / 0.45) * (1 - clamp01((clock - FLIGHT) / 0.35))
    rocket.visible = grow > 0.01
    rocket.scale.setScalar((small ? 0.2 : 0.155) * ease(grow))
    flame.scale.y = 0.9 + Math.sin(time * 38) * 0.14 + Math.sin(time * 23) * 0.1
    const since = clock - FLIGHT * 0.95
    arrival.set(since > 0 ? (since % 1.3) / 1.3 : 0, since > 0 ? 1 : 0)
    homePulse.set((time % 2.4) / 2.4, 0.7 * intro)

    // Планета слегка поворачивается к цели; после перетаскивания плавно возвращается
    const follow = 1 - Math.exp(-dt * 1.1)
    const dLon = ((target.lon - center.lon + 540) % 360) - 180
    if (!held) {
      lean.lon += (dLon * 0.1 - lean.lon) * follow
      lean.lat += ((target.lat - center.lat) * 0.15 - lean.lat) * follow
    }
    if (!drag.active) {
      drag.lon += drag.vLon * dt
      drag.vLon *= Math.exp(-dt * 3)
      const back = Math.exp(-dt * (Math.abs(drag.vLon) > 8 ? 0 : 1.1))
      drag.lon *= back
      drag.lat *= back
    }
    const spin = (1 - ease(clamp01(time / 1.8))) * -28
    view.lon = center.lon + lean.lon + drag.lon + spin
    view.lat = center.lat + lean.lat + drag.lat
    planet.rotation.set(view.lat * rad, -view.lon * rad, 0)

    renderer.render(scene, camera)
    onFrame(view)
    if (!ready) {
      ready = true
      onReady()
    } else if (time > 3 && real < 1000) watchSpeed(real)
  }
  const play = () => {
    cancelAnimationFrame(raf)
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : cancelAnimationFrame(raf)))
  visibility.observe(canvas)

  return {
    hold,
    dispose() {
      cancelAnimationFrame(raf)
      visibility.disconnect()
      resizeObserver.disconnect()
      surface.style.cursor = ''
      for (const [name, fn] of Object.entries(listeners)) surface.removeEventListener(name, fn)
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.uniforms?.mask?.value.dispose()
        o.material?.dispose()
      })
      renderer.dispose()
    },
  }
}
