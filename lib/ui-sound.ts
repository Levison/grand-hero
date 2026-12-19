import { publicPath } from "@/lib/public-path";

/**
 * Hero-screen UI sounds.
 *
 * Original map (VCMI CHeroWindow / CButton / CSpellWindow):
 * - Real chrome buttons → BUTTON.wav
 * - Slots, stacks, skills, stats, in-book tabs → silent
 * - Spell-book page turns → PGTRNLFT.SMK / PGTRNRGH.SMK in Data/VIDEO.VID.
 *   On this install both are silent SMK2 clips (every Smacker audio-size
 *   field is 0; ffmpeg reports no audio stream). VCMI also passes
 *   playAudio=false. Nothing to play, and no substitute WAV.
 *
 * public/sounds/BUTTON.wav is that click, decoded from the archive's
 * IMA ADPCM (format 17) to 16-bit PCM so the browser can play it.
 * The untouched archive bytes are local-assets/BUTTON.adpcm.wav.
 * Missing assets fail soft.
 */

let button: HTMLAudioElement | null = null;
let loadState: "idle" | "loading" | "ready" | "missing" = "idle";

function buttonUrl() {
  return publicPath("/sounds/BUTTON.wav");
}

export function preloadUiSounds() {
  if (typeof Audio === "undefined") return;
  if (loadState !== "idle") return;
  loadState = "loading";
  const audio = new Audio(buttonUrl());
  audio.preload = "auto";
  audio.addEventListener(
    "canplaythrough",
    () => {
      button = audio;
      loadState = "ready";
    },
    { once: true },
  );
  audio.addEventListener(
    "error",
    () => {
      button = null;
      loadState = "missing";
    },
    { once: true },
  );
  // Kick the network fetch.
  audio.load();
}

/** Play the original BUTTON.wav click. No-op if the file is absent. */
export function playButtonSound() {
  if (typeof Audio === "undefined") return;
  if (loadState === "idle") preloadUiSounds();
  if (loadState === "missing" || !button) return;
  try {
    button.currentTime = 0;
    void button.play().catch(() => {
      /* autoplay / missing — soft fail */
    });
  } catch {
    /* soft fail */
  }
}
