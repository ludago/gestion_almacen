"""
Generate MP4 video from presentation slides using moviepy v2.
"""
import os
from moviepy import ImageClip, concatenate_videoclips, CompositeVideoClip, TextClip

OUTPUT_DIR = r"C:\Users\User\Documents\Gestion_Almacen_Presentacion"
VIDEO_PATH = os.path.join(OUTPUT_DIR, "Gestion_Almacen_Presentacion.mp4")

# Duration per slide (seconds)
DURATIONS = {
    "slide_01_title.png": 5,
    "slide_02_login.png": 6,
    "slide_03_pos.png": 7,
    "slide_04_inventario.png": 7,
    "slide_05_panel.png": 7,
    "slide_06_caja.png": 6,
    "slide_07_usuarios.png": 6,
    "slide_08_seguridad.png": 6,
    "slide_09_tech.png": 6,
    "slide_10_cierre.png": 5,
}

print("=== Generating MP4 Video ===\n")

clips = []
for filename, duration in DURATIONS.items():
    filepath = os.path.join(OUTPUT_DIR, filename)
    if os.path.exists(filepath):
        clip = ImageClip(filepath, duration=duration)
        clips.append(clip)
        print(f"  Added: {filename} ({duration}s)")
    else:
        print(f"  MISSING: {filename}")

if not clips:
    print("ERROR: No clips found!")
    exit(1)

# Concatenate with crossfade
print(f"\nConcatenating {len(clips)} clips...")
final = concatenate_videoclips(clips, method="compose")

# Write video
print(f"Writing video to {VIDEO_PATH}...")
final.write_videofile(
    VIDEO_PATH,
    fps=24,
    codec="libx264",
    audio=False,
    preset="medium",
    bitrate="5000k",
    logger="bar"
)

print(f"\n=== Video saved: {VIDEO_PATH} ===")
sz = os.path.getsize(VIDEO_PATH)
print(f"Size: {sz // (1024*1024)} MB")
