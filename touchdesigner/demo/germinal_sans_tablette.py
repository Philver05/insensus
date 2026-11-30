# Mode démo de Germinal, sans tablette Wacom.
#
# Germinal lit normalement un stylet Wacom (CHOP « tablet1 » : tx, ty, p).
# Ce script le remplace par un tracé simulé qui dessine des courbes
# et lève le crayon de temps en temps, pour voir la station pousser
# sur n'importe quel ordinateur.
#
# Dans TouchDesigner, ouvrir le Textport (Alt+T, ou Option+T sur Mac) et coller :
#
#   exec(open(project.folder + '/demo/germinal_sans_tablette.py', encoding='utf-8').read())
#
# Pour revenir au vrai stylet : fermer le projet sans l'enregistrer.

germinal = op('/Germinal')
reel = germinal.op('tablet1')

if reel is not None and reel.OPType == 'tabletCHOP':
    reel.name = 'tablet_reel'

simule = germinal.op('tablet1')
if simule is None:
    simule = germinal.create(constantCHOP, 'tablet1')
    simule.nodeX, simule.nodeY = germinal.op('tablet_reel').nodeX, germinal.op('tablet_reel').nodeY - 150

T = 'absTime.seconds'
trace = {
    'tx': '0.38*math.sin({t}*0.53)*math.cos({t}*0.17)'.format(t=T),
    'ty': '0.30*math.sin({t}*0.71+1.3)'.format(t=T),
    'p': 'max(0.0, math.sin({t}*0.9))**0.6'.format(t=T),
}
for i, (nom, expression) in enumerate(trace.items()):
    getattr(simule.par, 'const%dname' % i).val = nom
    getattr(simule.par, 'const%dvalue' % i).expr = expression

# Le reste du réseau lit « tablet1 » par son nom : il suffit de rebrancher math1
germinal.op('math1').inputConnectors[0].connect(simule)

# Afficher Germinal sur la sortie principale (station 1)
op('/switch1').par.index = 1
op('/switch2').par.index = 1

print('Germinal en mode démo : le tracé simulé remplace le stylet.')
