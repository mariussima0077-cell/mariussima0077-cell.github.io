# Ignis · V4
![Ignis](V4.gif)

[60 FPS](V4.mp4?raw=true) · [V3](Rig.gif) · [V3 skeleton](Bones.gif)

![V3 and V4 details](Compare.jpg)

Serve the repository root locally and open demo/ignis/index.html to scrub and toggle joints. Use Node with @napi-rs/canvas and FFmpeg in this directory to render.

```sh
node render.cjs | ffmpeg -f rawvideo -pix_fmt rgba -s 720x800 -r 60 -i - -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart preview.mp4
```

# Ignis · Solar Rebirth
![Solar Rebirth](Solar.gif)

[720p × 60 fps MP4](Solar.mp4?raw=true) · [Earlier battle comparison](../../Ignis.gif)

Standalone 5.2-second cinematic concept. Does not change combat timing.

To render from this directory with Node, @napi-rs/canvas and FFmpeg installed:

```sh
node scene.cjs | ffmpeg -f rawvideo -pix_fmt rgba -s 720x720 -r 60 -i - -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart preview.mp4
```
