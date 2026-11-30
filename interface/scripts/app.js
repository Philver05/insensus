// InSENSUS — app.js
// Gère la connexion OSC entre l'interface web et le bridge

const osc = new OSC();
const statusEl = document.getElementById("status");

// Connexion WebSocket
osc.on("open", () => {
  statusEl.textContent = "Connecté — choisissez une station";
  statusEl.className = "connected";
});

osc.on("close", () => {
  statusEl.textContent = "Déconnecté";
  statusEl.className = "error";
});

osc.on("error", (err) => {
  statusEl.textContent = "Erreur : " + err;
  statusEl.className = "error";
});

osc.open({ host: window.location.hostname, port: 3000 });

// Envoie un reset (valeur 0 = retour au menu)
function envoyerReset() {
  osc.send(new OSC.Message("/insensus/station", 0));
  statusEl.textContent = "Retour au menu";
}
