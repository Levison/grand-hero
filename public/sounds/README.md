# Hero-screen UI sounds

`BUTTON.wav` is the original hero-screen click from this machine's Heroes III Complete install:

`C:\GOG Games\HoMM 3 Complete\Data\Heroes3.snd`

That file is the GOG sound catalog (a count, then 48-byte entries: 40-byte name, offset, size), entry name `BUTTON`, offset 10918216, 1740 bytes. The payload is IMA ADPCM, 22050 Hz, mono, about 0.15 s. Browsers do not decode that WAV tag, so `public/sounds/BUTTON.wav` is the same clip decoded to 16-bit PCM. The untouched archive bytes are `local-assets/BUTTON.adpcm.wav`.

Commit `BUTTON.wav` so GitHub Pages can play the click. Keep the archive dump and other extracts in `local-assets/`. Do not invent a substitute click.

## Spell-book page turns

`C:\GOG Games\HoMM 3 Complete\Data\VIDEO.VID` holds `PGTRNLFT.SMK` (offset 610613660, 413796 bytes) and `PGTRNRGH.SMK` (offset 611027456, 408028 bytes). Copies are in `local-assets/page-turn/`. Both are SMK2, 592×544, 9 frames, and every Smacker audio-size field is 0. ffmpeg sees a video stream and no audio. `HotA.vid` does not contain these names. `PLAYTURN` in `Heroes3.snd` is an unused multiplayer cue, not a page turn.

VCMI plays those videos with `playAudio = false` (`CSpellWindow::turnPageLeft` / `turnPageRight`). There is no track to enable and no track to extract. Page turns stay silent.

See GitHub issues #12 and #13.
