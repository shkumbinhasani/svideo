# Rendering Guide

## Basic Usage

```bash
bun run svideo render myfile.sv.ts --fps 60 --out output.mp4
```

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--fps <n>` | Frame rate | 60 |
| `--out <file>` | Output path | out.mp4 |
| `--preset <name>` | Encoding preset | h264 |
| `--crf <n>` | Quality (0-51, lower=better) | 18 |
| `--audio <file>` | Audio to mux | - |
| `--start <s>` | Start time | 0 |
| `--end <s>` | End time | duration |

## Presets

| Preset | Use Case | Notes |
|--------|----------|-------|
| `h264` | General, web, social | Default, widely compatible |
| `h264_hw` | Fast encoding (macOS) | Uses VideoToolbox |
| `prores` | Editing workflows | Lossless, large files |
| `webm` | Web with transparency | VP9 codec |

## Examples

```bash
# High quality H.264
svideo render scene.sv.ts --fps 60 --crf 15 --out video.mp4

# Quick preview
svideo render scene.sv.ts --fps 24 --preset h264_hw --out preview.mp4

# ProRes for editing
svideo render scene.sv.ts --fps 30 --preset prores --out edit.mov

# With audio
svideo render scene.sv.ts --fps 60 --audio music.mp3 --out video.mp4

# Partial render
svideo render scene.sv.ts --start 2 --end 5 --out clip.mp4
```

## Multi-Scene Stitching

Combine multiple scenes into one video:

```bash
svideo stitch scene1.sv.ts scene2.sv.ts scene3.sv.ts --fps 30 --out video.mp4
```

## Raw Output

### Frames to stdout
```bash
svideo frames myfile.sv.ts --fps 60 | \
  ffmpeg -f rawvideo -pix_fmt rgba -s 1920x1080 -r 60 -i - \
  -c:v libx264 -crf 18 output.mp4
```

### PNG sequence
```bash
svideo pngs myfile.sv.ts --fps 60 --out-dir frames/
# Creates frames/frame_000001.png, frame_000002.png, ...
```

## Custom ffmpeg

```bash
# GIF
svideo frames anim.sv.ts --fps 15 | \
  ffmpeg -f rawvideo -pix_fmt rgba -s 1920x1080 -r 15 -i - \
  -vf "split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" \
  output.gif

# HEVC
svideo frames anim.sv.ts --fps 60 | \
  ffmpeg -f rawvideo -pix_fmt rgba -s 1920x1080 -r 60 -i - \
  -c:v libx265 -crf 22 -tag:v hvc1 output.mp4
```

## Performance

1. **Use dev server for iteration:** `svideo dev myfile.sv.ts`
2. **Test at lower FPS first:** `--fps 24`
3. **Use hardware encoding:** `--preset h264_hw` (macOS)
4. **Limit threads if needed:** `RAYON_NUM_THREADS=4 svideo render ...`

## Troubleshooting

**"ffmpeg not found"**
```bash
brew install ffmpeg  # macOS
apt install ffmpeg   # Linux
```

**"svideo-core not found"**
```bash
cargo build --release
```

**Slow rendering**
- Check scene complexity
- Try `--preset h264_hw`
- Reduce resolution for testing
