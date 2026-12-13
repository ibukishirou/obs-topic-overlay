(function () {
	var wrap = document.getElementById("wrap");
	var pill = document.getElementById("pill");
	var label = document.getElementById("label");
	var topic = document.getElementById("topic");

	function hexToRgba(hex, opacityPercent) {
		var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
		if (!m) return "rgba(17,17,17," + opacityPercent / 100 + ")";
		var n = parseInt(m[1], 16);
		return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + opacityPercent / 100 + ")";
	}

	function render() {
		var st = loadState();
		var s = st.style;
		label.textContent = st.label;
		label.style.display = st.label ? "" : "none";
		topic.textContent = st.topic;
		pill.dataset.theme = s.theme || "candy";
		var fonts = {
			"dela": ["'Dela Gothic One'", 400],
			"zen-maru": ["'Zen Maru Gothic'", 900],
			"zen-kaku": ["'Zen Kaku Gothic New'", 900],
			"mplus1p": ["'M PLUS 1p'", 900],
			"shippori": ["'Shippori Mincho B1'", 800],
			"reggae": ["'Reggae One'", 400],
			"train": ["'Train One'", 400]
		};
		var f = fonts[s.font] || fonts["zen-maru"];
		pill.style.fontFamily = f[0] + ", 'Yu Gothic UI', sans-serif";
		pill.style.fontWeight = f[1];
		pill.style.fontSize = (s.fontSize * window.innerWidth / 1080) + "px";
		if (s.theme === "custom") {
			pill.style.color = s.textColor;
			label.style.color = s.labelColor;
			pill.style.background = hexToRgba(s.bgColor, s.bgOpacity);
			pill.style.borderRadius = (s.radius * window.innerWidth / 1080) + "px";
		} else {
			pill.style.color = "";
			label.style.color = "";
			pill.style.background = "";
			pill.style.borderRadius = "";
		}
		wrap.style.justifyContent = s.align === "left" ? "flex-start" : s.align === "right" ? "flex-end" : "center";
		pill.classList.toggle("is-on", !!(st.visible && st.topic.trim()));
	}

	window.addEventListener("storage", function (ev) {
		if (ev.key && ev.key !== STORE_KEY) return;
		render();
	});
	window.addEventListener("resize", render);
	render();
})();
