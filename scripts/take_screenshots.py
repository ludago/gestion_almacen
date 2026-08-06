"""
Take screenshots of Gestión Almacén POS system.
"""
import subprocess
import time
import ctypes
import ctypes.wintypes
import os
import sys
from PIL import ImageGrab

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
exe_dir = os.path.join(BASE_DIR, r"dist-electron\win-unpacked")
EXE_PATH = None
for f in os.listdir(exe_dir):
    if f.endswith('.exe') and 'Almac' in f:
        EXE_PATH = os.path.join(exe_dir, f)
        break
SCREENSHOT_DIR = os.path.join(BASE_DIR, "screenshots")

KEYEVENTF_KEYUP = 0x0002

def set_clipboard(text):
    subprocess.run(['powershell', '-Command', f'Set-Clipboard -Value "{text}"'],
                    capture_output=True, timeout=5)

def key(vk):
    ctypes.windll.user32.keybd_event(vk, 0, 0, 0)
    time.sleep(0.03)
    ctypes.windll.user32.keybd_event(vk, 0, KEYEVENTF_KEYUP, 0)

def ctrl_key(vk):
    ctypes.windll.user32.keybd_event(0x11, 0, 0, 0)
    time.sleep(0.02)
    ctypes.windll.user32.keybd_event(vk, 0, 0, 0)
    time.sleep(0.02)
    ctypes.windll.user32.keybd_event(vk, 0, KEYEVENTF_KEYUP, 0)
    time.sleep(0.02)
    ctypes.windll.user32.keybd_event(0x11, 0, KEYEVENTF_KEYUP, 0)

def paste_text(text):
    set_clipboard(text)
    time.sleep(0.3)
    ctrl_key(0x56)  # Ctrl+V
    time.sleep(0.3)

def click(x, y):
    ctypes.windll.user32.SetCursorPos(int(x), int(y))
    time.sleep(0.15)
    ctypes.windll.user32.mouse_event(0x0002, 0, 0, 0, 0)  # down
    time.sleep(0.05)
    ctypes.windll.user32.mouse_event(0x0004, 0, 0, 0, 0)  # up
    time.sleep(0.5)

def get_window():
    for title in ["Gesti\u00f3n Almac\u00e9n", "Gesti"]:
        hwnd = ctypes.windll.user32.FindWindowW(None, title)
        if hwnd:
            rect = ctypes.wintypes.RECT()
            ctypes.windll.user32.GetWindowRect(hwnd, ctypes.byref(rect))
            ctypes.windll.user32.SetForegroundWindow(hwnd)
            time.sleep(0.5)
            return rect
    return None

def screenshot(name, wait=1.5):
    time.sleep(wait)
    rect = get_window()
    if rect:
        img = ImageGrab.grab(bbox=(rect.left, rect.top, rect.right, rect.bottom))
    else:
        img = ImageGrab.grab()
    path = os.path.join(SCREENSHOT_DIR, f"{name}.png")
    img.save(path, "PNG")
    print(f"  Saved: {name}.png ({img.size[0]}x{img.size[1]})")
    return path

def get_positions(rect):
    """Calculate key positions based on window rect"""
    x, y = rect.left, rect.top
    w = rect.right - rect.left
    h = rect.bottom - rect.top
    return {
        'center_x': x + w // 2,
        'login_user': (x + w // 2, y + 385),
        'login_pass': (x + w // 2, y + 443),
        'login_btn': (x + w // 2, y + 495),
        'sidebar': x + 115,
        'tabs_y': y + 95,
        'tab_venta': x + 295,
        'tab_reponer': x + 385,
        'tab_inventario': x + 505,
        'tab_panel': x + 620,
        'tab_caja': x + 710,
        'tab_users': x + 810,
    }

print("=== Gestión Almacén — Screenshot Generator ===\n")

if not EXE_PATH:
    print("ERROR: Could not find .exe!")
    sys.exit(1)
print(f"  EXE: {EXE_PATH}")

# Clean
if os.path.exists(SCREENSHOT_DIR):
    for f in os.listdir(SCREENSHOT_DIR):
        if f.endswith('.png'):
            os.remove(os.path.join(SCREENSHOT_DIR, f))
else:
    os.makedirs(SCREENSHOT_DIR)

# Launch
print("\nLaunching app...")
os.startfile(EXE_PATH)
time.sleep(8)

rect = get_window()
if not rect:
    print("ERROR: Could not find window!")
    sys.exit(1)

pos = get_positions(rect)
print(f"  Window: ({rect.left},{rect.top}) {rect.right-rect.left}x{rect.bottom-rect.top}")

# === 1. Login screen ===
print("\n[1/6] Login screen...")
screenshot("01_login", wait=1)

# === 2. Login process ===
print("\n  Logging in...")
# Click username field
click(pos['login_user'][0], pos['login_user'][1])
time.sleep(0.3)
# Select all and clear
ctrl_key(0x41)  # Ctrl+A
time.sleep(0.1)
key(0x2E)  # Delete
time.sleep(0.2)
paste_text("admin")
time.sleep(0.3)

# Click password field
click(pos['login_pass'][0], pos['login_pass'][1])
time.sleep(0.3)
ctrl_key(0x41)
time.sleep(0.1)
key(0x2E)
time.sleep(0.2)
paste_text("admin")
time.sleep(0.3)

# Click Entrar button
click(pos['login_btn'][0], pos['login_btn'][1])
time.sleep(5)

# === 3. POS (default tab) ===
print("[2/6] POS (Venta)...")
rect = get_window()
if rect:
    pos = get_positions(rect)
screenshot("02_pos", wait=2)

# === 4. Reponer tab ===
print("[3/6] Reponer...")
click(pos['tab_reponer'], pos['tabs_y'])
time.sleep(2)
screenshot("03_reponer", wait=1)

# === 5. Inventario tab ===
print("[4/6] Inventario...")
click(pos['tab_inventario'], pos['tabs_y'])
time.sleep(2)
screenshot("04_inventario", wait=1)

# === 6. Panel tab ===
print("[5/6] Panel...")
click(pos['tab_panel'], pos['tabs_y'])
time.sleep(2)
screenshot("05_panel", wait=1)

# === 7. Caja tab (only owner) ===
print("[6/6] Caja...")
click(pos['tab_caja'], pos['tabs_y'])
time.sleep(2)
screenshot("06_caja", wait=1)

print("\n=== Done! ===")
for f in sorted(os.listdir(SCREENSHOT_DIR)):
    if f.endswith('.png'):
        sz = os.path.getsize(os.path.join(SCREENSHOT_DIR, f))
        print(f"  {f} ({sz//1024}KB)")
