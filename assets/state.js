var STORE_KEY = "topic-overlay.v1";
var FIXED_KEY = "topic-overlay.fixed.v1"; // 固定コメントはviewに影響しないよう別キー
var ROW_COLORS = ["#c41e3a", "#111111", "#e07b1f"];
var COLOR_PRESETS = [
	{ id: "red", name: "赤", colors: ["#c41e3a", "#111111", "#e07b1f"] },
	{ id: "blue", name: "青", colors: ["#1d4ed8", "#0b1e3a", "#0891b2"] },
	{ id: "green", name: "緑", colors: ["#15803d", "#052e16", "#65a30d"] },
	{ id: "purple", name: "紫", colors: ["#7c3aed", "#1e1b4b", "#db2777"] },
	{ id: "pink", name: "ピンク", colors: ["#ec4899", "#500724", "#f59e0b"] },
	{ id: "mono", name: "モノクロ", colors: ["#111111", "#3f3f46", "#a1a1aa"] }
];
var DEFAULT_STATE = {
	rows: [{ label: "話題", topic: "" }],
	presets: ["おはよう挨拶募集中", "初見さん質問タイム"],
	style: {
		theme: "frameless",
		font: "zen-maru",
		fontSize: 44,
		align: "left",
		rowColors: ROW_COLORS.slice(),
		preset: "red",
		textColor: "#ffffff",
		labelColor: "#ffd166",
		shine: true,
		enterApply: true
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
					return { label: String(r.label || ""), topic: String(r.topic || ""), hidden: !!r.hidden };
				});
				if (!st.rows.length) st.rows = [{ label: "話題", topic: "" }];
			} else if ("topic" in saved || "label" in saved) {
				// 旧形式（1段）からの移行
				st.rows = [{ label: String(saved.label != null ? saved.label : "話題"), topic: String(saved.topic || "") }];
				if (saved.style) saved.style.align = "left";
			}
			if (Array.isArray(saved.presets)) st.presets = saved.presets.slice();
			if (saved.style) {
				for (var s in saved.style) {
					if (s in st.style) st.style[s] = saved.style[s];
				}
			}
			if (st.style.theme === "candy") st.style.theme = "framed";
			else if (st.style.theme !== "framed" && st.style.theme !== "glass") st.style.theme = "frameless";
			if (!Array.isArray(st.style.rowColors)) st.style.rowColors = ROW_COLORS.slice();
			while (st.style.rowColors.length < 3) st.style.rowColors.push(ROW_COLORS[st.style.rowColors.length]);
		}
	} catch (e) { /* ignore */ }
	return st;
}
function saveState(st) {
	try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
}

function loadFixedComments() {
	try {
		var raw = localStorage.getItem(FIXED_KEY);
		if (raw) {
			var arr = JSON.parse(raw);
			if (Array.isArray(arr)) return arr.map(String);
		}
		// 旧形式（本体state内）からの移行
		var main = localStorage.getItem(STORE_KEY);
		if (main) {
			var saved = JSON.parse(main);
			if (Array.isArray(saved.fixedComments)) return saved.fixedComments.map(String);
		}
	} catch (e) { /* noop */ }
	return [];
}
function saveFixedComments(list) {
	try { localStorage.setItem(FIXED_KEY, JSON.stringify(list)); } catch (e) { /* noop */ }
}
