"""Rebuild packs/data from https://github.com/PokemonTCG/pokemon-tcg-data

  git clone --depth 1 https://github.com/PokemonTCG/pokemon-tcg-data /tmp/ptd
  python3 packs/tools/build-data.py /tmp/ptd
"""
import json, pathlib, sys
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / "data"
# Sets whose cards come out of another set's packs
SUB = {"swsh9tg": "swsh9", "swsh10tg": "swsh10", "swsh11tg": "swsh11", "swsh12tg": "swsh12",
       "swsh12pt5gg": "swsh12pt5", "swsh45sv": "swsh45", "sma": "sm115", "cel25c": "cel25"}
# Never sold in packs: promos, trainer kits, starter decks, fixed collections
NOPACK = {"basep", "si1", "bp", "np", "tk1a", "tk1b", "tk2a", "tk2b", "dpp", "ru1", "hsp", "bwp", "xyp", "xy0",
          "smp", "swshp", "fut20", "svp", "sve"}
FAV = ("Charizard", "Pikachu", "Mewtwo", "Umbreon", "Rayquaza", "Lugia", "Gengar", "Mew", "Eevee", "Greninja", "Dragonite", "Blastoise", "Lucario", "Gardevoir")
RANK = ["Mega Hyper Rare", "Futuristic Rare", "Black White Rare", "Special Illustration Rare", "Rare Rainbow", "Rare Holo Star",
        "Rare Shining", "Shiny Ultra Rare", "Hyper Rare", "Rare Secret", "Illustration Rare", "Rare Ultra", "Ultra Rare", "LEGEND",
        "Rare Holo VMAX", "Rare Holo LV.X", "Rare Prime", "Rare Holo EX", "Rare Holo GX", "Rare Holo V", "Double Rare", "Rare Holo", "Rare"]
sets = json.loads((src / "sets/en.json").read_text())
sets.sort(key=lambda s: s["releaseDate"])
for f in out.glob("*.json"): f.unlink()
index = []
for s in sets:
    sid = s["id"]; scry = "scrydex" in s["images"]["logo"]; rows = []; best = []
    for c in json.loads((src / f"cards/en/{sid}.json").read_text()):
        key = c["id"][len(sid) + 1:]; num = c["number"]; r = c.get("rarity")
        if not r: r = "Energy" if c["supertype"] == "Energy" else "Common"
        if r == "MEGA_ATTACK_RARE": r = "Mega Attack Rare"
        r = {"Holo Rare V": "Rare Holo V", "Holo Rare VMAX": "Rare Holo VMAX", "Holo Rare VSTAR": "Rare Holo VSTAR", "Rare Holo ex": "Rare Holo EX"}.get(r, r)
        if num.startswith("RC"): r = "Radiant Collection"
        if num[:2] in ("SL", "SH") and sid in ("col1", "dp7", "pl1", "pl2", "pl3"): r = "Rare Shiny"
        im = c["images"]
        d = ([f"https://images.scrydex.com/pokemon/{sid}-{key}/{z}" for z in ("small", "large")] if scry else
             [f"https://images.pokemontcg.io/{sid}/{key}{z}.png" for z in ("", "_hires")])
        got = [im["small"], im.get("large", im["small"])]
        row = [key, c["name"], r]
        if num != key or got != d: row.append(num)
        if got != d: row += got
        rows.append(row)
        if r in RANK and c["supertype"] == "Pokémon": best.append((RANK.index(r), got[0], next((i for i, f in enumerate(FAV) if f in c["name"]), 99)))
    (out / f"{sid}.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("],[", "],\n["))
    # Wrapper art: one Pokémon from the set's flagship ordinary-layout rarity
    rank = {}
    for r, u, _ in sorted(best, key=lambda b: b[2]): rank.setdefault(r, []).append(u)
    order = [RANK.index(x) for x in ("Illustration Rare", "Rare Holo VMAX", "Rare Holo GX", "Rare Holo EX", "Rare Holo LV.X", "Rare Prime",
                                     "Rare Holo V", "Special Illustration Rare", "Rare Holo", "Double Rare", "Rare")]
    art = next((rank[i] for i in order if i in rank), [])
    e = {"id": sid, "name": s["name"], "series": s["series"], "date": s["releaseDate"].replace("/", "-"), "n": len(rows),
         "logo": s["images"]["logo"], "art": art[:4]}
    if scry: e["scry"] = 1
    if sid in SUB: e["sub"] = SUB[sid]
    if sid in NOPACK: e["nopack"] = 1
    index.append(e)
(out / "sets.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")).replace("},{", "},\n{"))
print(len(index), "sets,", sum(e["n"] for e in index), "cards")
