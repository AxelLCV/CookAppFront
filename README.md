# Weekcook — Frontend

App mobile React + TypeScript + Vite, packagée en app Android via Capacitor.

## Scripts

- `npm run dev` — serveur de développement web (navigateur, pour itérer vite sur l'UI).
- `npm run build` — build de production (`dist/`).
- `npm run lint` — ESLint.
- `npm run storybook` — développement de composants isolés (voir ci-dessous).
- `npm run build-storybook` — build statique de Storybook.
- `npm run generate` — build web + sync Capacitor + compile l'APK Android.
- `npm run cap:sync` — build web + sync Capacitor (sans compiler l'APK).
- `npm run cap:open:android` — ouvre le projet Android dans Android Studio.
- `npm run ota:publish` — build + publie une mise à jour OTA (voir `ota-server/`).

## Organisation du code

- `src/styles/variables.css` — toutes les couleurs, tailles et polices. Changer une valeur ici change toute l'app.
- `src/components/ui/` — les briques réutilisables (boutons, champs, lignes avec photo, calendrier, panneaux). Elles ne connaissent ni les recettes ni le planning.
- `src/components/layout/` — `Screen`, le cadre de chaque écran, et la barre du bas.
- `src/features/<sujet>/` — un dossier par sujet (`auth`, `household`, `planner`, `preferences`, `recipe`, `catalogue`, `photo`) : appels à l'API, hooks et composants. Les autres dossiers passent par son `index.ts`.
- `src/features/catalogue/tables.ts` — les tables dont les recettes sont faites (ingrédients, boissons, ustensiles...). Une seule fenêtre et une seule page les gèrent toutes : pour ajouter un champ ou une table, le décrire ici et le nommer dans `catalogue.json`.
- `src/pages/` — un fichier par écran, qui assemble le reste. Les adresses sont dans `src/config/routes.ts`.
- `src/i18n/locales/<langue>/` — les textes, un fichier par partie de l'app. Pour ajouter une langue, copier un dossier et le traduire.

Les données viennent du serveur avec TanStack Query : après une modification, les écrans concernés se mettent à jour seuls.

## Développer un composant

```
npm run storybook
```

`.storybook/preview.tsx` fournit déjà le routeur, les textes et le cache des données. Voir `src/components/ui/ui.stories.tsx` pour des exemples.

## Mises à jour OTA

Le code JS/CSS peut être mis à jour sans repasser par le Play Store ni un nouvel APK, via `ota-server/` (service Railway dédié). Voir `scripts/publish-ota.ps1`.
