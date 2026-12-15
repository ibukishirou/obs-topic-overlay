(function () {
	var wrap = document.getElementById("wrap");
	var FONTS = {
		"dela": ["'Dela Gothic One'", 400],
		"zen-maru": ["'Zen Maru Gothic'", 900],
		"zen-kaku": ["'Zen Kaku Gothic New'", 900],
		"mplus1p": ["'M PLUS 1p'", 900],
		"shippori": ["'Shippori Mincho B1'", 800],
		"reggae": ["'Reggae One'", 400],
		"train": ["'Train One'", 400]
	};

	function shadowFor(hex) {
		var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
		if (!m) return "0 0.25em 0.7em rgba(0,0,0,0.3)";
		var n = parseInt(m[1], 16);
		return "0 0.25em 0.7em rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + ",0.3)";
	}

	function hexToRgba(hex, alpha) {
		var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
		if (!m) return hex;
		var n = parseInt(m[1], 16);
		return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + alpha + ")";
	}

	function render() {
		var st = loadState();
		var s = st.style;
		var f = FONTS[s.font] || FONTS["zen-maru"];
		var size = s.fontSize * window.innerWidth / 1080;
		wrap.style.alignItems = s.align === "right" ? "flex-end" : s.align === "center" ? "center" : "flex-start";
		wrap.style.gap = (size * 0.28) + "px";
		wrap.innerHTML = "";
		st.rows.forEach(function (row, i) {
			if (!row.topic.trim()) return;
			var pill = document.createElement("div");
			pill.className = "pill";
			pill.dataset.theme = s.theme || "frameless";
			pill.style.fontFamily = f[0] + ", 'Yu Gothic UI', sans-serif";
			pill.style.fontWeight = f[1];
			pill.style.fontSize = size + "px";
			var bg = s.rowColors[i] || ROW_COLORS[i] || ROW_COLORS[0];
			pill.style.background = s.theme === "glass" ? hexToRgba(bg, 0.98) : bg;
			if (s.theme === "frameless") pill.style.boxShadow = shadowFor(bg);
			if (row.label) {
				var label = document.createElement("span");
				label.className = "label";
				label.textContent = row.label;
				pill.appendChild(label);
			}
			var topic = document.createElement("span");
			topic.className = "topic";
			topic.textContent = row.topic;
			pill.appendChild(topic);
			wrap.appendChild(pill);
		});
	}

	window.addEventListener("storage", function (ev) {
		if (ev.key && ev.key !== STORE_KEY) return;
		render();
	});
	window.addEventListener("resize", render);
	render();
})();
