/* Bloque les entrées pendant le chargement (levé par window.__zlUnblock) */
            (function () {
                var ev = ["keydown", "keyup", "pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click", "wheel"];
                function stop(e) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); }
                ev.forEach(function (t) { window.addEventListener(t, stop, { capture: true, passive: false }); });
                window.__zlUnblock = function () { ev.forEach(function (t) { window.removeEventListener(t, stop, true); }); };
            })();
        
