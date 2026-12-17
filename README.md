# For You · A Garden That Never Wilts

[Open the garden](https://nvcwk.github.io/love-in-motion/) · [Open the earlier flower and butterfly animation](https://nvcwk.github.io/love-in-motion/flowers.html)

The camera descends into a meadow at sunset. At night the flowers light up and fireflies trace “for you” in the sky. The design and timing follow the supplied recording of @arpita_techai’s garden. The flowers and foliage were generated for this adaptation. The music is an excerpt from the supplied recording for personal playback. Rights to the music remain with its owners.

## Watch

Playback starts silently. Tap the speaker for music. Drag through the garden to leave a trail of light. Space pauses or resumes, M toggles sound, and R replays the sequence. With reduced motion enabled, press Play to begin. The final message stays visible until you replay.

## Develop

Run `python3 -m http.server 8080` at the repository root and open http://localhost:8080/. GitHub Pages serves the files directly from the root of `main`.

- `index.html` holds the opening caption, controls and styles. The two Cormorant Garamond subsets use the SIL Open Font License in `Cormorant-OFL.txt`.
- `meadow.js` defines the planting, camera keyframes, sunset, moon, petal lighting and glow shaders.
- `render.js` draws the meadow in WebGL 2 using the two flower and foliage texture sheets.
- `fireflies.js` animates the handwriting and heart outlines using paths and individual points of light.
- `cat.js` brings fireflies together into the pixel portrait in `kitten.png` as the lettering finishes. The cat stays among the roses until replay.
- `garden.js` handles playback, touch, optional audio, visibility and a fallback that dissolves between rendered views when WebGL 2 is unavailable.

## Earlier animation

A small, touch-responsive canvas animation based on the [flower and butterfly reference](https://www.instagram.com/share/F68i0G89D). This project contains a re-rendering of that composition for personal viewing. DM Mono ships under the included SIL Open Font License. The music comes from the provided recording.

### Run

Run `python3 -m http.server 8080` here and open http://localhost:8080/flowers.html. A web server serves the particle file over HTTP. No compilation or package installation is needed. For static hosting, serve this directory from the root of the site.

Tap or drag through the petals. Use the speaker to start the soundtrack. Space pauses or resumes, M toggles music and R replays the sequence. The page respects reduced motion by starting paused.

### Edit the drawing

- `flowers.js` generates the letters, dots, coloured tiles, butterfly and touch reactions. Change the alphabet near the top to use different characters.
- `app.js` controls timing, gestures, replay and music.
- `flowers.bin` stores the measured spacing, offsets and particle colours for 1,735 time steps at 30 fps. The glyphs themselves are drawn live. The source recording's covered edges have been cropped or faded.
- `tools/grid.tsv` contains the measured grid for each time step. To resample an aligned 448 × 800, 30 fps clip, place the clip at the project root as `input.mp4` and run the commands below from the root. The trace utility uses RGB24.
 
```sh
cd tools
g++ -std=c++17 -O3 trace.cpp -o trace
ffmpeg -loglevel error -i ../input.mp4 -an -pix_fmt rgb24 -f rawvideo - | ./trace > ../new-flowers.bin
```

The browser loads `flowers.bin`. Back it up before replacing it with a new trace.
