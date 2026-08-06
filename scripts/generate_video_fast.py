"""Generate optimized MP4 video from slides."""
import os
from PIL import Image
from moviepy import ImageClip, concatenate_videoclips

OUTPUT_DIR = r"C:\Users\User\Documents\Gestion_Almacen_Presentacion"
VIDEO_PATH = os.path.join(OUTPUT_DIR, "Gestion_Almacen_Presentacion.mp4")
TEMP_DIR = os.path.join(OUTPUT_DIR, "temp_resize")
os.makedirs(TEMP_DIR, exist_ok=True)

# Resize all slides to 1280x720 for faster encoding
print("Resizing slides to 1280x720...")
slide_files = sorted([f for f in os.listdir(OUTPUT_DIR) if f.startswith("slide_") and f.endswith(".png")])
resized_paths = []
for f in slide_files:
    src = os.path.join(OUTPUT_DIR, f)
    dst = os.path.join(TEMP_DIR, f)
    img = Image.open(src)
    img = img.resize((1280, 720), Image.LANCZOS)
    img.save(dst, "PNG")
    resized_paths.append(dst)
    print(f"  Resized: {f}")

# Duration per slide
durations = [5, 6, 7, 7, 7, 6, 6, 6, 6, 5]

print(f"\nCreating {len(resized_paths)} clips...")
clips = []
for path, dur in zip(resized_paths, durations):
    clips.append(ImageClip(path, duration=dur))

final = concatenate_videoclips(clips, method="compose")

print("Writing MP4 (optimized: 12fps, 720p)...")
final.write_videofile(
    VIDEO_PATH,
    fps=12,
    codec="libx264",
    audio=False,
    preset="fast",
    bitrate="2000k",
    logger="bar"
)

# Cleanup temp
import shutil
shutil.rmtree(TEMP_DIR, ignore_errors=True)

sz = os.path.getsize(VIDEO_PATH)
print(f"\nDone! {VIDEO_PATH}")
print(f"Size: {sz // (1024*1024)} MB")
