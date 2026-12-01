// Injects the token sprite (assets/tokens.svg, built by tools/build-tokens.py) into the page,
// so <svg><use href="#tok-elder"/></svg> works everywhere. Ids: tok-elder, tok-tentacle, tok-other.
export async function loadTokens(base = "") {
  const res = await fetch(base + "assets/tokens.svg");
  document.body.insertAdjacentHTML("afterbegin", await res.text());
}
