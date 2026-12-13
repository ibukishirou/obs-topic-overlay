(function () {
	var st = loadState();
	var $ = function (id) { return document.getElementById(id); };
	var topicEl = $("topic"), toggleEl = $("toggle"), presetsEl = $("presets");

	function commit() { saveState(st); }

	function renderPresets() {
		presetsEl.innerHTML = "";
		st.presets.forEach(function (p, i) {
			var wrap = document.createElement("span");
			wrap.className = "preset";
			var apply = document.createElement("button");
			apply.type = "button"; apply.className = "apply"; apply.textContent = p;
			apply.addEventListener("click", function () {
				st.topic = p; st.visible = true;
				topicEl.value = p; renderToggle(); commit();
			});
			var del = document.createElement("button");
			del.type = "button"; del.className = "del"; del.textContent = "×";
			del.setAttribute("aria-label", p + " を削除");
			del.addEventListener("click", function () {
				st.presets.splice(i, 1); renderPresets(); commit();
			});
			wrap.appendChild(apply); wrap.appendChild(del);
			presetsEl.appendChild(wrap);
		});
	}

	function renderToggle() {
		toggleEl.textContent = st.visible ? "表示中" : "非表示";
		toggleEl.setAttribute("aria-pressed", String(st.visible));
	}

	topicEl.value = st.topic;
	topicEl.addEventListener("input", function () { st.topic = topicEl.value; commit(); });
	$("clear").addEventListener("click", function () {
		st.topic = ""; topicEl.value = ""; commit(); topicEl.focus();
	});
	toggleEl.addEventListener("click", function () {
		st.visible = !st.visible; renderToggle(); commit();
	});
	$("addPreset").addEventListener("click", function () {
		var t = st.topic.trim();
		if (!t || st.presets.indexOf(t) !== -1) return;
		st.presets.push(t); renderPresets(); commit();
	});

	$("label").value = st.label;
	$("label").addEventListener("input", function () { st.label = this.value; commit(); });

	function bindRange(id, key, suffix) {
		var el = $(id), text = $(id + "Text");
		el.value = st.style[key];
		text.textContent = st.style[key] + suffix;
		el.addEventListener("input", function () {
			st.style[key] = Number(el.value);
			text.textContent = el.value + suffix;
			commit();
		});
	}
	bindRange("fontSize", "fontSize", "px");
	bindRange("bgOpacity", "bgOpacity", "%");
	bindRange("radius", "radius", "px");

	["textColor", "labelColor", "bgColor"].forEach(function (id) {
		var el = $(id);
		el.value = st.style[id];
		el.addEventListener("input", function () { st.style[id] = el.value; commit(); });
	});

	var segs = document.querySelectorAll(".seg[data-align]");
	function renderSegs() {
		segs.forEach(function (b) { b.classList.toggle("is-on", b.dataset.align === st.style.align); });
	}
	segs.forEach(function (b) {
		b.addEventListener("click", function () { st.style.align = b.dataset.align; renderSegs(); commit(); });
	});

	var themeSegs = document.querySelectorAll(".seg[data-theme]");
	function renderTheme() {
		themeSegs.forEach(function (b) { b.classList.toggle("is-on", b.dataset.theme === st.style.theme); });
		$("customFields").style.display = st.style.theme === "custom" ? "" : "none";
	}
	themeSegs.forEach(function (b) {
		b.addEventListener("click", function () { st.style.theme = b.dataset.theme; renderTheme(); commit(); });
	});

	$("font").value = st.style.font || "zen-maru";
	$("font").addEventListener("change", function () { st.style.font = this.value; commit(); });

	renderPresets(); renderToggle(); renderSegs(); renderTheme();
})();
