const stage = document.querySelector(".stage");
const envelopeBtn = document.getElementById("envelopeBtn");
const letter = document.getElementById("letter");
const letterSheet = document.getElementById("letterContent");
const hint = document.getElementById("hint");

const YOUTUBE_VIDEO_ID = "T1bDNsX6_lA";
const MUSIC_END_SEC = 64; // 1:04

let isOpen = false;
let isAnimating = false;
let ytPlayer = null;
let musicStarted = false;
let musicStopped = false;
let musicWatchTimer = null;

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

function stopMusic() {
  if (musicStopped) return;
  musicStopped = true;

  if (musicWatchTimer) {
    window.clearInterval(musicWatchTimer);
    musicWatchTimer = null;
  }

  try {
    ytPlayer?.pauseVideo();
    ytPlayer?.stopVideo();
  } catch (_) {
    /* ignore */
  }
}

function watchMusicProgress() {
  if (musicWatchTimer || musicStopped || !ytPlayer) return;

  musicWatchTimer = window.setInterval(() => {
    try {
      const current = ytPlayer.getCurrentTime?.() ?? 0;
      if (current >= MUSIC_END_SEC) {
        stopMusic();
      }
    } catch (_) {
      /* ignore */
    }
  }, 250);
}

function startMusic() {
  if (musicStopped || !ytPlayer) return;

  try {
    ytPlayer.unMute?.();
    ytPlayer.setVolume?.(100);
    ytPlayer.playVideo();
  } catch (_) {
    /* ignore — tarayıcı otomatik sesi engelleyebilir */
  }
}

function onPlayerReady() {
  startMusic();
}

function onPlayerStateChange(event) {
  // 1 = PLAYING
  if (event.data === 1 && !musicStarted) {
    musicStarted = true;
    watchMusicProgress();
  }

  // 0 = ENDED (end param veya video bitti)
  if (event.data === 0) {
    stopMusic();
  }
}

window.onYouTubeIframeAPIReady = function onYouTubeIframeAPIReady() {
  ytPlayer = new YT.Player("youtube-player", {
    width: 320,
    height: 180,
    videoId: YOUTUBE_VIDEO_ID,
    playerVars: {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      start: 0,
      end: MUSIC_END_SEC,
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
    },
  });
};

document.addEventListener("pointerdown", () => {
  if (!musicStopped) startMusic();
});

document.addEventListener("keydown", () => {
  if (!musicStopped) startMusic();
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
