# Ignis · Skeletal animation
![Ignis](Rig.gif)

[60 FPS video](Rig.mp4?raw=true) · [Joints](Bones.gif)

Open index.html from a local server at the repository root for playback, scrubbing, slow motion and skeleton overlays. No changes to the game. Render with the same command below using render.cjs instead of scene.cjs.

# Ignis · Solar Rebirth
![Solar Rebirth](Solar.gif)

[720p × 60 fps MP4](Solar.mp4?raw=true) · [Earlier battle comparison](../../Ignis.gif)

Standalone 5.2-second cinematic concept. Does not change combat timing.

To render from this directory with Node, @napi-rs/canvas and FFmpeg installed:

```sh
node scene.cjs | ffmpeg -f rawvideo -pix_fmt rgba -s 720x720 -r 60 -i - -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart preview.mp4
```
