# emoji-creation

Two free web pages that need no build step.

- **Emoji mixer** (`index.html`): blend two emojis into one picture and copy it.
- **Rip Packs** (`packs/`): open packs, ETBs, UPCs and more from every English Pokémon card set. Works as a phone app.

## Put it online

In this repository's **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

- Emoji mixer: https://ejrosnerlab.github.io/emoji-creation/
- Rip Packs: https://ejrosnerlab.github.io/emoji-creation/packs/

## Add new card sets

    git clone --depth 1 https://github.com/PokemonTCG/pokemon-tcg-data /tmp/ptd
    python3 packs/tools/build-data.py /tmp/ptd

Boxes and pull rates are in `packs/packs.js`. Card data comes from the community-run pokemon-tcg-data project, and card pictures load from its image servers.

Rip Packs is an unofficial fan project, not affiliated with or endorsed by The Pokémon Company or Nintendo. Pack contents and odds are estimates.
