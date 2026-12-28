{
	const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const top = document.querySelector(".top");
	const dawn = document.querySelector(".dawn");

	// The bar darkens after the first picture; the pieces of the last sun come together on the way down.
	const onScroll = () => {
		top.classList.toggle("solid", scrollY > innerHeight * 0.7);
		const seen = (innerHeight - dawn.getBoundingClientRect().top) / (innerHeight * 0.95);
		dawn.style.setProperty("--apart", calm ? 0 : Math.max(0, Math.min(1, 1 - seen)));
	};
	addEventListener("scroll", onScroll, { passive: true });
	addEventListener("resize", onScroll);
	onScroll();

	// Moving pictures load and run only while they can be seen.
	const watcher = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) {
			if (isIntersecting) target.play().catch(() => {});
			else target.pause();
		}
	}, { threshold: 0.2 });
	if (!calm) for (const video of document.querySelectorAll(".scene video")) watcher.observe(video);

	const cinema = document.querySelector("dialog");
	const film = cinema.querySelector("video");
	for (const button of document.querySelectorAll(".watch")) {
		button.addEventListener("click", () => {
			cinema.showModal();
			film.play().catch(() => {});
		});
	}
	cinema.querySelector("button").addEventListener("click", () => cinema.close());
	cinema.addEventListener("click", (event) => { if (event.target === cinema) cinema.close(); });
	cinema.addEventListener("close", () => film.pause());

	// Embers rise from the ground around the knight.
	const canvas = document.querySelector(".hero canvas");
	const pen = canvas.getContext("2d");
	const embers = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), size: 0.6 + Math.random() * 1.8, speed: 0.02 + Math.random() * 0.05, turn: Math.random() * 6 }));
	const fit = () => { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; };
	let before = 0, running = false;
	const draw = (now) => {
		if (!running) return;
		const passed = Math.min(0.05, (now - before) / 1000);
		before = now;
		pen.clearRect(0, 0, canvas.width, canvas.height);
		for (const ember of embers) {
			ember.y -= ember.speed * passed;
			if (ember.y < 0) { ember.y = 0.8; ember.x = Math.random(); }
			const x = (ember.x + Math.sin(now / 1900 + ember.turn) * 0.012) * canvas.width;
			pen.globalAlpha = Math.min(1, ember.y * 2) * (0.55 + 0.45 * Math.sin(now / 260 + ember.turn));
			pen.fillStyle = "#ffc266";
			pen.beginPath();
			pen.arc(x, ember.y * canvas.height, ember.size, 0, 7);
			pen.fill();
		}
		requestAnimationFrame(draw);
	};
	fit();
	addEventListener("resize", fit);
	const stage = new IntersectionObserver(([entry]) => {
		const wasRunning = running;
		running = entry.isIntersecting && !calm;
		if (running && !wasRunning) requestAnimationFrame(draw);
	});
	stage.observe(canvas);
}
