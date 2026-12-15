var STORE_KEY = "topic-overlay.v1";
var ROW_COLORS = ["#c41e3a", "#111111", "#e07b1f"];
var DEFAULT_STATE = {
	rows: [{ label: "話題", topic: "" }],
	presets: ["おはよう挨拶募集中", "初見さん質問タイム"],
	fixedComments: [],
	style: {
		theme: "cool",
		font: "zen-maru",
		fontSize: 44,
		align: "left",
		rowColors: ROW_COLORS.slice(),
		textColor: "#ffffff",
		labelColor: "#ffd166"
	}
};
function loadState() {
	var st = JSON.parse(JSON.stringify(DEFAULT_STATE));
	try {
		var raw = localStorage.getItem(STORE_KEY);
		if (raw) {
			var saved = JSON.parse(raw);
			if (Array.isArray(saved.rows)) {
				st.rows = saved.rows.slice(0, 3).map(function (r) {
					return { label: String(r.label || ""), topic: String(r.topic || "") };
				});
				if (!st.rows.length) st.rows = [{ label: "話題", topic: "" }];
			} else if ("topic" in saved || "label" in saved) {
				// 旧形式（1段）からの移行
				st.rows = [{ label: String(saved.label != null ? saved.label : "話題"), topic: String(saved.topic || "") }];
				if (saved.style) saved.style.align = "left";
			}
			if (Array.isArray(saved.presets)) st.presets = saved.presets.slice();
			if (Array.isArray(saved.fixedComments)) st.fixedComments = saved.fixedComments.map(String);
			if (saved.style) {
				for (var s in saved.style) {
					if (s in st.style) st.style[s] = saved.style[s];
				}
			}
			if (!Array.isArray(st.style.rowColors)) st.style.rowColors = ROW_COLORS.slice();
			while (st.style.rowColors.length < 3) st.style.rowColors.push(ROW_COLORS[st.style.rowColors.length]);
		}
	} catch (e) { /* ignore */ }
	return st;
}
function saveState(st) {
	try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
}
