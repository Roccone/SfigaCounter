// Small helpers to build the page.
export const $ = id => document.getElementById(id);

// Create an element. Text goes through textContent, so a name can never be read as HTML.
export function make(tag, className = "", text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

export function makeButton(className, text, onClick) {
  const button = make("button", className, text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

// A name that becomes a text field when tapped. Enter or a tap elsewhere keeps the new name,
// Esc or an empty field keeps the old one.
export function makeEditable({ className, value, max, label, onChange }) {
  const box = make("div", `editable ${className}`);
  const show = () => {
    const button = makeButton("editable-name", value, edit);
    button.ariaLabel = `${label}: ${value}. Modifica`;
    box.replaceChildren(button);
  };
  function edit() {
    const input = make("input");
    input.value = value;
    input.maxLength = max;
    input.ariaLabel = label;
    input.enterKeyHint = "done";
    input.autocomplete = "off";
    input.addEventListener("keydown", e => {
      if (e.key === "Escape") input.value = value;
      if (e.key === "Enter" || e.key === "Escape") input.blur();
    });
    input.addEventListener("blur", () => {
      const text = input.value.trim();
      const changed = text && text !== value;
      if (changed) value = text;
      show();
      if (changed) onChange(value);
    }, { once: true });
    box.replaceChildren(input);
    input.focus();
    input.select();
  }
  show();
  return box;
}

// Yes/No question. Returns a promise: true only for yes (Esc and Android back mean no).
export function askYesNo(text, yes, no) {
  return new Promise(resolve => {
    const dialog = make("dialog", "ask");
    const answer = value => { dialog.close(); dialog.remove(); resolve(value); };
    const row = make("div", "ask-buttons");
    row.append(
      makeButton("btn-secondary", no, () => answer(false)),
      makeButton("btn-secondary", yes, () => answer(true)),
    );
    dialog.append(make("p", "", text), row);
    dialog.addEventListener("cancel", e => { e.preventDefault(); answer(false); });
    document.body.append(dialog);
    dialog.showModal();
  });
}
