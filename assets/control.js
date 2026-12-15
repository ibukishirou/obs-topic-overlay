(function () {
	var st = loadState();
	var $ = function (id) { return document.getElementById(id); };
	var rowsEl = $("rows"), presetsEl = $("presets");
	var confirming = -1; // 削除確認中の段
	var fixedComments = loadFixedComments();
	var confirmingFixed = -1; // 削除確認中の固定コメント
	var selected = 0;
	// 入力中の下書き。反映ボタンで st.rows に確定するまで view には出さない
	var drafts = st.rows.map(function (r) { return { label: r.label, topic: r.topic }; });
	function syncDrafts() {
		drafts = st.rows.map(function (r) { return { label: r.label, topic: r.topic }; });
	}
	function isDirty() {
		return drafts.some(function (d, i) {
			return !st.rows[i] || d.label !== st.rows[i].label || d.topic !== st.rows[i].topic;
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
			card.className = "card" + (i === selected ? " is-selected" : "");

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
			var del = document.createElement("button");
			del.type = "button"; del.className = "del"; del.textContent = "×";
			del.setAttribute("aria-label", (i + 1) + "段目を削除");
			del.addEventListener("click", function () {
				confirming = i;
				renderRows();
			});
			r1.appendChild(label); r1.appendChild(del);

			var topic = document.createElement("textarea");
			topic.className = "topic"; topic.value = drafts[i].topic; topic.rows = 1;
			topic.placeholder = "今の話題"; topic.autocomplete = "off";
			topic.setAttribute("aria-label", (i + 1) + "段目の話題");
			topic.addEventListener("focus", function () { select(i); });
			topic.addEventListener("input", function () { drafts[i].topic = topic.value; fit(topic); renderApply(); });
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

	$("applyRows").addEventListener("click", function () {
		st.rows = drafts.map(function (d) { return { label: d.label, topic: d.topic }; });
		commit(); renderApply();
	});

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

	[0, 1, 2].forEach(function (i) {
		var el = $("rowColor" + i);
		el.value = st.style.rowColors[i];
		el.addEventListener("input", function () { st.style.rowColors[i] = el.value; commit(); });
	});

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
