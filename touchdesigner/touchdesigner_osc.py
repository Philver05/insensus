# touchdesigner_osc.py
# ─────────────────────────────────────────────────────────
# Ce script synchronise l'image et le son via OSC
# ─────────────────────────────────────────────────────────

def onValueChange(channel, sampleIndex, val, prev):
    """
    Déclenché automatiquement quand une valeur OSC change.
    """

    # 1. Vérification de l'adresse OSC
    if channel.name != "insensus/station":
        return

    # 2. Conversion de la valeur en entier
    # 0 = Accueil, 1 = Germinal, 2 = Fragmentation, 3 = Particules
    valeur = int(val)
    print(f"[OSC] Message reçu : /insensus/station → {valeur}")

    # 3. Récupération des deux commutateurs (Switch)
    switchImage = op("switch1")
    switchAudio = op("switch2")

    # Vérification que les nœuds existent pour éviter les erreurs Python
    if switchImage is None or switchAudio is None:
        print("[OSC] Erreur : 'switch1' ou 'switch2' introuvable sur cette page.")
        return

    # 4. Application du changement (Image + Son en même temps)
    switchImage.par.index = valeur
    switchAudio.par.index = valeur

    # 5. Feedback dans la console
    stations = ["ACCUEIL", "GERMINAL", "FRAGMENTATION", "PARTICULES"]
    if valeur < len(stations):
        print(f"[OSC] → {stations[valeur]} activé (Image & Son)")
    else:
        print(f"[OSC] → Index {valeur} activé")