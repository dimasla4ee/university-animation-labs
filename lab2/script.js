gsap.registerPlugin(ScrollTrigger)

const heroTimeline = gsap.timeline()
const animationTimeline = gsap.timeline({
	paused: true,
})

heroTimeline.from("#hero h1", {
	opacity: 0,
	y: 50,
	duration: 1,
})

heroTimeline.from(
	"#hero p",
	{
		opacity: 0,
		y: 30,
		duration: 0.8,
	},
	"-=0.3"
)

heroTimeline.from(
	"#hero a",
	{
		opacity: 0,
		y: 20,
		duration: 0.8,
	},
	"<"
)

animationTimeline.to(".feature", {
	scale: 1.05,
	rotation: 2,
	duration: 0.5,
	stagger: 0.2,
	ease: "power2.out",
})

gsap.from(".feature", {
	opacity: 0,
	y: 50,
	duration: 0.8,
	stagger: 0.2,

	scrollTrigger: {
		trigger: "#features",
		start: "top 80%",
	},
})

gsap.from(".gallery-item", {
	opacity: 0,
	y: 60,
	duration: 1,
	stagger: 0.3,

	scrollTrigger: {
		trigger: "#gallery",
		start: "top 80%",
	},
})

gsap.from("#contacts > *", {
	opacity: 0,
	y: 40,
	duration: 1,
	stagger: 0.8,

	scrollTrigger: {
		trigger: "#contacts",
		start: "top 80%",
		toggleActions: "play none none reverse",
	},
})

document.querySelector("#play-animation").addEventListener("click", () => {
	animationTimeline.restart()
})

document.querySelector("#pause-animation").addEventListener("click", () => {
	animationTimeline.pause()
})

document.querySelector("#restart-animation").addEventListener("click", () => {
	animationTimeline.pause()
	animationTimeline.progress(0)
})

document.querySelectorAll(".gallery-item").forEach((item) => {
	const image = item.querySelector("img")

	item.addEventListener("mouseenter", () => {
		gsap.to(image, {
			scale: 1.08,
			duration: 0.5,
			ease: "power2.out",
		})
	})

	item.addEventListener("mouseleave", () => {
		gsap.to(image, {
			scale: 1,
			duration: 0.5,
			ease: "power2.out",
		})
	})
})
