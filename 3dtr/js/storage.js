/* ===== Stockage des données : IndexedDB (repli localStorage si indisponible) ===== */
            (function () {
                var NAME = "toboggan-rally", STORE = "save", KEY = "r3d";
                var db = null, obj = null, timer = 0;
                var S = (window.R3DStore = { data: null, save: save, flush: flush, init: init });
                function lsGet() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
                function lsSet(j) { try { localStorage.setItem(KEY, j); } catch (e) {} }
                function parse(j) {
                    try { var o = JSON.parse(j); return o && typeof o === "object" ? o : null; } catch (e) { return null; }
                }
                function openDB(cb) {
                    var done = false;
                    function fin(v) { if (!done) { done = true; cb(v); } }
                    try {
                        var rq = indexedDB.open(NAME, 1);
                        rq.onupgradeneeded = function () { rq.result.createObjectStore(STORE); };
                        rq.onsuccess = function () { fin(rq.result); };
                        rq.onerror = rq.onblocked = function () { fin(null); };
                    } catch (e) { fin(null); }
                    setTimeout(function () { fin(null); }, 3000);
                }
                function put(json, ok) {
                    if (!db) { lsSet(json); return; }
                    try {
                        var tx = db.transaction(STORE, "readwrite");
                        tx.objectStore(STORE).put(json, KEY);
                        if (ok) tx.oncomplete = ok;
                    } catch (e) {}
                }
                function flush() {
                    if (timer) { clearTimeout(timer); timer = 0; }
                    if (!obj) return;
                    var json;
                    try { json = JSON.stringify(obj); } catch (e) { return; }
                    put(json);
                }
                function save(o) {
                    obj = o;
                    if (!timer) timer = setTimeout(flush, 300);
                }
                function init(cb) {
                    var fired = false;
                    function finish() { if (!fired) { fired = true; cb(); } }
                    openDB(function (d) {
                        db = d;
                        if (!db) { S.data = parse(lsGet()); return finish(); }
                        try {
                            var rq = db.transaction(STORE, "readonly").objectStore(STORE).get(KEY);
                            rq.onsuccess = function () {
                                if (typeof rq.result === "string") S.data = parse(rq.result);
                                else {
                                    /* migration unique : ancienne sauvegarde localStorage -> IndexedDB */
                                    var old = lsGet();
                                    S.data = old ? parse(old) : null;
                                    if (S.data) put(old, function () { try { localStorage.removeItem(KEY); } catch (e) {} });
                                }
                                finish();
                            };
                            rq.onerror = function () { S.data = parse(lsGet()); finish(); };
                        } catch (e) { S.data = parse(lsGet()); finish(); }
                    });
                }
                window.addEventListener("pagehide", flush);
                document.addEventListener("visibilitychange", function () { if (document.hidden) flush(); });
            })();
