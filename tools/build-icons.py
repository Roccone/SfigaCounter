"""Build the app icons (assets/icons/*.png) from the auto-fail token in assets/tokens.svg.
Needs macOS with Google Chrome: Chrome draws the SVG, sips makes the small size."""
import pathlib, subprocess, tempfile
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "assets/icons"
out.mkdir(exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
sprite = (root / "assets/tokens.svg").read_text()

def token(r):   # token of radius r with the amber ring, in the middle of 512 x 512
    return (f'<circle cx="256" cy="256" r="{r + 10}" fill="#FFBF00"/><circle cx="256" cy="256" r="{r + 3}" fill="#070b0f"/>'
            f'<use href="#tok-tentacle" x="{256 - r}" y="{256 - r}" width="{2 * r}" height="{2 * r}"/>')

NIGHT = ('<defs><radialGradient id="night" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#22323f"/>'
         '<stop offset="1" stop-color="#070b0f"/></radialGradient></defs><rect width="512" height="512" fill="url(#night)"/>')
icons = {
    "icon-512": token(244),                # round, transparent corners
    "maskable-512": NIGHT + token(186),    # Android cuts the edges: keep inside the safe circle (radius 204)
}
with tempfile.TemporaryDirectory() as tmp:
    for name, drawing in icons.items():
        page = pathlib.Path(tmp, name + ".html")
        page.write_text(f'<body style="margin:0">{sprite}<svg width="512" height="512" style="display:block">{drawing}</svg>')
        subprocess.run([CHROME, "--headless", "--disable-gpu", f"--user-data-dir={tmp}/profile", "--window-size=512,512",
                        "--default-background-color=00000000", f"--screenshot={out / name}.png", page.as_uri()],
                       check=True, stderr=subprocess.DEVNULL)
subprocess.run(["sips", "-z", "192", "192", str(out / "icon-512.png"), "--out", str(out / "icon-192.png")],
               check=True, stdout=subprocess.DEVNULL)
print("wrote", *sorted(p.name for p in out.iterdir()))
