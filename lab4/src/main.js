import "./style.css"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

// Создаём сцену
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x282828)

// Создаём камеру
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)

camera.position.set(4, 3, 7)
camera.lookAt(0, 0, 0)

// Создаём рендерер
let renderer

try {
	renderer = new THREE.WebGLRenderer({ antialias: true })
} catch (error) {
	const message = document.createElement("p")
	message.className = "webgl-error"
	message.textContent = "WebGL недоступен. Проверьте поддержку WebGL в браузере."

	document.querySelector("#app").appendChild(message)
}

if (!renderer) {
	throw new Error("Не удалось создать WebGLRenderer")
}

renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.querySelector("#app").appendChild(renderer.domElement)

// Управление камерой
const controls = new OrbitControls(camera, renderer.domElement)

controls.enableDamping = true
controls.dampingFactor = 0.05
controls.minDistance = 3
controls.maxDistance = 12

// Создаём геометрию куба
const geometry = new THREE.BoxGeometry(1, 1, 1)

// Создаём материал
const material = new THREE.MeshStandardMaterial({
	color: 0x5b9fe8,
	roughness: 0.5,
	metalness: 0.2,
})
// Создаём объект
const cube = new THREE.Mesh(geometry, material)

// Добавляем куб на сцену
scene.add(cube)

// Создаём сферу
const sphereGeometry = new THREE.SphereGeometry(0.7, 32, 32)
const sphereMaterial = new THREE.MeshStandardMaterial({
	color: 0x36b8a0,
	roughness: 0.4,
})
const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)

sphere.position.x = -2
scene.add(sphere)

// Создаём тор
const torusGeometry = new THREE.TorusGeometry(0.6, 0.2, 16, 100)
const torusMaterial = new THREE.MeshStandardMaterial({
	color: 0xd9a441,
	roughness: 0.3,
	metalness: 0.3,
})
const torus = new THREE.Mesh(torusGeometry, torusMaterial)
torus.position.x = 2
scene.add(torus)

const speedInput = document.querySelector("#speed")
let speed = Number(speedInput.value)
speedInput.addEventListener("input", () => {
	speed = Number(speedInput.value)
})

const colorInput = document.querySelector("#color")
colorInput.addEventListener("input", () => {
	cube.material.color.set(colorInput.value)
	sphere.material.color.set(colorInput.value)
	torus.material.color.set(colorInput.value)
})

const pauseButton = document.querySelector("#pause")
let isPaused = false

pauseButton.addEventListener("click", () => {
	isPaused = !isPaused
	pauseButton.textContent = isPaused ? "Продолжить" : "Пауза"
})

// Направленный свет
const ambientLight = new THREE.AmbientLight(0xffffff, 1.5)
const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5)
directionalLight.position.set(3, 5, 5)

scene.add(ambientLight)
scene.add(directionalLight)

// Цикл рендеринга
let previousTime = 0

renderer.setAnimationLoop((time) => {
	const delta = (time - previousTime) / 1000
	previousTime = time

	if (!isPaused) {
		cube.rotation.y += delta * speed
	}

	controls.update()
	renderer.render(scene, camera)
})

// Обработка изменения размеров окна
window.addEventListener("resize", () => {
	camera.aspect = window.innerWidth / window.innerHeight
	camera.updateProjectionMatrix()

	renderer.setSize(window.innerWidth, window.innerHeight)
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})
