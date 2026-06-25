# Remotion Audio Timeline Tools

## Install

```bash
npm install
python -m pip install -r requirements.txt
```

This project uses ffmpeg through `ffmpeg-static` for video export. If your local environment needs a system ffmpeg, install one with:

```bash
winget install Gyan.FFmpeg
```

or:

```bash
choco install ffmpeg
```

## Audio Transcription

```bash
npm run transcribe -- /audio/001.mp3
```

Specify language when needed:

```bash
npm run transcribe -- /audio/001.mp3 --language zh
```

Outputs:

```text
subtitles/001.srt
subtitles/001.segments.json
subtitles/001.transcript.txt
```

## Lottie Preview

Put Lottie JSON files in:

```text
public/lottie/
```

Run:

```bash
npm run lottie:preview
```

Then open:

```text
http://localhost:3000/lottie-preview/
```

The preview command regenerates `src/data/lottie-files.json` before starting Vite.

Metadata for titles, tags, and notes lives in:

```text
src/data/lottie-meta.json
```

## Lottie To Transparent MOV

Canva and CapCut/Jianying do not reliably preserve transparent WebM alpha during playback/import. This project now exports only transparent MOV files for Lottie conversion.

The conversion pipeline is:

```text
Lottie JSON -> transparent PNG frames -> ProRes 4444 MOV
```

MOV uses ProRes 4444 with an alpha channel. The files are larger than WebM, but compatibility with Jianying is better.

Put Lottie JSON files in:

```text
public/lottie/
```

Run:

```bash
npm run lottie:mov
```

Outputs:

```text
output/mov/<same-relative-path>.mov
```

Defaults:

- Size: `512x512`
- Output fps: `30`
- Format: `mov`
- Codec: `ProRes 4444`
- Duration: original Lottie duration from `op`, `ip`, and `fr`
- Loops: `1`

Custom size:

```bash
npm run lottie:mov -- --width 720 --height 720
```

Custom loop count:

```bash
npm run lottie:mov -- --loops 3
```

For each file, the command prints:

- File name
- Original Lottie duration
- Output fps
- Output frame count
- Output MOV path
- File size

The script requires valid Lottie timing fields:

```text
ip
op
fr
```

If any of these fields are missing or invalid, conversion stops with a clear error.
