const indicators = document.querySelectorAll(".indicator")
const values = document.querySelectorAll(".indicator-value")
const datasets = {
	first: [85, 64, 92],
	second: [45, 78, 60],
	third: [95, 35, 0],
}

const line = document.querySelector(".animated-line")
const lineLength = line.getTotalLength()

line.style.strokeDasharray = lineLength

requestAnimationFrame(() => {
	requestAnimationFrame(() => {
		line.style.strokeDashoffset = 0
	})
})
indicators.forEach((indicator, index) => {
	const value = datasets.first[index]
	const length = indicator.getTotalLength()

	values[index].textContent = `${value}%`
	indicator.style.strokeDasharray = length
	indicator.style.strokeDashoffset = length * (1 - value / 100)
})

const buttons = document.querySelectorAll(".controls button")

buttons.forEach((button) => {
	button.addEventListener("click", () => {
		const selectedSet = button.dataset.set
		const data = datasets[selectedSet]

		indicators.forEach((indicator, index) => {
			const value = data[index]
			const length = indicator.getTotalLength()

			values[index].textContent = `${value}%`
			indicator.style.strokeDashoffset = length * (1 - value / 100)
		})
	})
})
