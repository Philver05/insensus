// InSENSUS — bridge.js
// Sert les pages web aux tablettes (HTTP) et transmet les messages OSC à TouchDesigner (UDP)

// Modules natifs de Node.js — doc complète : https://nodejs.org/api/
const http = require("http"); // https://nodejs.org/api/http.html
const fs = require("fs"); // https://nodejs.org/api/fs.html
const path = require("path"); // https://nodejs.org/api/path.html
const os = require("os"); // https://nodejs.org/api/os.html
const dgram = require("dgram"); // https://nodejs.org/api/dgram.html

// Paquet externe installé via npm
const WebSocket = require("ws"); // https://github.com/websockets/ws

const PORT_SERVEUR = 3000;
const TD_HOST = "127.0.0.1";
const TD_PORT = 9000;
const DOSSIER_ROOT = path.join(__dirname, ".."); // path.join : https://nodejs.org/api/path.html#pathjoinpaths

// Types MIME — indique au navigateur le format de chaque fichier reçu
const TYPES_MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
};

// Création du socket UDP pour envoyer les paquets OSC à TouchDesigner
// dgram.createSocket : https://nodejs.org/api/dgram.html#dgramcreatesocketoptions-callback
const socketUDP = dgram.createSocket("udp4");

// Serveur HTTP — sert les fichiers statiques et streame les médias (vidéo/audio)
// http.createServer : https://nodejs.org/api/http.html#httpcreateserveroptions-requestlistener
const serveur = http.createServer((requete, reponse) => {
  // On ignore la chaîne de requête (?...) et on décode les accents
  const url = decodeURIComponent(requete.url.split("?")[0]);
  const nomFichier = url === "/" ? "index.html" : url;
  // path.join : https://nodejs.org/api/path.html#pathjoinpaths
  const cheminFichier = path.join(DOSSIER_ROOT, nomFichier);

  // Refuse tout chemin qui sort du dossier de l'interface (ex. /../../)
  if (!cheminFichier.startsWith(DOSSIER_ROOT + path.sep)) {
    reponse.writeHead(403);
    reponse.end("Accès refusé");
    return;
  }
  // path.extname : https://nodejs.org/api/path.html#pathextnamepath
  const extension = path.extname(cheminFichier);
  const typeMime = TYPES_MIME[extension] || "application/octet-stream";

  // Les fichiers vidéo et audio sont streamés avec support des requêtes Range
  // Cela permet au navigateur de charger la vidéo par morceaux et d'utiliser le seek
  // fs.stat : https://nodejs.org/api/fs.html#fsstatpath-options-callback
  if (extension === ".mp4" || extension === ".mp3") {
    fs.stat(cheminFichier, (erreur, stats) => {
      if (erreur) {
        reponse.writeHead(404);
        reponse.end("Fichier non trouvé");
        return;
      }

      const tailleFichier = stats.size;
      const range = requete.headers.range;

      if (range) {
        // Lecture partielle — le navigateur demande un segment précis (ex: seek)
        // fs.createReadStream : https://nodejs.org/api/fs.html#fscreatereadstreampath-options
        const [debut, fin] = range
          .replace(/bytes=/, "")
          .split("-")
          .map((n, i) =>
            n ? parseInt(n, 10) : i === 1 ? tailleFichier - 1 : 0,
          );
        reponse.writeHead(206, {
          "Content-Range": `bytes ${debut}-${fin}/${tailleFichier}`,
          "Accept-Ranges": "bytes",
          "Content-Length": fin - debut + 1,
          "Content-Type": typeMime,
        });
        fs.createReadStream(cheminFichier, { start: debut, end: fin }).pipe(
          reponse,
        );
      } else {
        // Lecture complète en streaming
        reponse.writeHead(200, {
          "Accept-Ranges": "bytes",
          "Content-Length": tailleFichier,
          "Content-Type": typeMime,
        });
        fs.createReadStream(cheminFichier).pipe(reponse);
      }
    });
    return;
  }

  // Les autres fichiers (HTML, CSS, JS) sont lus normalement
  // fs.readFile : https://nodejs.org/api/fs.html#fsreadfilepath-options-callback
  fs.readFile(cheminFichier, (erreur, contenu) => {
    if (erreur) {
      reponse.writeHead(404);
      reponse.end("Fichier non trouvé");
      return;
    }
    reponse.writeHead(200, { "Content-Type": typeMime });
    reponse.end(contenu);
  });
});

// Serveur WebSocket — reçoit les messages OSC des tablettes et les transmet à TouchDesigner
// WebSocket.Server : https://github.com/websockets/ws?tab=readme-ov-file#simple-server
const wss = new WebSocket.Server({ server: serveur });

wss.on("connection", (ws) => {
  console.log("Appareil connecté");

  ws.on("message", (data) => {
    // Conversion en Buffer binaire si nécessaire
    // Buffer.isBuffer / Buffer.from : https://nodejs.org/api/buffer.html
    const message = Buffer.isBuffer(data) ? data : Buffer.from(data);

    // Envoi du message OSC à TouchDesigner via UDP
    // socket.send : https://nodejs.org/api/dgram.html#socketsendbuf-offset-length-port-address-callback
    socketUDP.send(message, TD_PORT, TD_HOST);

    // Affichage de l'adresse et de la valeur OSC dans le terminal
    try {
      const adresse = message.slice(0, message.indexOf(0)).toString("ascii");
      const valeur = message.readInt32BE(message.length - 4);
      console.log(adresse, "→", valeur);
    } catch (e) {
      console.log("Message reçu");
    }
  });

  ws.on("close", () => console.log("Appareil déconnecté"));
});

// Démarrage du serveur — affiche l'adresse IP pour connecter les tablettes
serveur.listen(PORT_SERVEUR, () => {
  // Récupère toutes les interfaces réseau de l'ordinateur
  // os.networkInterfaces : https://nodejs.org/api/os.html#osnetworkinterfaces
  const interfaces = os.networkInterfaces();
  let ipLocale = "localhost";

  for (const nom in interfaces) {
    for (const adresse of interfaces[nom]) {
      if (adresse.family === "IPv4" && !adresse.internal) {
        ipLocale = adresse.address;
        break;
      }
    }
  }

  console.log("Serveur démarré");
  console.log(
    "  Ouvrir sur les tablettes : http://" + ipLocale + ":" + PORT_SERVEUR,
  );
  console.log("  TouchDesigner UDP        : " + TD_HOST + ":" + TD_PORT);
});
