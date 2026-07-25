const stage = document.querySelector(".stage");
const envelopeBtn = document.getElementById("envelopeBtn");
const letter = document.getElementById("letter");
const letterSheet = document.getElementById("letterContent");
const hint = document.getElementById("hint");

let isOpen = false;
let isAnimating = false;

function setOpen(open) {
  if (isAnimating || open === isOpen) return;

  isAnimating = true;
  isOpen = open;
  stage.classList.toggle("is-open", open);
  envelopeBtn.setAttribute("aria-expanded", String(open));
  envelopeBtn.setAttribute("aria-label", open ? "Zarfı kapat" : "Zarfı aç");
  letter.setAttribute("aria-hidden", String(!open));
  hint.textContent = open ? "" : "Zarfı açmak için dokun";

  if (open && letterSheet) {
    letterSheet.scrollTop = 0;
  }

  window.setTimeout(() => {
    isAnimating = false;
  }, open ? 1100 : 700);
}

envelopeBtn.addEventListener("click", (event) => {
  if (isOpen) {
    if (!event.target.closest(".letter-sheet")) {
      setOpen(false);
    }
    return;
  }

  setOpen(true);
});

letterSheet.addEventListener("click", (event) => {
  event.stopPropagation();
});

document.addEventListener("pointerdown", (event) => {
  if (!isOpen || isAnimating) return;
  if (event.target.closest(".letter-sheet")) return;
  setOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isOpen) {
    setOpen(false);
  }
});

window.setLetterContent = function setLetterContent({
  date = "25 Temmuz 2026",
  dateTime = "2026-07-25",
  greeting = "Zehram,",
  body = [],
  closing = "Seni çok seviyorum.",
  signature = "Yusuf Salih BAKIRCI",
} = {}) {
  const sheet = document.getElementById("letterContent");
  if (!sheet) return;

  const paragraphs = (Array.isArray(body) ? body : [body])
    .filter(Boolean)
    .map((text) => `<p>${escapeHtml(text)}</p>`)
    .join("");

  sheet.innerHTML = `
    <time class="letter-date" datetime="${escapeHtml(dateTime)}">${escapeHtml(date)}</time>
    <p class="letter-greeting">${escapeHtml(greeting)}</p>
    ${paragraphs}
    <p class="letter-closing">
      ${escapeHtml(closing)}<br />
      <span class="signature">${escapeHtml(signature)}</span>
    </p>
  `;
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
