# Codenames · Poudlard Duet

Cartes plan Duet (5×5) pour jouer à *Codenames Back to Hogwarts* en mode Duet.

- Saisir une graine à 4 chiffres (ou en tirer une), puis choisir le côté A ou B.
- La même graine donne le même plan sur tous les appareils ; le côté B est tourné de 180°.
- Répartition officielle Duet : 9 agents, 3 assassins et 13 neutres par côté. Les 3 assassins
  d'un joueur sont, chez son partenaire, 1 assassin, 1 agent et 1 neutre.
- La maison ne change que l'apparence.

## Développement

```sh
npm install
npm run dev
npm test
```

## Blasons

Déposer `gryffondor.png`, `serpentard.png`, `serdaigle.png` et `poufsouffle.png` dans
`src/blasons/` pour les utiliser dans le sélecteur. Ces fichiers sont ignorés par Git ;
sans eux, un écu avec l'initiale de la maison est affiché.

## Déploiement

- **GitHub Pages** : automatique à chaque push sur `main` (`.github/workflows/deploy.yml`).
- **Docker** : `docker build -t codenames-poudlard-duet . && docker run -p 8080:80 codenames-poudlard-duet`
