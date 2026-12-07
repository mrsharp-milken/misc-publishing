from PIL import Image, ImageDraw
import math

SIZE, BORDER, RADIUS, LINE = 400, 20, 24, 20
GRAY, BG = (0x66, 0x66, 0x66), (255, 255, 255)
S = 4  # supersample factor for smooth edges

big = SIZE * S
img = Image.new("RGB", (big, big), BG)
d = ImageDraw.Draw(img)

# Border: outer rounded rect in gray, inner rounded rect in background
d.rounded_rectangle([0, 0, big - 1, big - 1], radius=RADIUS * S, fill=GRAY)
inner_r = max(RADIUS - BORDER, 4)
d.rounded_rectangle([BORDER * S, BORDER * S, big - BORDER * S - 1, big - BORDER * S - 1],
                    radius=inner_r * S, fill=BG)

# X: two LINE-wide diagonals, drawn as polygons (corner to corner)
def diagonal(p0, p1):
    (x0, y0), (x1, y1) = p0, p1
    dx, dy = x1 - x0, y1 - y0
    n = math.hypot(dx, dy)
    ox, oy = -dy / n * LINE * S / 2, dx / n * LINE * S / 2
    d.polygon([(x0 + ox, y0 + oy), (x1 + ox, y1 + oy), (x1 - ox, y1 - oy), (x0 - ox, y0 - oy)], fill=GRAY)

diagonal((0, 0), (big, big))
diagonal((big, 0), (0, big))

# Clip everything to the rounded outer shape (square corners outside become white)
mask = Image.new("L", (big, big), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, big - 1, big - 1], radius=RADIUS * S, fill=255)
out = Image.new("RGB", (big, big), BG)
out.paste(img, mask=mask)

out.resize((SIZE, SIZE), Image.LANCZOS).save("placeholder.png")
