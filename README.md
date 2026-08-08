# Parent+237

PWA offline-first pour le concours UNICEF Cameroon × MINPROFF « Parentalité Positive ».

## Ce qui fait le prototype
- **Simulateur de situations** en Canvas 2D animé (aucune image externe → hors-ligne total, poids minimal).
- **Narration vocale gratuite** via l'API Web Speech du navigateur (pas de fichiers audio à héberger).
- **Certificat partageable** généré en Canvas + partage direct WhatsApp (`navigator.share`) — moteur de viralité.
- **App installable** (manifest + service worker via `vite-plugin-pwa`) : fonctionne après la 1ère visite même sans réseau.
- **Tableau de bord facilitateur** en lecture agrégée (aucune donnée nominative).

## 1. Installation locale
```bash
npm install
cp .env.example .env.local   # puis renseignez vos clés Supabase
npm run dev
```

## 2. Créer la base gratuite (Supabase)
1. Créez un compte sur supabase.com (tier gratuit, largement suffisant pour un pilote).
2. Nouveau projet → copiez `Project URL` et `anon public key` dans `.env.local`.
3. Dans **SQL Editor**, exécutez le contenu de `supabase.sql`.

## 3. Sécurité réelle (à comprendre avant de présenter au jury)
La clé Supabase "anon" est **conçue pour être visible côté client** — ce n'est pas une fuite.
La vraie protection vient des **policies RLS** définies dans `supabase.sql` : elles limitent
précisément ce qu'un visiteur anonyme peut faire (ici : ajouter une ligne, lire des agrégats).
L'obfuscation du build (étape 4) protège votre **code métier et votre logique**, pas les clés.

## 4. Build obfusqué (protection du code source)
```bash
npm run build
```
En production, `vite.config.js` applique automatiquement :
- **Terser** (minification + suppression des commentaires/console.log/sourcemaps)
- **vite-plugin-javascript-obfuscator** (noms de variables hexadécimaux, chaînes encodées en base64,
  aplatissement du flux de contrôle, code mort injecté, auto-défense anti-debug)

Résultat : quelqu'un qui fait "Voir le code source" verra un bundle illisible, pas votre logique
métier originale. **Honnêteté technique** : aucune obfuscation JS n'est incassable face à un attaquant
déterminé (le navigateur doit pouvoir exécuter le code, donc le lire) — mais ce niveau décourage
largement la copie occasionnelle par un concurrent, ce qui est l'objectif réaliste ici. Pour toute
logique vraiment sensible (règles métier propriétaires, calculs de score, etc.), la bonne pratique
reste de la déplacer côté serveur (fonctions Vercel ou Supabase Edge Functions) plutôt que de
compter sur l'obfuscation front.

## 5. Déployer sur Vercel
```bash
npm i -g vercel     # si pas déjà installé
vercel               # suit les invites, lie le repo
vercel --prod
```
Ou via l'interface Vercel : *Import Project* depuis GitHub, puis ajoutez dans
**Settings → Environment Variables** :
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Le fichier `vercel.json` est déjà configuré (build command, dossier `dist`, rewrites SPA).

## Prochaines étapes suggérées avant le 25 août
- Enrichir `src/scenarios.js` avec les scénarios validés localement (idéalement avec un
  facilitateur MINPROFF pour la justesse culturelle) et les traductions fulfuldé/ewondo.
- Ajouter un vrai flux d'inscription facilitateur (code de zone) pour le tableau de bord.
- Préparer la démo : montrer le mode avion activé en live pour prouver le "offline-first".
