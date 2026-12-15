# For You

A small, touch-responsive canvas animation based on the [flower and butterfly reference](https://www.instagram.com/share/F68i0G89D). This project contains a re-rendering of that composition for personal viewing. DM Mono ships under the included SIL Open Font License. The music comes from the provided recording.

## Run

Run `python3 -m http.server 8080` here and open http://localhost:8080/. A web server serves the particle file over HTTP. No compilation or package installation is needed. For static hosting, serve this directory from the root of the site.

Tap or drag through the petals. Use the speaker to start the soundtrack. Space pauses or resumes, M toggles music and R replays the sequence. The page respects reduced motion by starting paused.

## Edit the drawing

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
