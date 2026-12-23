(function () {
	var EYE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>';
	var EYE_OFF_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 7a5 5 0 0 0-5 5c0 .65.13 1.26.36 1.83l2.7-2.7A2.98 2.98 0 0 1 9 12a3 3 0 0 1 3-3c.26 0 .51.04.75.1l2.7-2.7A4.97 4.97 0 0 0 12 7zM19.82 5.18l-2.12 2.12A10.9 10.9 0 0 0 12 4.5c-1.4 0-2.76.24-4.02.7L5.86 3.08 4.44 4.5l15.38 15.38 1.42-1.42-2.12-2.12c.46-1.26.7-2.62.7-4.02 0-1.4-.24-2.76-.7-4.02l2.12-2.12zM12 19.5c1.4 0 2.76-.24 4.02-.7l-2.7-2.7A4.97 4.97 0 0 1 12 17c-2.76 0-5-2.24-5-5 0-.46.07-.9.18-1.32L4.48 13.38c1.9 3.63 5.7 6.12 7.52 6.12z"/></svg>';
	var st = loadState();
	var $ = function (id) { return document.getElementById(id); };
	var rowsEl = $("rows"), presetsEl = $("presets");
	var confirming = -1; // 削除確認中の段
	var fixedComments = loadFixedComments();
	var confirmingFixed = -1; // 削除確認中の固定コメント
	var selected = 0;
	// 入力中の下書き。反映ボタンで st.rows に確定するまで view には出さない
	var drafts = st.rows.map(function (r) { return { label: r.label, topic: r.topic, hidden: !!r.hidden }; });
	function syncDrafts() {
		drafts = st.rows.map(function (r) { return { label: r.label, topic: r.topic, hidden: !!r.hidden }; });
	}
	function isDirty() {
		return drafts.some(function (d, i) {
			return !st.rows[i] || d.label !== st.rows[i].label || d.topic !== st.rows[i].topic || !!d.hidden !== !!st.rows[i].hidden;
		});
	}
	function renderApply() { $("applyRows").disabled = !isDirty(); }

	function commit() { saveState(st); }

	// タブ
	var tabs = document.querySelectorAll(".tab");
	tabs.forEach(function (t) {
		t.addEventListener("click", function () {
			tabs.forEach(function (x) {
				x.classList.toggle("is-on", x === t);
				x.setAttribute("aria-selected", String(x === t));
			});
			document.querySelectorAll(".tabpane").forEach(function (p) {
				p.classList.toggle("is-on", p.dataset.pane === t.dataset.tab);
			});
		});
	});

	function renderRows() {
		rowsEl.innerHTML = "";
		st.rows.forEach(function (row, i) {
			var card = document.createElement("div");
			card.className = "card" + (i === selected ? " is-selected" : "") + (drafts[i] && drafts[i].hidden ? " is-hidden" : "");

			if (i === confirming) {
				var confirm = document.createElement("div");
				confirm.className = "confirm";
				var ok = document.createElement("button");
				ok.type = "button"; ok.className = "ok"; ok.textContent = "削除を確定";
				ok.addEventListener("click", function () {
					st.rows.splice(i, 1);
					if (!st.rows.length) st.rows = [{ label: "話題", topic: "" }];
					syncDrafts();
					if (selected >= st.rows.length) selected = st.rows.length - 1;
					confirming = -1;
					renderRows(); commit();
				});
				var cancel = document.createElement("button");
				cancel.type = "button"; cancel.className = "cancel"; cancel.textContent = "元に戻す";
				cancel.addEventListener("click", function () {
					confirming = -1;
					renderRows();
				});
				confirm.appendChild(ok); confirm.appendChild(cancel);
				card.appendChild(confirm);
				rowsEl.appendChild(card);
				return;
			}

			var r1 = document.createElement("div");
			r1.className = "r1";
			var handle = document.createElement("span");
			handle.className = "handle"; handle.textContent = "⠿";
			handle.title = "ドラッグで並び替え";
			r1.appendChild(handle);
			var label = document.createElement("input");
			label.type = "text"; label.className = "label"; label.value = drafts[i].label;
			label.placeholder = "ラベル"; label.autocomplete = "off";
			label.setAttribute("aria-label", (i + 1) + "段目のラベル");
			label.addEventListener("focus", function () { select(i); });
			label.addEventListener("input", function () { drafts[i].label = label.value; renderApply(); });
			label.addEventListener("keydown", onEnterApply);
			var del = document.createElement("button");
			del.type = "button"; del.className = "del"; del.textContent = "×";
			del.setAttribute("aria-label", (i + 1) + "段目を削除");
			del.addEventListener("click", function () {
				confirming = i;
				renderRows();
			});
			r1.appendChild(label);
			if (drafts[i].hidden) {
				var badge = document.createElement("span");
				badge.className = "hidden-badge"; badge.textContent = "非表示中";
				r1.appendChild(badge);
			}
			var eye = document.createElement("button");
			eye.type = "button";
			eye.className = "eye" + (drafts[i].hidden ? " is-off" : "");
			eye.setAttribute("aria-label", (i + 1) + "段目を" + (drafts[i].hidden ? "表示" : "非表示"));
			eye.innerHTML = drafts[i].hidden ? EYE_OFF_SVG : EYE_SVG;
			eye.addEventListener("click", function () {
				drafts[i].hidden = !drafts[i].hidden;
				renderRows();
			});
			r1.appendChild(eye); r1.appendChild(del);

			var topic = document.createElement("textarea");
			topic.className = "topic"; topic.value = drafts[i].topic; topic.rows = 1;
			topic.placeholder = "今の話題"; topic.autocomplete = "off";
			topic.setAttribute("aria-label", (i + 1) + "段目の話題");
			topic.addEventListener("focus", function () { select(i); });
			topic.addEventListener("input", function () { drafts[i].topic = topic.value; fit(topic); renderApply(); });
			topic.addEventListener("keydown", onEnterApply);
			requestAnimationFrame(function () { fit(topic); });

			card.appendChild(r1); card.appendChild(topic);

			handle.addEventListener("pointerdown", function (ev) {
				ev.preventDefault();
				select(i);
				var startY = ev.clientY;
				var cards = Array.prototype.slice.call(rowsEl.querySelectorAll(".card"));
				var rects = cards.map(function (c) { return c.getBoundingClientRect(); });
				var from = i, to = i;
				card.classList.add("is-dragging");
				function move(e) {
					var dy = e.clientY - startY;
					card.style.transform = "translateY(" + dy + "px)";
					to = from;
					rects.forEach(function (r, j) {
						if (j === from) return;
						var mid = r.top + r.height / 2;
						if (j < from && e.clientY < mid && to > j) to = j;
						if (j > from && e.clientY > mid && to < j) to = j;
					});
					cards.forEach(function (c, j) {
						if (j === from) return;
						var shift = 0;
						if (from < to && j > from && j <= to) shift = -(rects[from].height + 8);
						if (from > to && j < from && j >= to) shift = rects[from].height + 8;
						c.style.transform = shift ? "translateY(" + shift + "px)" : "";
					});
				}
				function up() {
					document.removeEventListener("pointermove", move);
					document.removeEventListener("pointerup", up);
					if (to !== from) {
						var row = st.rows.splice(from, 1)[0];
						st.rows.splice(to, 0, row);
						syncDrafts();
						selected = to;
						commit();
					}
					renderRows();
				}
				document.addEventListener("pointermove", move);
				document.addEventListener("pointerup", up);
			});

			rowsEl.appendChild(card);
		});
		$("addRow").style.display = st.rows.length >= 3 ? "none" : "";
		renderApply();
	}

	function fit(el) {
		el.style.height = "auto";
		el.style.height = el.scrollHeight + "px";
	}

	function select(i) {
		if (selected === i) return;
		selected = i;
		rowsEl.querySelectorAll(".card").forEach(function (c, j) {
			c.classList.toggle("is-selected", j === selected);
		});
	}

	function applyRows() {
		if (!isDirty()) return;
		st.rows = drafts.map(function (d) { return { label: d.label, topic: d.topic, hidden: !!d.hidden }; });
		commit(); renderApply();
	}
	$("applyRows").addEventListener("click", applyRows);
	function onEnterApply(ev) {
		if (st.style.enterApply === false) return;
		if (ev.key !== "Enter" || ev.shiftKey || ev.isComposing || ev.keyCode === 229) return;
		ev.preventDefault();
		applyRows();
	}

	$("addRow").addEventListener("click", function () {
		if (st.rows.length >= 3) return;
		st.rows.push({ label: "話題", topic: "" });
		syncDrafts();
		selected = st.rows.length - 1;
		renderRows(); commit();
		var inputs = rowsEl.querySelectorAll(".topic");
		inputs[inputs.length - 1].focus();
	});

	function renderPresets() {
		presetsEl.innerHTML = "";
		st.presets.forEach(function (p, i) {
			var wrap = document.createElement("span");
			wrap.className = "preset";
			var apply = document.createElement("button");
			apply.type = "button"; apply.className = "apply"; apply.textContent = p;
			apply.addEventListener("click", function () {
				st.rows[selected].topic = p;
				syncDrafts();
				renderRows(); commit();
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

	$("addPreset").addEventListener("click", function () {
		var t = drafts[selected].topic.trim();
		if (!t || st.presets.indexOf(t) !== -1) return;
		st.presets.push(t); renderPresets(); commit();
	});

	var RESET_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.65 6.35A8 8 0 1 0 19.73 14h-2.08a6 6 0 1 1-1.41-6.24L13 11h7V4z"/></svg>';
	function currentPreset() {
		return COLOR_PRESETS.filter(function (p) { return p.id === st.style.preset; })[0] || COLOR_PRESETS[0];
	}
	function renderColors() {
		[0, 1, 2].forEach(function (i) { $("rowColor" + i).value = st.style.rowColors[i]; });
		presetsColorEl.querySelectorAll(".presetbtn").forEach(function (b) {
			b.classList.toggle("is-on", b.dataset.preset === st.style.preset);
		});
	}
	var presetsColorEl = $("colorPresets");
	COLOR_PRESETS.forEach(function (p) {
		var b = document.createElement("button");
		b.type = "button"; b.className = "presetbtn"; b.dataset.preset = p.id;
		b.title = p.name; b.setAttribute("aria-label", "背景色プリセット " + p.name);
		b.innerHTML = '<span class="dots">' + p.colors.map(function (col) {
			return '<i style="background:' + col + '"></i>';
		}).join("") + "</span>";
		b.addEventListener("click", function () {
			st.style.preset = p.id;
			st.style.rowColors = p.colors.slice();
			renderColors(); commit();
		});
		presetsColorEl.appendChild(b);
	});
	[0, 1, 2].forEach(function (i) {
		var el = $("rowColor" + i);
		el.addEventListener("input", function () { st.style.rowColors[i] = el.value; commit(); });
		var reset = $("rowReset" + i);
		reset.innerHTML = RESET_SVG;
		reset.addEventListener("click", function () {
			st.style.rowColors[i] = currentPreset().colors[i];
			renderColors(); commit();
		});
	});
	renderColors();

	var fontSizeEl = $("fontSize");
	fontSizeEl.value = st.style.fontSize;
	$("fontSizeText").textContent = st.style.fontSize + "px";
	fontSizeEl.addEventListener("input", function () {
		st.style.fontSize = Number(fontSizeEl.value);
		$("fontSizeText").textContent = fontSizeEl.value + "px";
		commit();
	});

	var segs = document.querySelectorAll(".seg[data-align]");
	function renderSegs() {
		segs.forEach(function (b) { b.classList.toggle("is-on", b.dataset.align === st.style.align); });
	}
	segs.forEach(function (b) {
		b.addEventListener("click", function () { st.style.align = b.dataset.align; renderSegs(); commit(); });
	});

	var shineSegs = document.querySelectorAll(".seg[data-shine]");
	function renderShine() {
		shineSegs.forEach(function (b) {
			b.classList.toggle("is-on", (b.dataset.shine === "on") === (st.style.shine !== false));
		});
	}
	shineSegs.forEach(function (b) {
		b.addEventListener("click", function () {
			st.style.shine = b.dataset.shine === "on";
			renderShine(); commit();
		});
	});
	renderShine();

	var enterSegs = document.querySelectorAll(".seg[data-enter]");
	function renderEnter() {
		enterSegs.forEach(function (b) {
			b.classList.toggle("is-on", (b.dataset.enter === "on") === (st.style.enterApply !== false));
		});
	}
	enterSegs.forEach(function (b) {
		b.addEventListener("click", function () {
			st.style.enterApply = b.dataset.enter === "on";
			renderEnter(); commit();
		});
	});
	renderEnter();

	$("theme").value = st.style.theme;
	$("theme").addEventListener("change", function () { st.style.theme = this.value; commit(); });

	$("font").value = st.style.font || "zen-maru";
	$("font").addEventListener("change", function () { st.style.font = this.value; commit(); });

	function renderFixed() {
		var el = $("fixedComments");
		el.innerHTML = "";
		fixedComments.forEach(function (text, i) {
			if (i === confirmingFixed) {
				var card = document.createElement("div");
				card.className = "card";
				var confirm = document.createElement("div");
				confirm.className = "confirm";
				var ok = document.createElement("button");
				ok.type = "button"; ok.className = "ok"; ok.textContent = "削除を確定";
				ok.addEventListener("click", function () {
					fixedComments.splice(i, 1);
					confirmingFixed = -1;
					renderFixed(); saveFixedComments(fixedComments);
				});
				var cancel = document.createElement("button");
				cancel.type = "button"; cancel.className = "cancel"; cancel.textContent = "元に戻す";
				cancel.addEventListener("click", function () {
					confirmingFixed = -1;
					renderFixed();
				});
				confirm.appendChild(ok); confirm.appendChild(cancel);
				card.appendChild(confirm);
				el.appendChild(card);
				return;
			}
			var wrap = document.createElement("div");
			wrap.className = "fixed";
			var ta = document.createElement("textarea");
			ta.value = text; ta.rows = 1; ta.autocomplete = "off";
			ta.setAttribute("aria-label", "固定コメント" + (i + 1));
			ta.addEventListener("input", function () {
				fixedComments[i] = ta.value;
				fit(ta); saveFixedComments(fixedComments);
			});
			requestAnimationFrame(function () { fit(ta); });
			var copy = document.createElement("button");
			copy.type = "button"; copy.className = "copy"; copy.setAttribute("aria-label", "コピー");
			copy.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>';
			copy.addEventListener("click", function () {
				var done = function () {
					copy.classList.add("is-copied");
					setTimeout(function () { copy.classList.remove("is-copied"); }, 1200);
				};
				if (navigator.clipboard && navigator.clipboard.writeText) {
					navigator.clipboard.writeText(ta.value).then(done, function () { fallbackCopy(ta, done); });
				} else {
					fallbackCopy(ta, done);
				}
			});
			var del = document.createElement("button");
			del.type = "button"; del.className = "del"; del.textContent = "×";
			del.setAttribute("aria-label", "固定コメント" + (i + 1) + "を削除");
			del.addEventListener("click", function () {
				confirmingFixed = i;
				renderFixed();
			});
			wrap.appendChild(ta); wrap.appendChild(copy); wrap.appendChild(del);
			el.appendChild(wrap);
		});
	}
	function fallbackCopy(ta, done) {
		ta.select();
		try { document.execCommand("copy"); done(); } catch (e) { /* noop */ }
		ta.blur();
	}
	$("addFixed").addEventListener("click", function () {
		fixedComments.push("");
		renderFixed(); saveFixedComments(fixedComments);
		var tas = $("fixedComments").querySelectorAll("textarea");
		tas[tas.length - 1].focus();
	});

	renderRows(); renderPresets(); renderFixed(); renderSegs();
})();
