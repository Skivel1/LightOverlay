/* Draft overlay (1920x1080). Usa el socket y el estado de state.js.
   URL: draft.html?token=<view>   (opcional: &bg=none para fondo transparente) */

var initDone = true;
function Main() {}
function UpdatePB() { render(); }
function UpdateChampionData() { loadChamps(); render(); }

if (new URLSearchParams(location.search).get("bg") === "none")
    document.body.classList.add("nobg");

/* ---- Paletas de Campeones de Worlds (2011 - 2025) ---- */
var WORLDS_THEMES = {
    "fnatic-2011": {
        primary: "#FF5900", primaryBright: "#FF8533", primaryDeep: "#7A2800",
        accent: "#E5C158", accentLight: "#FFE48F", ink: "#F5F2EB",
        bg: "#0B0908", bg2: "#16110D", bg3: "#211912",
        line: "rgba(255, 89, 0, .48)", glow1: "rgba(255, 89, 0, .25)", glow2: "rgba(229, 193, 88, .15)",
        chipInk: "#170B02", left: "#FF5900", right: "#E5C158"
    },
    "tpa-2012": {
        primary: "#C8102E", primaryBright: "#FF3B53", primaryDeep: "#6E0919",
        accent: "#F2F4F8", accentLight: "#FFFFFF", ink: "#F4F6FA",
        bg: "#090A0D", bg2: "#141116", bg3: "#1E171F",
        line: "rgba(242, 244, 248, .42)", glow1: "rgba(200, 16, 46, .26)", glow2: "rgba(242, 244, 248, .14)",
        chipInk: "#120609", left: "#C8102E", right: "#E2E6F0"
    },
    "skt-2013": {
        primary: "#D9232E", primaryBright: "#FF4752", primaryDeep: "#780E15",
        accent: "#F4B41A", accentLight: "#FFE07D", ink: "#FAF4E8",
        bg: "#0B0808", bg2: "#170F0F", bg3: "#241515",
        line: "rgba(244, 180, 26, .48)", glow1: "rgba(217, 35, 46, .26)", glow2: "rgba(244, 180, 26, .16)",
        chipInk: "#1C1002", left: "#D9232E", right: "#F4B41A"
    },
    "ssw-2014": {
        primary: "#1E6FD9", primaryBright: "#4D9BFF", primaryDeep: "#0D356E",
        accent: "#E8EEF7", accentLight: "#FFFFFF", ink: "#F2F6FC",
        bg: "#070A10", bg2: "#0E1522", bg3: "#152033",
        line: "rgba(110, 168, 254, .45)", glow1: "rgba(30, 111, 217, .26)", glow2: "rgba(232, 238, 247, .14)",
        chipInk: "#071326", left: "#2B7FFF", right: "#DCE6F5"
    },
    "skt-2015": {
        primary: "#C8102E", primaryBright: "#E8263C", primaryDeep: "#7A0A1B",
        accent: "#C9A227", accentLight: "#F0D68A", ink: "#F3EAD9",
        bg: "#0A0709", bg2: "#140A0D", bg3: "#1A0C10",
        line: "rgba(201, 162, 39, .45)", glow1: "rgba(200, 16, 46, .24)", glow2: "rgba(201, 162, 39, .14)",
        chipInk: "#1A0F05", left: "#C8102E", right: "#C9A227"
    },
    "skt-2016": {
        primary: "#B81D24", primaryBright: "#EB343D", primaryDeep: "#630B10",
        accent: "#E5B94C", accentLight: "#FFE38E", ink: "#F7EFE2",
        bg: "#090608", bg2: "#150B0E", bg3: "#211015",
        line: "rgba(229, 185, 76, .48)", glow1: "rgba(184, 29, 36, .25)", glow2: "rgba(229, 185, 76, .16)",
        chipInk: "#1C1104", left: "#C8232C", right: "#E5B94C"
    },
    "ssg-2017": {
        primary: "#2A7DE1", primaryBright: "#5EA6FF", primaryDeep: "#12386B",
        accent: "#D4AF37", accentLight: "#F7DC79", ink: "#F0F4FA",
        bg: "#060911", bg2: "#0C1324", bg3: "#131D36",
        line: "rgba(212, 175, 55, .45)", glow1: "rgba(42, 125, 225, .25)", glow2: "rgba(212, 175, 55, .15)",
        chipInk: "#091326", left: "#2A7DE1", right: "#D4AF37"
    },
    "ig-2018": {
        primary: "#8C96A6", primaryBright: "#C4CDD9", primaryDeep: "#2B3038",
        accent: "#F2F4F8", accentLight: "#FFFFFF", ink: "#F5F7FA",
        bg: "#050608", bg2: "#0E1014", bg3: "#171A21",
        line: "rgba(242, 244, 248, .38)", glow1: "rgba(140, 150, 166, .20)", glow2: "rgba(242, 244, 248, .12)",
        chipInk: "#0A0C10", left: "#DCE2EC", right: "#7B8594"
    },
    "fpx-2019": {
        primary: "#E63900", primaryBright: "#FF622E", primaryDeep: "#7A1D00",
        accent: "#FFB800", accentLight: "#FFE074", ink: "#FFF5EB",
        bg: "#0C0705", bg2: "#1A0D08", bg3: "#26130B",
        line: "rgba(255, 184, 0, .48)", glow1: "rgba(230, 57, 0, .28)", glow2: "rgba(255, 184, 0, .16)",
        chipInk: "#1F0C02", left: "#E63900", right: "#FFB800"
    },
    "dwg-2020": {
        primary: "#00A896", primaryBright: "#2CE6D1", primaryDeep: "#054D45",
        accent: "#9BE7FF", accentLight: "#D6F5FF", ink: "#EFF9FA",
        bg: "#050B0D", bg2: "#0A171B", bg3: "#102329",
        line: "rgba(44, 230, 209, .42)", glow1: "rgba(0, 168, 150, .24)", glow2: "rgba(155, 231, 255, .14)",
        chipInk: "#041C19", left: "#00BFA9", right: "#8CE0FF"
    },
    "edg-2021": {
        primary: "#1C1F26", primaryBright: "#D92B3A", primaryDeep: "#4A1016",
        accent: "#C5A059", accentLight: "#EED08E", ink: "#F2EFE9",
        bg: "#060608", bg2: "#101014", bg3: "#1A181E",
        line: "rgba(197, 160, 89, .45)", glow1: "rgba(217, 43, 58, .22)", glow2: "rgba(197, 160, 89, .15)",
        chipInk: "#141008", left: "#D92B3A", right: "#C5A059"
    },
    "drx-2022": {
        primary: "#1A6BFF", primaryBright: "#5496FF", primaryDeep: "#0B327A",
        accent: "#E6EEFF", accentLight: "#FFFFFF", ink: "#F4F8FF",
        bg: "#050914", bg2: "#0B1329", bg3: "#121E3D",
        line: "rgba(84, 150, 255, .48)", glow1: "rgba(26, 107, 255, .28)", glow2: "rgba(230, 238, 255, .15)",
        chipInk: "#061433", left: "#2979FF", right: "#DCE8FF"
    },
    "t1-2023": {
        primary: "#C8102E", primaryBright: "#FF3352", primaryDeep: "#73091A",
        accent: "#D9B15F", accentLight: "#F7DF9E", ink: "#F8F1E5",
        bg: "#090608", bg2: "#150B0F", bg3: "#211117",
        line: "rgba(217, 177, 95, .48)", glow1: "rgba(200, 16, 46, .25)", glow2: "rgba(217, 177, 95, .16)",
        chipInk: "#1A1004", left: "#D61A38", right: "#D9B15F"
    },
    "t1-2024": {
        primary: "#B5172C", primaryBright: "#E82E47", primaryDeep: "#630B17",
        accent: "#E2C275", accentLight: "#FFF0BA", ink: "#FAF4E8",
        bg: "#080607", bg2: "#140B0E", bg3: "#1F1015",
        line: "rgba(226, 194, 117, .50)", glow1: "rgba(181, 23, 44, .26)", glow2: "rgba(226, 194, 117, .17)",
        chipInk: "#1A1104", left: "#C81D34", right: "#E2C275"
    },
    "t1-2025": {
        primary: "#D41432", primaryBright: "#FF3856", primaryDeep: "#75091A",
        accent: "#F0C869", accentLight: "#FFF0B3", ink: "#FCF6EA",
        bg: "#080507", bg2: "#160A0E", bg3: "#240F16",
        line: "rgba(240, 200, 105, .52)", glow1: "rgba(212, 20, 50, .28)", glow2: "rgba(240, 200, 105, .18)",
        chipInk: "#1C1102", left: "#E01938", right: "#F0C869"
    }
};

var lastThemeKey = "";
function applyTheme(admin) {
    var key = plain(admin.themePalette) || "skt-2015";
    var t = WORLDS_THEMES[key] || WORLDS_THEMES["skt-2015"];
    var root = document.documentElement.style;

    if (lastThemeKey !== key) {
        lastThemeKey = key;
        root.setProperty("--theme-primary", t.primary);
        root.setProperty("--theme-primary-bright", t.primaryBright);
        root.setProperty("--theme-primary-deep", t.primaryDeep);
        root.setProperty("--theme-accent", t.accent);
        root.setProperty("--theme-accent-light", t.accentLight);
        root.setProperty("--theme-ink", t.ink);
        root.setProperty("--theme-bg", t.bg);
        root.setProperty("--theme-bg-2", t.bg2);
        root.setProperty("--theme-bg-3", t.bg3);
        root.setProperty("--theme-line", t.line);
        root.setProperty("--theme-glow-1", t.glow1);
        root.setProperty("--theme-glow-2", t.glow2);
        root.setProperty("--theme-chip-ink", t.chipInk);
    }

    var leftColor = plain(admin.leftTeamColor) || t.left;
    var rightColor = plain(admin.rightTeamColor) || t.right;
    root.setProperty("--left", leftColor);
    root.setProperty("--right", rightColor);
}

var FX_LOCK_MS = 1400, FX_STAMP_MS = 1200;

var championsById = {}, championsByIndex = [], loadedVersion = "";
var picks = { 1: [], 2: [] }, strips = { 1: [], 2: [] }, bans = { 1: [], 2: [] }, fearless = { 1: [], 2: [] };
var lastLocked = {}, lastBanned = {}, fxReady = false;
var timerKey = null, timerAt = 0, timerLeft = 0, lastLabel = "";
var pipCount = { 1: -1, 2: -1 };

/* ---- Sonido de inicio ---- */
var INTRO_AUDIO = "LCK_Select.mp3";
var INTRO_VOLUME = 1;

var hadSession = false;
var introAudio = null;

function SetupIntroAudio() {
    var q = new URLSearchParams(location.search);
    var file = q.get("audio") || INTRO_AUDIO;
    var vol = parseFloat(q.get("volume"));
    if (isNaN(vol)) vol = INTRO_VOLUME;
    if (file === "off") return;

    introAudio = new Audio("assets/media/" + encodeURIComponent(file));
    introAudio.preload = "auto";
    introAudio.volume = Math.max(0, Math.min(1, vol));
}

function PlayIntroSound() {
    if (!introAudio) SetupIntroAudio();
    if (!introAudio) return;
    try {
        introAudio.currentTime = 0;
        var p = introAudio.play();
        if (p && p.catch) p.catch(function (err) { console.warn("No se pudo reproducir el audio de inicio:", err); });
    } catch (err) {
        console.warn("No se pudo reproducir el audio de inicio:", err);
    }
}

function $(id) { return document.getElementById(id); }
function el(tag, cls, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
}

/* ---- escritura al DOM solo si cambia ---- */
function txt(e, v) { v = v == null ? "" : String(v); if (e._t !== v) { e._t = v; e.textContent = v; } }
function bg(e, url) { var v = url ? "url(\"" + url + "\")" : ""; if (e._b !== v) { e._b = v; e.style.backgroundImage = v; } }
function cls(e, name, on) { on = !!on; var k = "_c_" + name; if (e[k] !== on) { e[k] = on; e.classList.toggle(name, on); } }
function attr(e, name, v) { if (e["_a_" + name] !== v) { e["_a_" + name] = v; if (v) e.setAttribute(name, v); else e.removeAttribute(name); } }

function plain(v) { return (v == null ? "" : String(v)).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim(); }

/* ---- datos de campeones ---- */
async function loadChamps() {
    var admin = (typeof _S !== "undefined" && _S.lolChampSelect && _S.lolChampSelect.admin) || {};
    var version = plain(admin.version);
    if (!version && loadedVersion && championsByIndex.length) return;
    if (!version) {
        try {
            var r = await fetch("https://ddragon.leagueoflegends.com/api/versions.json");
            var v = await r.json();
            if (Array.isArray(v) && v.length) version = v[0];
        } catch (e) { console.warn("No se pudo obtener la version de ddragon", e); }
    }
    if (!version) { setTimeout(loadChamps, 5000); return; }
    if (version === loadedVersion && championsByIndex.length) return;
    try {
        var res = await fetch("/assets/cdragon/" + version + "/data/en_US/champion.json");
        var out = await res.json();
        championsById = {}; championsByIndex = [];
        Object.keys(out.data || {}).forEach(function (k) {
            var c = out.data[k];
            championsById[c.key] = c;
            championsByIndex.push(c);
        });
        loadedVersion = version;
        preload();
        render();
    } catch (e) { console.warn("Error cargando champion.json", e); setTimeout(loadChamps, 5000); }
}
function preload() {
    var i = 0;
    (function next() {
        if (i >= championsByIndex.length) return;
        var im = new Image(), id = championsByIndex[i++].id;
        im.onload = im.onerror = next;
        im.src = splashUrl(id);
        new Image().src = tileUrl(id);
    })();
}
function fixId(id) { return id === "Fiddlesticks" ? "FiddleSticks" : id; }
function splashUrl(id) { return "/assets/cdragon/img/champion/centered/" + fixId(id) + "_0.jpg"; }
function tileUrl(id) { return "/assets/cdragon/img/champion/tiles/" + fixId(id) + "_0.jpg"; }

function findChamp(name) {
    var n = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!n) return null;
    for (var i = 0; i < championsByIndex.length; i++) {
        var c = championsByIndex[i];
        if (c.id.toLowerCase() === n || c.name.toLowerCase().replace(/[^a-z0-9]/g, "") === n || c.key === n) return c;
    }
    return null;
}

/* ---- construccion del DOM ---- */
function build() {
    [1, 2].forEach(function (t) {
        var pc = $(t === 1 ? "picksL" : "picksR"), sc = $(t === 1 ? "stripsL" : "stripsR");
        for (var i = 0; i < 5; i++) {
            var card = el("div", "card empty", pc);
            var banner = el("div", "banner", card);
            var tag = el("div", "tag", card), classTag = el("div", "class-tag", card), role = el("div", "role", card), player = el("div", "player", card);
            picks[t].push({ card: card, banner: banner, tag: tag, classTag: classTag, role: role, player: player });

            var strip = el("div", "strip empty", sc);
            el("div", "bar", strip);
            strips[t].push(strip);
        }

        var bc = $(t === 1 ? "bansL" : "bansR");
        [["BAN PHASE 1", 3], ["BAN PHASE 2", 2]].forEach(function (g) {
            var grp = el("div", "ban-group", bc);
            txt(el("div", "ban-label", grp), g[0]);
            for (var b = 0; b < g[1]; b++) {
                var ban = el("div", "ban empty", grp);
                el("div", "no", ban);
                bans[t].push(ban);
            }
        });

        var grid = $(t === 1 ? "fearlessL" : "fearlessR").querySelector(".fearless-grid");
        for (var f = 0; f < 10; f++) { var fl = el("div", "fl", grid); fl.style.display = "none"; fearless[t].push(fl); }
    });
}

/* ---- ayudas de la sesion ---- */
function allActions(cs) {
    var out = [];
    (cs.actions || []).forEach(function (grp) { (grp || []).forEach(function (a) { if (a) out.push(a); }); });
    return out;
}
function summonerName(id, cell) {
    var map = typeof _S !== "undefined" && _S.lolChampSelect && _S.lolChampSelect.summoners;
    var s = map && id && map[id];
    return (s && (s.gameName || s.displayName)) || ("Summoner " + (cell + 1));
}
function fx(e, name, ms) { cls(e, name, false); void e.offsetWidth; cls(e, name, true); setTimeout(function () { cls(e, name, false); }, ms); }

function phaseLabel(cs, actions) {
    var tp = cs.timer ? cs.timer.phase : "";
    if (tp === "FINALIZATION" || tp === "GAME_STARTING") return "DRAFT COMPLETE";
    if (tp === "PLANNING") return "PLANNING";
    if (tp === "BAN_PICK") {
        var cur = null;
        for (var i = actions.length - 1; i >= 0; i--) if (actions[i].isInProgress) { cur = actions[i]; break; }
        if (!cur) return lastLabel;
        var doneOfType = actions.filter(function (a) { return a.type === cur.type && a.completed; }).length;
        var totalOfType = actions.filter(function (a) { return a.type === cur.type; }).length;
        if (cur.type === "ban")
            return cs.hasSimultaneousBans || totalOfType <= 6 ? (cs.hasSimultaneousBans ? "BAN PHASE" : "BAN PHASE 1") : (doneOfType < 6 ? "BAN PHASE 1" : "BAN PHASE 2");
        return cs.hasSimultaneousPicks ? "PICK PHASE" : (doneOfType < 6 ? "PICK PHASE 1" : "PICK PHASE 2");
    }
    return lastLabel;
}

/* ---- render principal ---- */
function render() {
    if (!picks[1].length) return;
    var S = (typeof _S !== "undefined" && _S.lolChampSelect) || {}, admin = S.admin || {}, cs = S.session;

    applyTheme(admin);

    /* encabezado */
    txt($("nameL"), plain(admin.leftTeamName)); txt($("nameR"), plain(admin.rightTeamName));
    var lL = plain(admin.leftTeamIcon), lR = plain(admin.rightTeamIcon);
    attr($("logoL"), "src", lL ? "assets/teams/" + encodeURIComponent(lL) : "");
    attr($("logoR"), "src", lR ? "assets/teams/" + encodeURIComponent(lR) : "");
    txt($("patch"), plain(admin.patchInfo) ? plain(admin.patchInfo).toUpperCase() : "");
    pips(1, $("pipsL"), parseInt(plain(admin.leftTeamScore), 10) || 0, parseInt(plain(admin.bestOf), 10) || 3);
    pips(2, $("pipsR"), parseInt(plain(admin.rightTeamScore), 10) || 0, parseInt(plain(admin.bestOf), 10) || 3);

    /* torneo */
    var tName = plain(admin.tournamentName), tLogo = plain(admin.tournamentLogo), tEl = $("tournament");
    txt($("tournament-name"), tName);
    attr($("tournament-logo"), "src", tLogo ? "assets/teams/" + encodeURIComponent(tLogo) : "");
    cls(tEl, "on", tName || tLogo); cls(tEl, "has-logo", tLogo);

    /* fearless */
    [[1, admin.leftFearless, "fearlessL"], [2, admin.rightFearless, "fearlessR"]].forEach(function (f) {
        var names = plain(f[1]).split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var seen = {}, list = [];
        names.forEach(function (n) { var c = findChamp(n); if (c && !seen[c.id]) { seen[c.id] = 1; list.push(c); } });
        fearless[f[0]].forEach(function (slot, i) {
            var c = list[i];
            slot.style.display = c ? "" : "none";
            bg(slot, c ? tileUrl(c.id) : "");
        });
        cls($(f[2]), "on", list.length > 0);
    });

    var hasSession = !!(cs && cs.myTeam);
    cls($("stage"), "hidden", !hasSession);
    if (!hasSession) { fxReady = false; lastLabel = ""; hadSession = false; return; }

    var actions = allActions(cs);

    if (!hadSession) {
        hadSession = true;
        if (actions.filter(function (a) { return a.completed; }).length === 0) PlayIntroSound();
    }

    /* fase y temporizador */
    var label = phaseLabel(cs, actions);
    lastLabel = label;
    txt($("chip"), label);
    cls($("stage"), "complete", label === "DRAFT COMPLETE");

    var t = cs.timer || {};
    var key = t.internalNowInEpochMs + "_" + t.adjustedTimeLeftInPhase + "_" + t.phase;
    if (key !== timerKey) { timerKey = key; timerAt = Date.now(); timerLeft = t.adjustedTimeLeftInPhase || 0; }
    var remain = Math.max(0, timerLeft - (Date.now() - timerAt));
    var showTimer = !t.isInfinite && label !== "DRAFT COMPLETE" && (t.phase === "BAN_PICK" || t.phase === "PLANNING");
    cls($("timer"), "off", !showTimer);
    txt($("timer"), Math.ceil(remain / 1000));
    cls($("timer"), "urgent", showTimer && remain > 0 && remain <= 10000);

    /* equipos: team 1 = izquierda, team 2 = derecha */
    var myTeam = cs.myTeam || [], theirTeam = cs.theirTeam || [];
    if (!myTeam.length) return;
    var myId = myTeam[0].team, theirId = myId === 1 ? 2 : 1;
    var members = {}; members[myId] = myTeam; members[theirId] = theirTeam;

    var inProgress = actions.filter(function (a) { return a.isInProgress; });
    var banActs = {};
    banActs[myId] = actions.filter(function (a) { return a.type === "ban" && a.isAllyAction; });
    banActs[theirId] = actions.filter(function (a) { return a.type === "ban" && !a.isAllyAction; });

    [1, 2].forEach(function (team) {
        var bannerFile = plain(team === 1 ? admin.leftPickBanner : admin.rightPickBanner);

        for (var i = 0; i < 5; i++) {
            var m = members[team][i], p = picks[team][i], strip = strips[team][i];
            var key2 = team + "_" + i;
            if (!m) {
                cls(p.card, "empty", true); cls(strip, "empty", true);
                cls(p.card, "active", false); cls(p.card, "tentative", false); cls(strip, "tentative", false);
                txt(p.tag, ""); txt(p.classTag, ""); txt(p.player, ""); bg(p.card, ""); bg(strip, ""); lastLocked[key2] = 0;
                continue;
            }

            var act = null;
            for (var k = 0; k < inProgress.length; k++)
                if (inProgress[k].actorCellId === m.cellId && inProgress[k].type === "pick") { act = inProgress[k]; break; }
            var cid = act ? act.championId : m.championId;
            var champ = cid > 0 ? championsById[cid] : null;
            var lockedId = (!act && champ) ? m.championId : 0;

            cls(p.card, "empty", !champ); cls(strip, "empty", !champ);
            cls(p.card, "active", !!act);
            cls(p.card, "tentative", !!(act && champ)); cls(strip, "tentative", !!(act && champ));
            bg(p.card, champ ? splashUrl(champ.id) : ""); bg(strip, champ ? splashUrl(champ.id) : "");
            txt(p.tag, champ ? champ.name : "");
            txt(p.classTag, champ && Array.isArray(champ.tags) ? champ.tags.join(" / ") : "");
            txt(p.player, summonerName(m.summonerId, m.cellId));

            /* rol */
            var custom = admin.positions && admin.positions[team] && admin.positions[team][i];
            var pos = (custom && custom !== "auto") ? custom : (m.assignedPosition || "fill");
            bg(p.role, "assets/roles/role-" + pos + ".png");

            /* banner mientras se elige */
            var showBanner = !!(act && !champ && bannerFile);
            bg(p.banner, showBanner ? "assets/champselectbanner/" + encodeURIComponent(bannerFile) : "");
            cls(p.card, "has-banner", showBanner);

            /* animacion de confirmacion */
            if (fxReady && lockedId && lastLocked[key2] !== lockedId) {
                fx(p.card, "lock", FX_LOCK_MS); fx(strip, "lock", FX_LOCK_MS); fx(strip, "reveal", 800);
            }
            lastLocked[key2] = lockedId;
        }

        /* bans */
        var acts = banActs[team] || [];
        bans[team].forEach(function (b, idx) {
            var a = acts[idx], cid2 = a ? a.championId : 0, c = cid2 > 0 ? championsById[cid2] : null;
            var done = !!(a && a.completed && c), key3 = team + "_" + idx;
            cls(b, "empty", !c); cls(b, "done", done); cls(b, "active", !!(a && a.isInProgress));
            bg(b, c ? tileUrl(c.id) : "");
            var banned = done ? cid2 : 0;
            if (fxReady && banned && lastBanned[key3] !== banned) fx(b, "stamp", FX_STAMP_MS);
            lastBanned[key3] = banned;
        });
    });

    fxReady = true;
}

function pips(team, box, wins, total) {
    if (pipCount[team] !== total) {
        pipCount[team] = total; box.innerHTML = "";
        for (var i = 0; i < total; i++) el("div", "pip", box);
    }
    for (var j = 0; j < box.children.length; j++) cls(box.children[j], "won", j < wins);
}

build();
loadChamps();
SetupIntroAudio();
setInterval(render, 200);