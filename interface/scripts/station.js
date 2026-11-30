// InSENSUS — station.js
// Gère la connexion OSC sur les pages de station et envoie les messages à TouchDesigner

const osc = new OSC();

// Active le bouton "Commencer" une fois la connexion établie
osc.on("open", () => {
  const btn = document.getElementById("btn-commencer");
  if (btn) btn.disabled = false;
});

osc.open({ host: window.location.hostname, port: 3000 });

// Envoie le numéro de la station à TouchDesigner puis passe en veille
// L'utilisateur interagit avec l'installation — la tablette n'est plus nécessaire
function commencerStation(valeur) {
  osc.send(new OSC.Message("/insensus/station", valeur));

  const btn = document.getElementById("btn-commencer");
  if (btn) {
    btn.textContent = "Expérience lancée…";
    btn.disabled = true;
  }

  // Redirection vers la veille après 3 secondes
  setTimeout(() => {
    window.location.href = "veille.html";
  }, 3000);
}

// Envoie un reset (valeur 0) et retourne au menu
// Le try/catch garantit la navigation même si la connexion OSC est absente
function retourMenu() {
  try {
    osc.send(new OSC.Message("/insensus/station", 0));
  } catch (e) {}
  window.location.href = "index.html";
}
