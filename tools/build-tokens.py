"""Build tokens.svg (SVG sprite) from the ArkhamCards IcoMoon paths in assets/token-paths.json.
Layering and structure follow ArkhamCards src/components/chaos/ChaosToken.tsx; colors tuned to the physical tokens."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
P = json.loads((root / "assets/token-paths.json").read_text())

def layer(name, color):
    return "".join(f'<path d="{d}" fill="{color}"/>' for d in P[name]["paths"])

def grad(id_, stops):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<radialGradient id="{id_}" cx="512" cy="512" r="512" gradientUnits="userSpaceOnUse">{s}</radialGradient>'

CREAM = "#ECE4D2"   # printed cream on the physical tokens
defs = [
    grad("tg-elder",   [("0", "#6AA0AA"), (".55", "#548B97"), ("1", "#3B6B77")]),
    grad("tg-fail",    [("0", "#A4282B"), (".75", "#8E1C21"), ("1", "#681015")]),
    grad("tg-other",   [(".6", "#F7F1E3"), ("1", "#D8CFB8")]),
]
symbols = {
    "tok-elder": f'<circle cx="512" cy="512" r="512" fill="url(#tg-elder)"/>'
                 + layer("token_elder_sign_overlay", CREAM)
                 + layer("token_elder_sign_fill", "#4A8290")
                 + layer("token_elder_sign_highlight", "#F2F2EC"),
    "tok-tentacle": f'<circle cx="512" cy="512" r="512" fill="url(#tg-fail)"/>'
                 + layer("token_auto_fail_overlay", CREAM)
                 + layer("token_auto_fail_highlight", "#8E1C21"),
    "tok-other": f'<circle cx="512" cy="512" r="512" fill="url(#tg-other)"/>'
                 + layer("token_symbol_fill", "#141414")
                 + layer("token_number_overlay", CREAM)
                 + '<text x="512" y="512" dy=".35em" text-anchor="middle" font-family="Alegreya, Georgia, serif" '
                   'font-weight="700" font-size="400" fill="#FAFAFA">X</text>',
}
out = ['<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true">', "<defs>", *defs, "</defs>"]
for k, v in symbols.items():
    out.append(f'<symbol id="{k}" viewBox="0 0 1024 1024">{v}</symbol>')
out.append("</svg>")
(root / "assets/tokens.svg").write_text("\n".join(out))
print("wrote assets/tokens.svg", sum(len(s) for s in out), "bytes")
