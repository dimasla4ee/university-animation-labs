import "./style.css"
import * as THREE from "three"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

gsap.registerPlugin(ScrollTrigger)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Компактное меню для узких экранов
const menuButton = document.querySelector(".menu-toggle")
const navLinks = document.querySelector(".nav-links")
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true"
  menuButton.setAttribute("aria-expanded", String(open))
  menuButton.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню")
  navLinks.classList.toggle("is-open", open)
})
navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  navLinks.classList.remove("is-open")
  menuButton.setAttribute("aria-expanded", "false")
  menuButton.setAttribute("aria-label", "Открыть меню")
}))

// Hero: деликатное появление текста
if (!reduceMotion) {
  gsap.from(".hero-copy > *", { y: 22, opacity: 0, duration: 0.75, stagger: 0.12, ease: "power3.out" })
}

// Карточки появляются по мере прокрутки. CSS оставляет их видимыми при reduced motion.
if (!reduceMotion) {
  gsap.utils.toArray(".card-reveal").forEach((card, index) => {
    ScrollTrigger.create({
      trigger: card,
      start: "top 88%",
      once: true,
      onEnter: () => {
        card.classList.add("is-visible")
        gsap.fromTo(card, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, delay: index * 0.06, ease: "power2.out" })
      },
    })
  })
}

// Нажатие и клавиатурная активация пружинящей карточки
const springCard = document.querySelector(".card-spring")
const springEffect = () => {
  if (reduceMotion) return
  gsap.fromTo(springCard, { scale: 1 }, {
    scale: 1.055,
    duration: 0.28,
    ease: "back.out(2.4)",
    yoyo: true,
    repeat: 1,
    overwrite: true,
    transformOrigin: "center",
  })
}
springCard.addEventListener("click", springEffect)
springCard.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault()
    springEffect()
  }
})
// Подсветка на карточке остаётся мягким свечением при наведении,
// без перемещения за курсором.
// Небольшой tilt-эффект следует за указателем, но не включается на touch.
const tiltCard = document.querySelector(".card-tilt")
if (window.matchMedia("(hover: hover)").matches && !reduceMotion) {
  tiltCard.addEventListener("pointermove", (event) => {
    const rect = tiltCard.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    tiltCard.style.transform = `perspective(700px) rotateX(${(0.5 - y) * 16}deg) rotateY(${(x - 0.5) * 16}deg)`
  })
  tiltCard.addEventListener("pointerleave", () => { tiltCard.style.transform = "" })
}

// SVG-индикаторы: длина пути нормализована через pathLength=100.
const datasets = {
  first: [85, 64, 92],
  second: [72, 91, 58],
  third: [96, 48, 78],
}
const indicators = [...document.querySelectorAll(".indicator")]
function updateChart(values) {
  indicators.forEach((indicator, index) => {
    const value = values[index]
    indicator.querySelector(".indicator-value").textContent = `${value}%`
    const ring = indicator.querySelector(".progress")
    gsap.to(ring, { strokeDashoffset: 100 - value, duration: reduceMotion ? 0 : 0.9, ease: "power2.out", overwrite: true })
  })
}
document.querySelectorAll(".chart-buttons button").forEach((button) => {
  button.addEventListener("click", () => {
    updateChart(datasets[button.dataset.set])
    document.querySelectorAll(".chart-buttons button").forEach((item) => {
      const active = item === button
      item.classList.toggle("active", active)
      item.setAttribute("aria-pressed", String(active))
    })
  })
  button.setAttribute("aria-pressed", String(button.classList.contains("active")))
})
updateChart(datasets.first)

// Three.js сцена. Если WebGL недоступен, интерфейс и остальные эффекты продолжают работать.
const sceneContainer = document.querySelector("#scene")
const speedInput = document.querySelector("#speed")
const speedValue = document.querySelector("#speed-value")
const pauseButton = document.querySelector("#pause")
const scene = new THREE.Scene()
scene.background = new THREE.Color("#f0f1e9")
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
camera.position.set(0, 1.1, 7.5)
let renderer
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
} catch (error) {
  console.error("Не удалось создать WebGL-рендерер:", error)
  sceneContainer.innerHTML = '<p class="webgl-fallback">3D-сцена не поддерживается этим браузером. Остальные демонстрации работают.</p>'
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  sceneContainer.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.06
  controls.minDistance = 4
  controls.maxDistance = 11
  controls.enablePan = false
  controls.target.set(0, 0.55, 0)
  controls.update()

  const house = new THREE.Group()
  scene.add(house)

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4fb6a,
    roughness: 0.55,
    metalness: 0.04,
  })
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0xa99cff,
    roughness: 0.42,
    metalness: 0.08,
  })
  const windowMaterial = new THREE.MeshStandardMaterial({
    color: 0x79d8cf,
    emissive: 0x174d46,
    roughness: 0.24,
    metalness: 0.12,
  })

  // Квадратный корпус и четырёхгранная пирамида, немного заходящая на стены.
  const body = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), wallMaterial)
  house.add(body)
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(1.52, 1.3, 4, 1, false, Math.PI / 4),
    roofMaterial,
  )
  roof.position.y = 1.62
  house.add(roof)

  // На каждой вертикальной грани размещены два круглых окна.
  const windowGeometry = new THREE.CircleGeometry(0.22, 32)
  const windowSpecs = [
    { x: -0.56, z: 1.012, rotationY: 0 },
    { x: 0.56, z: 1.012, rotationY: 0 },
    { x: -0.56, z: -1.012, rotationY: Math.PI },
    { x: 0.56, z: -1.012, rotationY: Math.PI },
    { x: 1.012, z: -0.56, rotationY: Math.PI / 2 },
    { x: 1.012, z: 0.56, rotationY: Math.PI / 2 },
    { x: -1.012, z: -0.56, rotationY: -Math.PI / 2 },
    { x: -1.012, z: 0.56, rotationY: -Math.PI / 2 },
  ]
  windowSpecs.forEach(({ x, z, rotationY }) => {
    const windowMesh = new THREE.Mesh(windowGeometry, windowMaterial)
    windowMesh.position.set(x, 0.22, z)
    windowMesh.rotation.y = rotationY
    house.add(windowMesh)
  })

  const ambient = new THREE.AmbientLight(0xffffff, 1.3)
  const keyLight = new THREE.PointLight(0xd4fb6a, 18, 14)
  keyLight.position.set(-2, 3, 4)
  const fillLight = new THREE.PointLight(0xa99cff, 22, 14)
  fillLight.position.set(3, -1, 2)
  scene.add(ambient, keyLight, fillLight)

  let paused = false
  let speed = Number(speedInput.value)
  speedValue.value = `${speed.toFixed(1).replace(".", ",")}×`
  speedValue.textContent = speedValue.value
  speedInput.addEventListener("input", () => {
    speed = Number(speedInput.value)
    speedValue.value = `${speed.toFixed(1).replace(".", ",")}×`
    speedValue.textContent = speedValue.value
  })
  pauseButton.addEventListener("click", () => {
    paused = !paused
    pauseButton.textContent = paused ? "Продолжить" : "Пауза"
    pauseButton.setAttribute("aria-pressed", String(paused))
  })

  const clock = new THREE.Clock()
  function resizeScene() {
    const width = sceneContainer.clientWidth
    const height = sceneContainer.clientHeight
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
  }
  const resizeObserver = new ResizeObserver(resizeScene)
  resizeObserver.observe(sceneContainer)
  resizeScene()
  renderer.setAnimationLoop(() => {
    const delta = Math.min(clock.getDelta(), 0.05)
    if (!paused && !reduceMotion) {
      house.rotation.y += delta * speed * 0.22
    }
    controls.update()
    renderer.render(scene, camera)
  })
}
