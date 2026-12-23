# Mes cartes

App porte-cartes installable sur iPhone (app web, sans compilation).

- `index.html` : l'interface
- `store.js` : le stockage, uniquement sur le téléphone (IndexedDB)
- `sw.js` : le fonctionnement sans réseau
- `lib/`, `fonts/` : lecture et génération des codes-barres, polices

Aucune donnée personnelle dans ce dépôt. À chaque modification de `index.html`, changer le nom de version au début de `sw.js`, sinon le téléphone garde l'ancienne.
