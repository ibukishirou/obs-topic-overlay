var STORE_KEY = "topic-overlay.v1";
var DEFAULT_STATE = {
	topic: "",
	visible: true,
	label: "話題",
	presets: ["おはよう挨拶募集中", "初見さん質問タイム"],
	style: {
		theme: "cool",
		font: "zen-maru",
		fontSize: 44,
		textColor: "#ffffff",
		labelColor: "#ffd166",
		bgColor: "#111111",
		bgOpacity: 72,
		radius: 18,
		align: "center"
	}
};
function loadState() {
	var st = JSON.parse(JSON.stringify(DEFAULT_STATE));
	try {
		var raw = localStorage.getItem(STORE_KEY);
		if (raw) {
			var saved = JSON.parse(raw);
			for (var k in saved) {
				if (k === "style") {
					for (var s in saved.style) st.style[s] = saved.style[s];
				} else {
					st[k] = saved[k];
				}
			}
		}
	} catch (e) { /* ignore */ }
	return st;
}
function saveState(st) {
	try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) { /* ignore */ }
}
