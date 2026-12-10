/* Charge le jeu après l'initialisation de la sauvegarde. */
(function () {
    if (!window.R3DStore || typeof window.R3DStore.init !== "function") {
        console.error("R3DStore est indisponible : js/storage.js n'a pas été chargé.");
        return;
    }
    window.R3DStore.init(function () {
        var script = document.createElement("script");
        script.src = "js/game.js";
        script.async = false;
        script.onerror = function () {
            console.error("Impossible de charger js/game.js");
        };
        document.body.appendChild(script);
    });
})();
