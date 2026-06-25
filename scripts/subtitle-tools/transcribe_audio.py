#!/usr/bin/env python
import argparse
import json
import shutil
import sys
from pathlib import Path

SUPPORTED_EXTENSIONS = {".mp3", ".wav", ".m4a"}
DEFAULT_MAX_CHARS = 18
DEFAULT_MIN_DURATION = 1.2


def resolve_project_path(raw_path: str, root: Path) -> Path:
    value = raw_path.strip().replace("\\", "/")
    if value.startswith("/") and not value.startswith("//"):
        return root / value.lstrip("/")
    path = Path(raw_path)
    return path if path.is_absolute() else root / path


def normalize_text(text: str) -> str:
    return " ".join(text.replace("\n", " ").split()).strip()


def display_len(text: str) -> int:
    return len(text.replace(" ", ""))


def split_text_for_subtitles(text: str, max_chars: int) -> list[str]:
    text = normalize_text(text)
    if not text:
        return []

    punctuation = set("，。！？；：、,.!?;:")
    chunks = []
    current = ""

    for char in text:
        current += char
        if char in punctuation or display_len(current) >= max_chars:
            chunks.append(current.strip())
            current = ""

    if current.strip():
        chunks.append(current.strip())

    result = []
    for chunk in chunks:
        while display_len(chunk) > max_chars:
            cut = find_cut_position(chunk, max_chars)
            result.append(chunk[:cut].strip())
            chunk = chunk[cut:].strip()
        if chunk:
            result.append(chunk)
    return result


def find_cut_position(text: str, max_chars: int) -> int:
    visible_count = 0
    last_space = -1
    for index, char in enumerate(text):
        if char == " ":
            last_space = index
            continue
        visible_count += 1
        if visible_count >= max_chars:
            return last_space if last_space > 0 else index + 1
    return len(text)


def allocate_times(start: float, end: float, parts: list[str]) -> list[dict]:
    duration = max(end - start, 0.01)
    weights = [max(display_len(part), 1) for part in parts]
    total = sum(weights)

    timeline = []
    cursor = start
    for index, part in enumerate(parts):
        if index == len(parts) - 1:
            part_end = end
        else:
            part_end = cursor + duration * (weights[index] / total)
        timeline.append({"start": round(cursor, 3), "end": round(part_end, 3), "text": part})
        cursor = part_end
    return timeline


def merge_short_segments(segments: list[dict], max_chars: int, min_duration: float) -> list[dict]:
    merged = []
    index = 0

    while index < len(segments):
        current = dict(segments[index])

        while index + 1 < len(segments):
            next_segment = segments[index + 1]
            combined_text = (current["text"] + next_segment["text"]).strip()
            current_duration = current["end"] - current["start"]
            combined_len = display_len(combined_text)

            should_merge = current_duration < min_duration and combined_len <= max_chars
            should_force_merge = current_duration < 0.8 and combined_len <= max_chars + 6

            if not should_merge and not should_force_merge:
                break

            current["end"] = next_segment["end"]
            current["text"] = combined_text
            index += 1

        merged.append(current)
        index += 1

    if len(merged) > 1 and merged[-1]["end"] - merged[-1]["start"] < 0.8:
        previous = merged[-2]
        last = merged[-1]
        combined_text = (previous["text"] + last["text"]).strip()
        if display_len(combined_text) <= max_chars + 6:
            previous["end"] = last["end"]
            previous["text"] = combined_text
            merged.pop()

    return merged


def postprocess_segments(raw_segments: list[dict], max_chars: int, min_duration: float) -> list[dict]:
    processed = []
    for segment in raw_segments:
        text = normalize_text(segment["text"])
        if not text:
            continue
        parts = split_text_for_subtitles(text, max_chars)
        processed.extend(allocate_times(segment["start"], segment["end"], parts))

    processed = merge_short_segments(processed, max_chars, min_duration)
    return [
        {
            "start": round(float(segment["start"]), 3),
            "end": round(float(segment["end"]), 3),
            "text": normalize_text(segment["text"]),
        }
        for segment in processed
        if normalize_text(segment["text"])
    ]


def format_timestamp(seconds: float) -> str:
    milliseconds = int(round(seconds * 1000))
    hours = milliseconds // 3_600_000
    milliseconds %= 3_600_000
    minutes = milliseconds // 60_000
    milliseconds %= 60_000
    secs = milliseconds // 1000
    millis = milliseconds % 1000
    return f"{hours:02}:{minutes:02}:{secs:02},{millis:03}"


def wrap_srt_text(text: str, max_chars: int) -> str:
    if display_len(text) <= max_chars:
        return text

    cut = find_cut_position(text, max(1, display_len(text) // 2))
    first = text[:cut].strip()
    second = text[cut:].strip()
    return f"{first}\n{second}" if second else first


def write_srt(path: Path, segments: list[dict], max_chars: int) -> None:
    lines = []
    for index, segment in enumerate(segments, start=1):
        lines.extend(
            [
                str(index),
                f"{format_timestamp(segment['start'])} --> {format_timestamp(segment['end'])}",
                wrap_srt_text(segment["text"], max_chars),
                "",
            ]
        )
    path.write_text("\n".join(lines), encoding="utf-8")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Transcribe audio into SRT, Remotion segments JSON, and transcript TXT."
    )
    parser.add_argument("input", help="Audio file path. Supports mp3, wav, and m4a.")
    parser.add_argument("--language", default="zh", help="Whisper language code. Default: zh.")
    parser.add_argument("--model", default="small", help="faster-whisper model size. Default: small.")
    parser.add_argument("--srt-dir", default="workflow/srt", help="SRT output directory.")
    parser.add_argument("--segments-dir", default="workflow/segments", help="segments.json output directory.")
    parser.add_argument("--transcript-dir", default="workflow/prompts", help="Transcript TXT output directory.")
    parser.add_argument("--max-chars", type=int, default=DEFAULT_MAX_CHARS, help="Max visible chars per subtitle.")
    parser.add_argument(
        "--min-duration",
        type=float,
        default=DEFAULT_MIN_DURATION,
        help="Merge subtitles shorter than this when possible.",
    )
    return parser.parse_args()


def main() -> int:
    root = Path.cwd()
    args = parse_args()

    if shutil.which("ffmpeg") is None:
        print(
            "ERROR: ffmpeg was not found. Please install ffmpeg and make sure it is available in PATH.\n"
            "Windows options:\n"
            "  winget install Gyan.FFmpeg\n"
            "  choco install ffmpeg",
            file=sys.stderr,
        )
        return 2

    audio_path = resolve_project_path(args.input, root)
    if audio_path.suffix.lower() not in SUPPORTED_EXTENSIONS:
        print("ERROR: unsupported audio format. Use mp3, wav, or m4a.", file=sys.stderr)
        return 2
    if not audio_path.exists():
        print(f"ERROR: input file not found: {audio_path}", file=sys.stderr)
        return 2

    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print(
            "ERROR: faster-whisper is not installed. Run: python -m pip install -r requirements.txt",
            file=sys.stderr,
        )
        return 2

    srt_dir = resolve_project_path(args.srt_dir, root)
    segments_dir = resolve_project_path(args.segments_dir, root)
    transcript_dir = resolve_project_path(args.transcript_dir, root)
    for output_dir in (srt_dir, segments_dir, transcript_dir):
        output_dir.mkdir(parents=True, exist_ok=True)

    base_name = audio_path.stem
    srt_path = srt_dir / f"{base_name}.srt"
    segments_path = segments_dir / f"{base_name}.segments.json"
    transcript_path = transcript_dir / f"{base_name}.transcript.txt"

    print(f"Loading faster-whisper model: {args.model}")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    print(f"Transcribing: {audio_path}")
    segments_iter, info = model.transcribe(
        str(audio_path),
        language=args.language,
        vad_filter=True,
        word_timestamps=False,
        beam_size=5,
        condition_on_previous_text=True,
    )

    raw_segments = [
        {"start": float(segment.start), "end": float(segment.end), "text": normalize_text(segment.text)}
        for segment in segments_iter
    ]

    segments = postprocess_segments(raw_segments, args.max_chars, args.min_duration)
    transcript = "\n".join(segment["text"] for segment in segments)

    write_srt(srt_path, segments, args.max_chars)
    segments_path.write_text(json.dumps(segments, ensure_ascii=False, indent=2), encoding="utf-8")
    transcript_path.write_text(transcript + ("\n" if transcript else ""), encoding="utf-8")

    print(f"Detected language: {info.language} ({info.language_probability:.2f})")
    print(f"Wrote: {srt_path}")
    print(f"Wrote: {segments_path}")
    print(f"Wrote: {transcript_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
