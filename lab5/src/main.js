import "./style.css"
import * as THREE from "three"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

gsap.registerPlugin(ScrollTrigger)

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

if (!reducedMotion) {
	gsap.from("#hero h1", {
		opacity: 0,
		y: 50,
		duration: 1,
		ease: "power3.out",
	})

	gsap.from("#hero p", {
		opacity: 0,
		y: 30,
		duration: 0.8,
		delay: 0.3,
		ease: "power3.out",
	})

	gsap.from("#hero .hero-button", {
		opacity: 0,
		y: 20,
		duration: 0.8,
		delay: 0.6,
		ease: "power3.out",
	})
}

if (!reducedMotion) {
	gsap.fromTo(
		".animation-card",
		{
			autoAlpha: 0,
			y: 60,
		},
		{
			autoAlpha: 1,
			y: 0,
			duration: 1,
			stagger: 0.3,
			ease: "power2.out",
			scrollTrigger: {
				trigger: "#gsap",
				start: "top 80%",
			},
		}
	)
}

document.querySelectorAll(".animation-card").forEach((card) => {
	card.addEventListener("click", () => {
		gsap.fromTo(
			card,
			{ scale: 1 },
			{
				scale: 1.05,
				duration: 0.2,
				yoyo: true,
				repeat: 1,
				ease: "power1.inOut",
			}
		)
	})
})

const indicators = document.querySelectorAll(".indicator")
const values = document.querySelectorAll(".indicator-value")

const datasets = {
	first: [85, 64, 92],
	second: [45, 78, 60],
	third: [95, 35, 72],
}
function updateChart(dataset) {
	indicators.forEach((indicator, index) => {
		const progress = indicator.querySelector(".progress")
		const value = dataset[index]

		values[index].textContent = `${value}%`

		gsap.to(progress, {
			strokeDashoffset: 345.6 * (1 - value / 100),
			duration: reducedMotion ? 0 : 1,
			ease: "power2.out",
		})
	})
}
document.querySelectorAll(".chart-buttons button").forEach((button) => {
	button.addEventListener("click", () => {
		updateChart(datasets[button.dataset.set])

		document.querySelectorAll(".chart-buttons button").forEach((item) => {
			item.classList.remove("active")
		})

		button.classList.add("active")
	})
})

document.querySelector('[data-set="first"]').click()

const sceneContainer = document.querySelector("#scene")

const scene = new THREE.Scene()
scene.background = new THREE.Color("#222222")

const camera = new THREE.PerspectiveCamera(
	75,
	sceneContainer.clientWidth / sceneContainer.clientHeight,
	0.1,
	1000
)

let renderer

try {
	renderer = new THREE.WebGLRenderer({ antialias: true })
} catch (error) {
	sceneContainer.textContent = "WebGL недоступен. Проверьте поддержку WebGL в браузере."
}
renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.05
camera.position.set(0, 0, 15)
camera.lookAt(0, 0, 0)

sceneContainer.appendChild(renderer.domElement)

const geometry = [
	new THREE.BoxGeometry(),
	new THREE.SphereGeometry(0.8, 32, 32),
	new THREE.TorusGeometry(0.7, 0.3, 16, 100),
]

const material = new THREE.MeshStandardMaterial({
	color: "#5b9fe8",
	roughness: 0.4,
	metalness: 0.2,
})

const objects = geometry.map((shape) => {
	const mesh = new THREE.Mesh(shape, material)
	scene.add(mesh)
	return mesh
})

objects[0].position.x = -2
objects[2].position.x = 2

const ambientLight = new THREE.AmbientLight(0xffffff, 1.5)
const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5)

directionalLight.position.set(3, 5, 5)

scene.add(ambientLight, directionalLight)

renderer.render(scene, camera)

const clock = new THREE.Clock()
const speedInput = document.querySelector("#speed")
const pauseButton = document.querySelector("#pause")

let paused = false

pauseButton.addEventListener("click", () => {
	paused = !paused
	pauseButton.textContent = paused ? "Resume" : "Pause"
})

renderer.setAnimationLoop(() => {
	const delta = clock.getDelta()

	if (!paused && !reducedMotion) {
		objects.forEach((object) => {
			object.rotation.x += delta * speedInput.value
			object.rotation.y += delta * speedInput.value
		})
	}

	renderer.render(scene, camera)
})

window.addEventListener("resize", () => {
	const width = sceneContainer.clientWidth
	const height = sceneContainer.clientHeight

	camera.aspect = width / height
	camera.updateProjectionMatrix()

	renderer.setSize(width, height)
})
