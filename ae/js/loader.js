/* Écran de chargement */
            (function () {
                var el = document.getElementById("zload");
                if (!el) return;
                var $ = function (i) { return document.getElementById(i); };
                var en = false;
                try { var c0 = JSON.parse(localStorage.getItem("kofi_cfg") || "null"); en = !!c0 && c0.lang == "en"; } catch (e) {}
                var RM = false;
                try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
                var T = en
                    ? { sub: "— The Shards of Dawn —", load: "Loading…", music: "Preparing the music…", ready: "Ready!",
                        tips: ["Throw bombs, explore seven worlds and face seven bosses.",
                               "Bouncing bomb: bounces everywhere and explodes on contact with an enemy or after 4 bounces.",
                               "Ice bomb: freezes water, lava (10 s) and enemies.",
                               "Heavy bomb: breaks reinforced blocks."],
                        worlds: ["Forest of Roots", "Cave of Echoes", "Forgotten City", "Golden Savanna", "Silent Pyramid", "Rainbow Falls", "Blazing Volcano"] }
                    : { sub: "— Les Éclats de l’Aube —", load: "Chargement…", music: "Préparation de la musique…", ready: "Prêt !",
                        tips: ["Lance des bombes, explore sept mondes et affronte sept boss.",
                               "Bombe rebondissante : rebondit partout, explose au contact d’un ennemi ou après 4 rebonds.",
                               "Bombe de glace : gèle l’eau, la lave (10 s) et les ennemis.",
                               "Bombe lourde : casse les blocs renforcés."],
                        worlds: ["Forêt des Racines", "Grotte des Échos", "Cité Oubliée", "Savane Dorée", "Pyramide Silencieuse", "Cascades Arc-en-ciel", "Volcan Ardent"] };
                var ICONS = ["🌱", "🕳️", "🏛️", "🦁", "🔺", "🌈", "🌋"];
                document.documentElement.lang = en ? "en" : "fr";
                $("zlsub").textContent = T.sub;
                $("zlmsg").textContent = T.load;

                // titre lettre par lettre
                var txt = "AFRO EXPLO";
                [$("zltitle"), $("zltitleS")].forEach(function (title) {
                    for (var i = 0; i < txt.length; i++) {
                        var sp = document.createElement("span");
                        if (txt[i] == " ") { sp.className = "sp"; sp.innerHTML = "&nbsp;"; } else sp.textContent = txt[i];
                        sp.style.setProperty("--i", i);
                        sp.setAttribute("aria-hidden", "true");
                        title.appendChild(sp);
                    }
                });
                var i;
                // les 7 mondes sur la mèche
                var stopsBox = $("zlstops"), stops = [];
                for (var w = 0; w < 7; w++) {
                    var d = document.createElement("div");
                    d.className = "zl-stop";
                    d.style.left = ((w + 0.5) / 7) * 100 + "%";
                    d.innerHTML = "<i>" + ICONS[w] + "</i>";
                    stopsBox.appendChild(d);
                    stops.push(d);
                }

                // ---- progression (cible réelle + valeur affichée lissée)
                var target = 0, shown = 0, done = false, exploded = false, curW = -1;
                var fillEl = $("zlash"), sparkEl = $("zlspark"), bombEl = $("zlbomb"), pctEl = $("zlpct"),
                    msgEl = $("zlmsg"), worldEl = $("zlworld"), tipEl = $("zltip");
                function set(v, label) {
                    target = Math.max(target, Math.min(100, v));
                    if (label) msgEl.textContent = label;
                }
                var ti = Math.floor(Math.random() * T.tips.length);
                tipEl.textContent = T.tips[ti++ % T.tips.length];
                var tipTimer = setInterval(function () {
                    tipEl.style.opacity = 0;
                    setTimeout(function () { tipEl.textContent = T.tips[ti++ % T.tips.length]; tipEl.style.opacity = 1; }, 280);
                }, 3400);
                function showWorld(i) {
                    worldEl.style.opacity = 0;
                    setTimeout(function () { worldEl.textContent = ICONS[i] + "  " + T.worlds[i]; worldEl.style.opacity = 1; }, 150);
                }

                // ---- canvas : aube, collines, acacias, éclats, braises, étincelles
                var cv = $("zlcv"), cx = cv.getContext("2d"), W = 0, H = 0;
                function size() {
                    var dpr = 0.75; // résolution interne réduite : décor doux, rendu léger sur mobile
                    W = window.innerWidth; H = window.innerHeight;
                    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
                    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
                }
                size();
                window.addEventListener("resize", size);
                var R = Math.random;
                var shards = [], embers = [], parts = [], skyG = null, skyH = 0;
                for (i = 0; i < 18; i++) shards.push({ x: R(), y: R(), s: 6 + R() * 12, r: R() * 6.28, vr: (R() - 0.5) * 0.8, vy: 6 + R() * 14, a: 0.12 + R() * 0.28 });
                for (i = 0; i < 46; i++) embers.push({ x: R(), y: R(), r: 0.8 + R() * 2, vy: 10 + R() * 28, ph: R() * 6.28, a: 0.25 + R() * 0.5 });
                function hill(x, base, amp, f, ph) { return base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.3 + ph * 1.7) * amp * 0.45; }
                function layer(t, color, base, amp, f, speed) {
                    var ph = t * speed;
                    cx.fillStyle = color;
                    cx.beginPath(); cx.moveTo(0, H);
                    for (var x = 0; x <= W + 14; x += 14) cx.lineTo(x, H * hill(x, base, amp, f, ph) );
                    cx.lineTo(W, H); cx.closePath(); cx.fill();
                }
                function acacia(x, y, s, col) {
                    cx.fillStyle = col; cx.strokeStyle = col; cx.lineWidth = Math.max(2, s * 0.09); cx.lineCap = "round";
                    cx.beginPath(); cx.moveTo(x, y + 4); cx.quadraticCurveTo(x - s * 0.08, y - s * 0.45, x + s * 0.04, y - s * 0.8); cx.stroke();
                    cx.beginPath(); cx.moveTo(x + s * 0.03, y - s * 0.62); cx.lineTo(x - s * 0.32, y - s * 0.86); cx.stroke();
                    cx.beginPath(); cx.moveTo(x + s * 0.03, y - s * 0.7); cx.lineTo(x + s * 0.4, y - s * 0.92); cx.stroke();
                    cx.beginPath(); cx.ellipse(x + s * 0.04, y - s * 0.92, s * 0.62, s * 0.13, 0, 0, 6.283); cx.fill();
                    cx.beginPath(); cx.ellipse(x - s * 0.34, y - s * 0.9, s * 0.26, s * 0.07, -0.1, 0, 6.283); cx.fill();
                    cx.beginPath(); cx.ellipse(x + s * 0.42, y - s * 0.96, s * 0.28, s * 0.07, 0.1, 0, 6.283); cx.fill();
                }
                function burst(x, y) {
                    for (var n = 0; n < 190; n++) {
                        var a = R() * 6.283, sp = 120 + R() * 560;
                        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 160, life: 0.8 + R() * 1.1, age: 0,
                                     r: 1.6 + R() * 4, sq: R() < 0.32, rot: R() * 6.28,
                                     col: ["#fff", "#fff3b0", "#ffd23a", "#ff9a1a", "#ff5a2a"][(R() * 5) | 0] });
                    }
                }
                function drawScene(t, k) {
                    // ciel de l'aube
                    if (!skyG || skyH != H) {
                        skyH = H; skyG = cx.createLinearGradient(0, 0, 0, H);
                        skyG.addColorStop(0, "#0b0a20"); skyG.addColorStop(0.42, "#34133a"); skyG.addColorStop(0.7, "#9a3a2c"); skyG.addColorStop(1, "#ff9a1a");
                    }
                    cx.fillStyle = skyG; cx.fillRect(0, 0, W, H);
                    // le soleil se lève avec la progression
                    var sx = W * 0.5, sy = H * (1.06 - 0.3 * k), sr = Math.min(W, H) * 0.15;
                    var gl = cx.createRadialGradient(sx, sy, sr * 0.2, sx, sy, Math.max(W, H) * 0.7);
                    gl.addColorStop(0, "rgba(255,200,90," + (0.35 + 0.4 * k) + ")"); gl.addColorStop(1, "rgba(255,120,30,0)");
                    cx.fillStyle = gl; cx.fillRect(0, 0, W, H);
                    cx.save(); cx.translate(sx, sy);
                    for (var i = 0; i < 12; i++) {
                        var a = t * 0.00006 + (i * 6.283) / 12;
                        cx.fillStyle = "rgba(255,214,110," + (0.04 + 0.07 * k) + ")";
                        cx.beginPath(); cx.moveTo(0, 0);
                        cx.lineTo(Math.cos(a - 0.05) * H * 1.6, Math.sin(a - 0.05) * H * 1.6);
                        cx.lineTo(Math.cos(a + 0.05) * H * 1.6, Math.sin(a + 0.05) * H * 1.6);
                        cx.closePath(); cx.fill();
                    }
                    cx.restore();
                    var sg = cx.createRadialGradient(sx, sy, 0, sx, sy, sr);
                    sg.addColorStop(0, "#fffbe0"); sg.addColorStop(0.7, "#ffd23a"); sg.addColorStop(1, "#ff9a1a");
                    cx.fillStyle = sg; cx.beginPath(); cx.arc(sx, sy, sr, 0, 6.283); cx.fill();
                    // éclats d'aube
                    for (i = 0; i < shards.length; i++) {
                        var sh = shards[i];
                        cx.save(); cx.translate(sh.x * W, sh.y * H); cx.rotate(sh.r); cx.scale(1, 1.7);
                        cx.fillStyle = "rgba(255,226,130," + sh.a + ")"; cx.strokeStyle = "rgba(255,248,210," + sh.a * 1.6 + ")"; cx.lineWidth = 1;
                        cx.beginPath(); cx.moveTo(0, -sh.s); cx.lineTo(sh.s * 0.6, 0); cx.lineTo(0, sh.s); cx.lineTo(-sh.s * 0.6, 0); cx.closePath(); cx.fill(); cx.stroke();
                        cx.restore();
                    }
                    // collines + acacias (parallaxe)
                    layer(t, "#5a1f3c", 0.80, 0.020, 0.0045, 0.00012);
                    layer(t, "#2f0f27", 0.87, 0.018, 0.0062, 0.00018);
                    layer(t, "#14060f", 0.94, 0.014, 0.0085, 0.00024);
                    var tc = "#14060f", span = W + 240, off = t * 0.012;
                    for (i = 0; i < 4; i++) {
                        var tx = ((i * 0.31 * span + off * (1 + (i % 2) * 0.4)) % span) - 120;
                        acacia(tx, H * hill(tx, 0.94, 0.014, 0.0085, t * 0.00024) + 3, Math.min(W, H) * (0.2 + (i % 3) * 0.04), tc);
                    }
                    // braises
                    for (i = 0; i < embers.length; i++) {
                        var e = embers[i];
                        var ex = e.x * W + Math.sin(t * 0.001 + e.ph) * 14, ey = e.y * H;
                        cx.fillStyle = "rgba(255,150,40," + e.a + ")"; cx.beginPath(); cx.arc(ex, ey, e.r, 0, 6.283); cx.fill();
                    }
                }
                function step(dt) {
                    for (var i = 0; i < shards.length; i++) { var s = shards[i]; s.y -= (s.vy * dt) / H; s.r += s.vr * dt; if (s.y < -0.05) { s.y = 1.05; s.x = R(); } }
                    for (i = 0; i < embers.length; i++) { var e = embers[i]; e.y -= (e.vy * dt) / H; if (e.y < -0.02) { e.y = 1.02; e.x = R(); } }
                    for (i = parts.length - 1; i >= 0; i--) {
                        var p = parts[i]; p.age += dt;
                        if (p.age >= p.life) { parts.splice(i, 1); continue; }
                        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.rot += dt * 6;
                    }
                }
                function drawParts() {
                    cx.globalCompositeOperation = "source-over";
                    for (var i = 0; i < parts.length; i++) {
                        var p = parts[i], a = 1 - p.age / p.life;
                        cx.globalAlpha = a; cx.fillStyle = p.col;
                        if (p.sq) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); cx.restore(); }
                        else { cx.beginPath(); cx.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, 6.283); cx.fill(); }
                    }
                    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
                }

                // ---- explosion finale : la mèche atteint la bombe
                function explode() {
                    if (exploded) return;
                    exploded = true;
                    clearInterval(tipTimer);
                    var b = bombEl.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
                    el.style.setProperty("--bx", bx + "px"); el.style.setProperty("--by", by + "px");
                    el.setAttribute("aria-valuenow", "100");
                    if (!RM) burst(bx, by);
                    el.classList.add("boom");
                    if (window.__zlUnblock) window.__zlUnblock();
                    setTimeout(function () { el.classList.add("out"); }, 520);
                    setTimeout(function () { stopLoop = true; window.removeEventListener("resize", size); el.remove(); }, 1500);
                }

                // ---- boucle d'animation
                var stopLoop = false, last = performance.now(), T0 = 0, sparkAcc = 0;
                function frame(now) {
                    if (stopLoop) return;
                    var dt = Math.min(0.05, (now - last) / 1000); last = now;
                    if (!RM) T0 += dt * 1000;
                    // lissage de la progression
                    if (shown < target) {
                        shown += Math.max((target - shown) * (1 - Math.exp(-dt * 3.6)), Math.min(dt * 9, target - shown));
                        if (target - shown < 0.25) shown = target;
                    }
                    var k = shown / 100;
                    fillEl.style.width = shown + "%";
                    sparkEl.style.left = shown + "%";
                    sparkEl.style.display = exploded ? "none" : "";
                    bombEl.style.setProperty("--h", k.toFixed(3));
                    bombEl.style.animationDuration = Math.max(0.22, 0.9 - 0.68 * k) + "s";
                    pctEl.textContent = Math.round(shown);
                    el.setAttribute("aria-valuenow", Math.round(shown));
                    var wi = Math.min(6, Math.floor(shown / (100 / 7)));
                    for (var i = 0; i < 7; i++) if (shown >= ((i + 0.5) / 7) * 100 - 0.4) { if (!stops[i].classList.contains("on")) stops[i].classList.add("on"); }
                    if (wi != curW) { curW = wi; showWorld(wi); }
                    // étincelles de la mèche
                    if (!RM && !exploded && shown < 99.6) {
                        var sr = sparkEl.getBoundingClientRect(), sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;
                        sparkAcc += dt * 70;
                        while (sparkAcc >= 1) {
                            sparkAcc -= 1;
                            parts.push({ x: sx, y: sy, vx: (R() - 0.5) * 140, vy: -30 - R() * 130, g: 260, life: 0.35 + R() * 0.5, age: 0,
                                         r: 0.9 + R() * 1.8, sq: false, rot: 0, col: ["#fff3b0", "#ffd23a", "#ff9a1a"][(R() * 3) | 0] });
                        }
                    }
                    if (!RM) step(dt);
                    drawScene(T0, k);
                    drawParts();
                    if (done && !exploded && shown >= 99.6) explode();
                    requestAnimationFrame(frame);
                }
                requestAnimationFrame(frame);

                // ---- tâches réelles de chargement
                function finish() {
                    if (done) return;
                    done = true;
                    set(100, T.ready);
                    setTimeout(function () { explode(); }, 4500); // si l'onglet est en arrière-plan
                }
                setTimeout(finish, 25000); // sécurité : on ne bloque jamais le jeu
                function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
                function ready(a) {
                    return new Promise(function (r) {
                        var d = false;
                        function ok() { if (!d) { d = true; r(); } }
                        a.addEventListener("loadedmetadata", ok, { once: true });
                        a.addEventListener("canplaythrough", ok, { once: true });
                        a.addEventListener("error", ok, { once: true });
                        setTimeout(ok, 3000);
                        if (a.readyState >= 1) ok();
                    });
                }
                function pageLoaded() {
                    return document.readyState == "complete" ? Promise.resolve() : new Promise(function (r) { window.addEventListener("load", r, { once: true }); });
                }
                var minAt = performance.now() + 1600; // laisse le temps d'apprécier l'animation
                (async function () {
                    try {
                        set(6);
                        await pageLoaded();
                        set(24, T.music);
                        var keys = ["a", "b", "c", "d", "e", "f"];
                        for (var j = 0; j < keys.length; j++) {
                            await wait(30);
                            var a = typeof zmp3get == "function" ? zmp3get(keys[j]) : null;
                            if (a) await ready(a);
                            set(24 + ((j + 1) / keys.length) * 72);
                        }
                        var rest = minAt - performance.now();
                        if (rest > 0) await wait(rest);
                    } catch (e) {}
                    finish();
                })();
            })();
        
