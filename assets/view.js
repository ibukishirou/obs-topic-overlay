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

	// 光: カードを上から順に1枚ずつ、左から右へ光が走る
	var SHINE_MS = 2000, SHINE_GAP_MS = 2000;
	var shineTimer = null, shineGen = 0;
	function startShine(shines) {
		var gen = ++shineGen;
		if (shineTimer) { clearTimeout(shineTimer); shineTimer = null; }
		if (!shines.length) return;
		var idx = 0;
		(function step() {
			if (gen !== shineGen) return;
			if (idx >= shines.length) {
				idx = 0;
				shineTimer = setTimeout(step, SHINE_GAP_MS);
				return;
			}
			shines[idx++].animate(
				[{ transform: "translateX(-160%) skewX(-12deg)" },
				 { transform: "translateX(340%) skewX(-12deg)" }],
				{ duration: SHINE_MS, easing: "ease-in-out" }
			);
			shineTimer = setTimeout(step, SHINE_MS);
		})();
	}

	var lastKey = null;
	function render() {
		var st = loadState();
		// 色だけの変更はカードを作り直さず背景色だけ差し替える（チラチラ防止）
		var key = JSON.stringify([st.rows, st.style.theme, st.style.font, st.style.fontSize, st.style.align, st.style.shine, window.innerWidth]);
		if (key === lastKey) {
			var pills = wrap.querySelectorAll(".pill");
			var visible = st.rows.map(function (row, i) { return { row: row, i: i }; })
				.filter(function (x) { return !x.row.hidden && x.row.topic.trim(); });
			if (pills.length === visible.length) {
				visible.forEach(function (x, j) {
					var bg = st.style.rowColors[x.i] || ROW_COLORS[x.i] || ROW_COLORS[0];
					pills[j].style.background = st.style.theme === "glass" ? hexToRgba(bg, 0.98) : bg;
					if (st.style.theme === "frameless") pills[j].style.boxShadow = shadowFor(bg);
				});
				return;
			}
		}
		lastKey = key;
		var s = st.style;
		var f = FONTS[s.font] || FONTS["zen-maru"];
		var size = s.fontSize * window.innerWidth / 1080;
		wrap.style.alignItems = s.align === "right" ? "flex-end" : s.align === "center" ? "center" : "flex-start";
		wrap.style.gap = (size * 0.28) + "px";
		wrap.innerHTML = "";
		var shines = [];
		st.rows.forEach(function (row, i) {
			if (row.hidden || !row.topic.trim()) return;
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
			if (s.shine !== false) {
				var sh = document.createElement("div");
				sh.className = "shine";
				pill.appendChild(sh);
				shines.push(sh);
			}
			wrap.appendChild(pill);
		});
		startShine(shines);
	}

	window.addEventListener("storage", function (ev) {
		if (ev.key && ev.key !== STORE_KEY) return;
		render();
	});
	window.addEventListener("resize", render);
	render();
})();
