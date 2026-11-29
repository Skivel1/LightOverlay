var initDone = true;
function Main() {}
function UpdatePB() {}
function UpdateChampionData() { loadAdminChamps(); populate(); }

/* ---- Catálogo de Paletas de Worlds (2011 - 2025) ---- */
var WORLDS_CATALOG = [
    { id: "fnatic-2011", name: "Fnatic (2011)", desc: "Naranja vibrante, negro carbón y oro clásico", primary: "#FF5900", accent: "#E5C158", bg: "#0B0908", ink: "#F5F2EB" },
    { id: "tpa-2012", name: "Taipei Assassins (2012)", desc: "Rojo carmesí, blanco puro y acero oscuro", primary: "#C8102E", accent: "#F2F4F8", bg: "#090A0D", ink: "#F4F6FA" },
    { id: "skt-2013", name: "SKT T1 (2013)", desc: "Rojo intenso, amarillo dorado y obsidiana", primary: "#D9232E", accent: "#F4B41A", bg: "#0B0808", ink: "#FAF4E8" },
    { id: "ssw-2014", name: "Samsung White (2014)", desc: "Azul real, blanco platino y azul noche", primary: "#1E6FD9", accent: "#E8EEF7", bg: "#070A10", ink: "#F2F6FC" },
    { id: "skt-2015", name: "SKT T1 (2015)", desc: "Rojo imperial, oro antiguo y tinta oscura", primary: "#C8102E", accent: "#C9A227", bg: "#0A0709", ink: "#F3EAD9" },
    { id: "skt-2016", name: "SKT T1 (2016)", desc: "Granate real, oro brillante y sombra cálida", primary: "#B81D24", accent: "#E5B94C", bg: "#090608", ink: "#F7EFE2" },
    { id: "ssg-2017", name: "Samsung Galaxy (2017)", desc: "Azul celestial, oro mítico y azul abisal", primary: "#2A7DE1", accent: "#D4AF37", bg: "#060911", ink: "#F0F4FA" },
    { id: "ig-2018", name: "Invictus Gaming (2018)", desc: "Blanco angelical, plata tinta y negro puro", primary: "#8C96A6", accent: "#F2F4F8", bg: "#050608", ink: "#F5F7FA" },
    { id: "fpx-2019", name: "FunPlus Phoenix (2019)", desc: "Naranja fénix, oro ígneo y ceniza oscura", primary: "#E63900", accent: "#FFB800", bg: "#0C0705", ink: "#FFF5EB" },
    { id: "dwg-2020", name: "DAMWON Gaming (2020)", desc: "Turquesa olímpico, celeste divino y pizarra", primary: "#00A896", accent: "#9BE7FF", bg: "#050B0D", ink: "#EFF9FA" },
    { id: "edg-2021", name: "EDward Gaming (2021)", desc: "Negro caballero, plata dorado y acento carmesí", primary: "#D92B3A", accent: "#C5A059", bg: "#060608", ink: "#F2EFE9" },
    { id: "drx-2022", name: "DRX (2022)", desc: "Azul zafiro eléctrico, blanco luz y azul profundo", primary: "#1A6BFF", accent: "#E6EEFF", bg: "#050914", ink: "#F4F8FF" },
    { id: "t1-2023", name: "T1 (2023)", desc: "Carmesí ascendido, oro divino y mármol oscuro", primary: "#C8102E", accent: "#D9B15F", bg: "#090608", ink: "#F8F1E5" },
    { id: "t1-2024", name: "T1 (2024)", desc: "Rojo corona, oro champán y terciopelo negro", primary: "#B5172C", accent: "#E2C275", bg: "#080607", ink: "#FAF4E8" },
    { id: "t1-2025", name: "T1 (2025)", desc: "Carmesí dinastía, oro radiante y ébano", primary: "#D41432", accent: "#F0C869", bg: "#080507", ink: "#FCF6EA" }
];

function adminData() {
    return (typeof _S !== "undefined" && _S.lolChampSelect && _S.lolChampSelect.admin) || {};
}
function plain(v) {
    return (v == null ? "" : String(v)).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

var inputs = Array.prototype.slice.call(document.querySelectorAll("[data-k]"));
var inputByKey = {};
inputs.forEach(function (inp) { inputByKey[inp.dataset.k] = inp; });

function sendField(key, val) {
    var inp = inputByKey[key];
    if (inp && inp.value !== String(val)) inp.value = String(val);
    var path = "lolChampSelect/admin/" + key;
    if (typeof UpdatePath === "function" && inp) UpdatePath(inp, path, String(val));
    if (typeof SendMessage === "function") SendMessage("Update", String(val), path);
    if (key === "themePalette") updateThemePreview(val);
    if (key === "leftFearless" || key === "rightFearless") renderFearlessChips(key);
}

/* ---- Inicializar selector de Temas Worlds ---- */
var themeSelect = document.getElementById("themeSelect");
WORLDS_CATALOG.forEach(function (t) {
    var opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = t.name + " — " + t.desc;
    themeSelect.appendChild(opt);
});
themeSelect.value = "skt-2015";

function updateThemePreview(id) {
    var t = WORLDS_CATALOG.find(function (item) { return item.id === id; }) || WORLDS_CATALOG[4];
    document.getElementById("swPrimary").style.background = t.primary;
    document.getElementById("swAccent").style.background = t.accent;
    document.getElementById("swBg").style.background = t.bg;
    document.getElementById("swInk").style.background = t.ink;
    document.getElementById("swTitle").textContent = t.name;
    document.getElementById("swDesc").textContent = t.desc;

    if (!plain(inputByKey.leftTeamColor.value)) document.getElementById("pickerLeft").value = t.primary;
    if (!plain(inputByKey.rightTeamColor.value)) document.getElementById("pickerRight").value = t.accent;
}
updateThemePreview("skt-2015");

/* ---- Sincronización de color pickers ---- */
function bindColorPicker(pickerId, hexId, key) {
    var picker = document.getElementById(pickerId);
    var hex = document.getElementById(hexId);
    picker.addEventListener("input", function () {
        hex.value = picker.value;
        sendField(key, picker.value);
    });
    hex.addEventListener("input", function () {
        if (/^#[0-9a-fA-F]{6}$/.test(hex.value.trim())) picker.value = hex.value.trim();
    });
}
bindColorPicker("pickerLeft", "hexLeft", "leftTeamColor");
bindColorPicker("pickerRight", "hexRight", "rightTeamColor");

/* ---- Botones de acción rápida ---- */
document.querySelectorAll("[data-add-score]").forEach(function (btn) {
    btn.addEventListener("click", function () {
        var key = btn.dataset.addScore;
        var cur = parseInt(inputByKey[key].value, 10) || 0;
        sendField(key, cur + 1);
    });
});

document.getElementById("btnResetScores").addEventListener("click", function () {
    sendField("leftTeamScore", 0);
    sendField("rightTeamScore", 0);
});

document.getElementById("btnClearFearless").addEventListener("click", function () {
    sendField("leftFearless", "");
    sendField("rightFearless", "");
});

document.getElementById("btnSwap").addEventListener("click", function () {
    var pairs = [
        ["leftTeamName", "rightTeamName"],
        ["leftTeamIcon", "rightTeamIcon"],
        ["leftTeamColor", "rightTeamColor"],
        ["leftTeamScore", "rightTeamScore"],
        ["leftPickBanner", "rightPickBanner"],
        ["leftFearless", "rightFearless"]
    ];
    pairs.forEach(function (p) {
        var vL = inputByKey[p[0]].value;
        var vR = inputByKey[p[1]].value;
        sendField(p[0], vR);
        sendField(p[1], vL);
    });
    updateThemePreview(themeSelect.value);
});

/* ---- Buscador visual de Campeones para Fearless ---- */
var adminChamps = [], adminChampsVersion = "";

async function loadAdminChamps() {
    var a = adminData();
    var version = plain(a.version);
    if (!version && adminChampsVersion && adminChamps.length) return;
    if (!version) {
        try {
            var r = await fetch("https://ddragon.leagueoflegends.com/api/versions.json");
            var v = await r.json();
            if (Array.isArray(v) && v.length) version = v[0];
        } catch (e) {}
    }
    if (!version || (version === adminChampsVersion && adminChamps.length)) return;
    try {
        var res = await fetch("/assets/cdragon/" + version + "/data/en_US/champion.json");
        var out = await res.json();
        adminChamps = Object.keys(out.data || {}).map(function (k) { return out.data[k]; })
            .sort(function (x, y) { return x.name.localeCompare(y.name); });
        adminChampsVersion = version;
        renderFearlessChips("leftFearless");
        renderFearlessChips("rightFearless");
    } catch (e) {}
}

function tileUrl(id) {
    var fixed = id === "Fiddlesticks" ? "FiddleSticks" : id;
    return "/assets/cdragon/img/champion/tiles/" + fixed + "_0.jpg";
}

function findChampObj(q) {
    var n = q.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!n) return null;
    for (var i = 0; i < adminChamps.length; i++) {
        var c = adminChamps[i];
        if (c.id.toLowerCase() === n || c.name.toLowerCase().replace(/[^a-z0-9]/g, "") === n) return c;
    }
    return null;
}

function parseFearlessList(key) {
    return plain(inputByKey[key].value).split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
}

function renderFearlessChips(key) {
    var box = document.getElementById("chips-" + key);
    if (!box) return;
    var list = parseFearlessList(key);
    box.innerHTML = "";
    list.forEach(function (name, idx) {
        var c = findChampObj(name);
        var chip = document.createElement("div");
        chip.className = "fl-chip";
        chip.title = "Clic para quitar";
        if (c) {
            var img = document.createElement("img");
            img.src = tileUrl(c.id);
            chip.appendChild(img);
        }
        var label = document.createTextNode(c ? c.name : name);
        chip.appendChild(label);
        var x = document.createElement("span");
        x.textContent = "×";
        chip.appendChild(x);

        chip.addEventListener("click", function () {
            var updated = parseFearlessList(key).filter(function (_, i) { return i !== idx; });
            sendField(key, updated.join(", "));
        });
        box.appendChild(chip);
    });
}

document.querySelectorAll(".fl-search").forEach(function (searchInp) {
    var key = searchInp.dataset.target;
    var resBox = document.getElementById("res-" + key);

    searchInp.addEventListener("input", function () {
        var q = searchInp.value.trim().toLowerCase();
        resBox.innerHTML = "";
        if (!q || !adminChamps.length) { resBox.classList.remove("open"); return; }

        var matches = adminChamps.filter(function (c) {
            return c.name.toLowerCase().indexOf(q) !== -1 || c.id.toLowerCase().indexOf(q) !== -1;
        }).slice(0, 12);

        if (!matches.length) { resBox.classList.remove("open"); return; }

        matches.forEach(function (c) {
            var item = document.createElement("div");
            item.className = "fl-item";
            var img = document.createElement("img");
            img.src = tileUrl(c.id);
            item.appendChild(img);
            item.appendChild(document.createTextNode(c.name));
            item.addEventListener("click", function () {
                var current = parseFearlessList(key);
                var exists = current.some(function (n) {
                    var found = findChampObj(n);
                    return (found && found.id === c.id) || n.toLowerCase() === c.name.toLowerCase();
                });
                if (!exists) {
                    current.push(c.name);
                    sendField(key, current.join(", "));
                }
                searchInp.value = "";
                resBox.classList.remove("open");
            });
            resBox.appendChild(item);
        });
        resBox.classList.add("open");
    });

    document.addEventListener("click", function (ev) {
        if (!searchInp.contains(ev.target) && !resBox.contains(ev.target)) resBox.classList.remove("open");
    });
});

/* ---- Populate y envío con debounce ---- */
function populate() {
    var a = adminData();
    document.getElementById("status").textContent = "conectado";
    inputs.forEach(function (inp) {
        if (document.activeElement === inp) return;
        var v = plain(a[inp.dataset.k]);
        if (inp.dataset.k === "themePalette" && !v) v = "skt-2015";
        if (inp.dataset.k === "bestOf" && !v) v = "3";
        if (inp.value !== v) {
            inp.value = v;
            if (inp.dataset.k === "themePalette") updateThemePreview(v);
            if (inp.dataset.k === "leftFearless" || inp.dataset.k === "rightFearless") renderFearlessChips(inp.dataset.k);
            if (inp.dataset.k === "leftTeamColor" && /^#[0-9a-fA-F]{6}$/.test(v)) document.getElementById("pickerLeft").value = v;
            if (inp.dataset.k === "rightTeamColor" && /^#[0-9a-fA-F]{6}$/.test(v)) document.getElementById("pickerRight").value = v;
        }
    });
}

inputs.forEach(function (inp) {
    var timer = null;
    var evt = inp.tagName === "SELECT" ? "change" : "input";
    inp.addEventListener(evt, function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
            sendField(inp.dataset.k, inp.value);
        }, inp.tagName === "SELECT" ? 0 : 200);
    });
});

loadAdminChamps();