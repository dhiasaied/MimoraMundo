"""Rebuild the website posters from the channel thumbnails with every animal painted out.
Usage: python scripts/clean_posters.py <folder with the original thumbnails>. Originals are only read."""
import math, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC = sys.argv[1]
F = {'potty': 'autism_potty_training_social_story_thumbnail_final', 'shapes': 'gentle_shapes_matching_game_thumbnail',
     'homework': 'homework_transitions_thumbnail_final', 'calm': 'how_to_calm_autistic_child_thumbnail',
     'school': 'my_school_day_social_story_thumbnail', 'sensory': 'sensory_play_ideas_autism_thumbnail_final'}
S = 4  # supersampling for drawn shapes

def mask(size, fn, blur=0):
    m = Image.new('L', (size[0] * S, size[1] * S)); fn(ImageDraw.Draw(m)); m = m.resize(size, Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
def poly(p): return lambda d: d.polygon([(x * S, y * S) for x, y in p], fill=255)
def oval(*b): return lambda d: d.ellipse([v * S for v in b], fill=255)
def star(cx, cy, r, n=5, k=.5, rot=0):
    return poly([(cx + math.sin(i * math.pi / n + rot) * (r if i % 2 == 0 else r * k), cy - math.cos(i * math.pi / n + rot) * (r if i % 2 == 0 else r * k)) for i in range(n * 2)])
def fill(im, m, c): im.paste(Image.new('RGB', im.size, c), (0, 0), m)
def inpaint(im, m, r=5):
    a = cv2.inpaint(np.array(im)[:, :, ::-1].copy(), (np.array(m) > 40).astype('uint8') * 255, r, cv2.INPAINT_TELEA)
    return Image.fromarray(a[:, :, ::-1])
def clone(im, pts, to, scale=1, rot=0, flip=False, blur=1.2, shade=None):
    """copy a cut-out polygon to a new centre"""
    xs, ys = zip(*pts); box = (min(xs), min(ys), max(xs), max(ys))
    cut = im.crop(box).convert('RGBA'); cut.putalpha(mask(im.size, poly(pts), blur).crop(box))
    if flip: cut = cut.transpose(Image.FLIP_LEFT_RIGHT)
    cut = cut.resize((int(cut.width * scale), int(cut.height * scale)), Image.LANCZOS).rotate(rot, Image.BICUBIC, expand=True)
    if shade:
        x, y = to; sh = mask(im.size, oval(x - cut.width * .5, y + cut.height * .28, x + cut.width * .5, y + cut.height * .56), 8)
        im.paste(Image.new('RGB', im.size, shade), (0, 0), sh.point(lambda v: v * .45))
    im.paste(cut, (int(to[0] - cut.width / 2), int(to[1] - cut.height / 2)), cut)

P = {k: Image.open(f'{SRC}/{v}.jpeg').convert('RGB') for k, v in F.items()}

im = P['shapes']  # bear picture -> a sun
fill(im, mask(im.size, lambda d: d.rectangle([v * S for v in (431, 44, 526, 156)], fill=255), 2), im.getpixel((430, 60)))
fill(im, mask(im.size, star(479, 100, 36, 10, .72), 1), '#eeb45e'); fill(im, mask(im.size, oval(457, 78, 501, 122), 1), '#f6cd7c')

im = P['calm']  # octopus toy -> a second mushroom lamp
im = P['calm'] = inpaint(im, mask(im.size, poly([(150, 655), (190, 560), (245, 552), (305, 570), (312, 640), (352, 670), (345, 692), (270, 696), (150, 694)])), 7)
clone(im, [(734, 612), (738, 588), (756, 568), (780, 562), (805, 572), (821, 605), (812, 617), (793, 617), (796, 640), (807, 644), (805, 656), (770, 661), (757, 655), (756, 642), (760, 614)], (250, 618), 1.5, 0, True, shade='#6b4a40')

im = P['school']
im = P['school'] = inpaint(im, mask(im.size, oval(368, 254, 440, 330)), 6)            # plush on the shelf
fill(im, mask(im.size, oval(322, 640, 384, 694), 3), '#3f9cc4')                        # cereal box
fill(im, mask(im.size, star(353, 664, 22, 8, .68), 1), '#ffd166')
im = P['school'] = inpaint(im, mask(im.size, poly([(912, 625), (935, 615), (945, 650), (968, 640), (972, 618), (1000, 608), (1056, 618), (1054, 650), (1036, 662), (1040, 738), (930, 738)])), 7)
def leaves(im, box, to, scale, flip):  # copy only the green of a foreground plant
    cut = im.crop(box); a = np.array(cut).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = ((g > r + 4) & (g > b + 22)).astype('uint8') * 255
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9))), cv2.MORPH_OPEN, np.ones((7, 7)))
    cut.putalpha(Image.fromarray(m).filter(ImageFilter.GaussianBlur(1.3)))
    round_ = Image.new('L', cut.size); d = ImageDraw.Draw(round_)   # no straight edges
    for e in ((4, 48, 88, 160), (52, 6, 132, 130), (108, 2, 188, 120), (20, 62, 186, 180)): d.ellipse(e, fill=255)
    round_ = round_.filter(ImageFilter.GaussianBlur(2.5))
    cut.putalpha(Image.fromarray((np.array(cut.getchannel('A')).astype(int) * np.array(round_) // 255).astype('uint8')))
    if flip: cut = cut.transpose(Image.FLIP_LEFT_RIGHT)
    cut = cut.resize((int(cut.width * scale), int(cut.height * scale)), Image.LANCZOS)
    im.paste(cut, (to[0] - cut.width // 2, 757 - cut.height), cut)
src = im.copy()
for to, sc, fl in (((945, 0), 1.2, False), ((1028, 0), 1.42, True)):
    leaves(im, (1150, 636, 1344, 756), to, sc, fl)

im = P['potty']
fill(im, mask(im.size, oval(-6, 102, 40, 152), 3), '#f4e3c8'); fill(im, mask(im.size, star(16, 128, 15), 1), '#4f97c9')   # wall picture
fill(im, mask(im.size, poly([(91, 592), (146, 590), (147, 648), (92, 652)]), 2), '#d9eef5'); fill(im, mask(im.size, oval(103, 604, 134, 636), 1), '#4f97c9'); fill(im, mask(im.size, oval(110, 600, 128, 618), 1), '#8fc7e6')  # soap label
a = np.array(im).astype(int); g = (a[..., 1] > a[..., 0] + 4) & (a[..., 1] > a[..., 2] + 8)   # shirt print
m = np.zeros(g.shape, 'uint8'); m[556:590, 284:332] = g[556:590, 284:332] * 255
im = inpaint(im, Image.fromarray(cv2.dilate(m, np.ones((7, 7)))), 6)
shirt = tuple(int(v) for v in np.median(a[500:518, 304:314].reshape(-1, 3), axis=0))
fill(im, mask(im.size, poly([(243, 496), (300, 496), (304, 520), (299, 533), (278, 547), (266, 549), (252, 554), (246, 546)]), 1.5), shirt)
fill(im, mask(im.size, star(275, 521, 17), .8), '#ffd166')
im = P['potty'] = inpaint(im, mask(im.size, oval(148, 602, 218, 668)), 6)              # bath toy -> a ball
fill(im, mask(im.size, oval(160, 654, 206, 668), 3), '#4fa9a6'); fill(im, mask(im.size, oval(164, 622, 204, 662), 1), '#f2b632'); fill(im, mask(im.size, oval(171, 627, 187, 641), 3), '#ffe08a')

for k, v in P.items(): v.save(f'public/posts/{k}.webp', quality=86)
