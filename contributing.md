# Contributing

Use Node 24+ and the pnpm version pinned in package.json.

```sh
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm exec simple-git-hooks
pnpm dev
```

Only for a full reimport, run `pnpm import:assets ../Leonida.html`. The importer reads the original standalone guide and replaces the catalog, labels and tile index as well as the local media. Preserve any catalog edits first. No credentials are required.

Edit picks in `lib/activities.json`. Give each pick a unique six-character lowercase hexadecimal `shortId`. Keep it stable for saved progress and map links. Use `shortTitle` for the marker and URL slug. Ranks control display order. The list and map share `app/card.tsx`. The map uses Leaflet, a canvas tile layer and an idle queue limited to three background downloads. Photos and WebP tiles have content hashes and one-year cache lifetimes.

After changing activity photos, run `pnpm index:photos` and commit the static imports in `lib/photos.ts`. Next.js generates the blur placeholders.

Run `pnpm render:social` when localized titles or share artwork change. Commit `public/social`, `lib/social-image.json` and `app/blog/seven-social.json` together. Share URLs use stable filenames and a cache-busting query. After `pnpm render:carousel`, rerun `pnpm render:social` to refresh the English article card. Takumi runs offline during asset generation.

The private repository includes the runtime images and map tiles. The original standalone HTML stays outside Git. See the [credits](https://gta-6-after-hours.transitivebullsh.it/about) for image sources. Coordinates and tiles are adapted from [Open GTA 6 Map](https://github.com/fbritoferreira/gta6) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Place labels come from [LeonidaPedia](https://www.leonidapedia.wiki/downloads/maps). Game imagery © Rockstar Games.

Run `pnpm fix`, `pnpm test`, then `pnpm build`. Push CI runs the frozen install, offline tests and build against the committed data. Use `pnpm start` to check the production build. Vercel deploys `main` to [the production site](https://gta-6-after-hours.transitivebullsh.it).

## Languages

English uses unprefixed URLs. Add languages in `app/languages.ts` and keep `messages/<code>.json` aligned with `app/english.ts`. The guide, topic and blog content supply the English text. Translate display strings only and preserve names from `scripts/game-names.json`, placeholders, rich text tags and game codes. The site builds offline without a translation service.

Use `localPath` for internal links and `alternates` for metadata. Keep new English routes in the rewrite list in `next.config.ts` and the sitemap. Blog posts in the registry inherit routing and discovery automatically. Run `pnpm test` to check all locales.
