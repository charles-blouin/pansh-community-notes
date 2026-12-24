# Pansh Community Notes

Independent English and French reference for Magnet, Kestrel, Merlin and Rock owners. No affiliation with PANSH. Confirm any rigging change with the manufacturer for your specific revision.

[Read Community Notes](https://charles-blouin.github.io/pansh-community-notes/) · [Version française](https://charles-blouin.github.io/pansh-community-notes/fr-index.html) · [Suggest a correction](https://github.com/charles-blouin/pansh-community-notes/issues/new/choose)

The photographs and technical drawings named `jumel-*` are by Alexandre Jumel. Individual figures link to the originals in PANSH Kite or LesFoilz. The project does not grant a licence to reuse these images.

## Homepage illustrations / Illustrations de l’accueil

The four SVGs in `assets/` follow the canopy outlines and colours in these references. The viewing angles are rotated to fit the cards. Bridle lines are simplified.

Les quatre dessins SVG reprennent la forme et les couleurs des ailes visibles dans ces images. Les ailes ont été tournées pour cadrer avec les vignettes. Le bridage est schématique.

| Model / Modèle | Reference / Source |
| --- | --- |
| Magnet | Alexandre Jumel · [Magnet 8 m²](https://www.youtube.com/watch?v=rXRbAcxVPVQ) · [Video thumbnail / Vignette](https://i.ytimg.com/vi/rXRbAcxVPVQ/hqdefault.jpg) |
| Kestrel | PANSH · [In flight / En vol](https://www.panshkite.com/syssite/home/shop/1/pictures/newsimg/1723811349.jpg) · [Orange canopy / Voilure orange](https://www.panshkite.com/syssite/home/shop/1/pictures/newsimg/1672439437.jpg) |
| Merlin | PANSH · [In flight / En vol](https://www.panshkite.com/syssite/home/shop/1/pictures/newsimg/1775762324.jpg) · [Panel layout / Panneaux](https://www.panshkite.com/syssite/home/shop/1/pictures/newsimg/1775796828.jpg) |
| Rock | PANSH · [Inflated wing and bar / Aile gonflée et barre](https://www.panshkite.com/syssite/home/shop/1/pictures/newsimg/1759517735.jpg) |

## Local preview / Aperçu local

Use Node.js 22 or newer. From this folder run

```sh
npm ci --ignore-scripts
npm run build
```

Open `_site/index.html` in English or `_site/fr-index.html` en français. No local server is needed. Pages and search work offline. The optional Magnet GIF loads directly from Pansh on request. External references and video links need internet access. Facebook may require a login.

Run `npm test` with Chrome installed. The tests build the site, verify Markdown links and footnotes, and check mobile and desktop layouts. Set `TEST_GIF=1` to check the live GIF. Browser screenshots stay in `.preview/`.

## Editorial workflow / Rédaction

Open with the kite, its uses and the way it flies. Define technical terms through an example the rider can recognise. Give modifications their own pages with the part affected, the purpose, trade-offs and applicable sizes. Keep dates in the sources unless they identify a change in equipment. See [Wikipedia on lead sections](https://en.wikipedia.org/wiki/Wikipedia:Manual_of_Style/Lead_section) and the [OpenStreetMap wiki guidelines](https://wiki.openstreetmap.org/wiki/Wiki_guidelines).

1. For a question use Discussions when enabled. For a correction use the bilingual issue template or propose a pull request.
2. Edit matching Markdown files in `notes/en` and `notes/fr`. Use the same filename and source order. Use a level-one title and relative links such as `[Magnet](magnet.md)`. Register new pages in the groups in `scripts/build.mjs`.
3. Add a unique key to `notes/sources.json` with the author, subject, publication date if known, permanent HTTPS URL and access date. Place `[@key]` next to each claim or table value. Repeated citations reuse a number. Prefer an exact reply, image or timestamp over a group homepage.
4. Distinguish manufacturer specifications, designer comments, rider observations and calculations. Keep raw lengths distinct from finished measurements. Record hardware changes in both versions of `updates.md`. Never infer a missing size.
5. For contributed photos or diagrams, document permission before redistribution. Link original posts. Do not upload private screenshots or raw transcripts.
6. In `notes/discussions.json`, add the source key to the appropriate page lists. For each thread provide an English title and summary followed by a French title and summary. Explain what the discussion adds.
7. Verify both translations before merging. Publish only the generated `_site` directory.

Présentez d’abord l’aile, ses usages et son comportement en vol. Pour proposer une correction, indiquez le passage, la source datée et le modèle avec sa taille. Modifiez les deux traductions et ajoutez la référence `[@clé]` avec un identifiant ASCII dans le texte et dans chaque ligne de tableau. Consignez les changements de matériel dans les deux versions de `updates.md`. N’ajoutez aucune mesure par extrapolation. Résumez l’intérêt de chaque discussion en anglais et en français dans `notes/discussions.json`.

## GitHub Pages

The site uses Markdown, a small Node generator and a custom theme. It does not require Ruby. The site uses relative links between pages.

The Community Notes workflow tests pull requests and deploys the default branch through GitHub Pages.

[GitHub’s Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
