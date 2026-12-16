import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
# x0,y0,x1,y1 por pieza (coordenadas del cuadro 1080x1920)
P = {
 'perilla':   (640, 210, 760, 345),
 'cubierta':  (500, 330, 1030, 650),
 'anillos':   (680, 680, 860, 730),
 'tapa':      (520, 735, 1010, 946),
 'tapitas':   (680, 950, 860, 1010),
 'empaque':   (560, 1015, 1000, 1265),
 'pieza':     (730, 1120, 800, 1185),
 'olla':      (480, 1290, 1040, 1665),
}
SEEDS={'empaque':[(220,90),(220,170)]}
KILL={'olla':[(0,0,45,115)],'empaque':[(0,150,22,250)]}
for name,(x0,y0,x1,y1) in P.items():
    c = im.crop((x0,y0,x1,y1))
    L = c.convert('L')
    bg = L.point(lambda v: 255 if v >= 226 else 0)
    bg_e = bg.filter(ImageFilter.MinFilter(5))            # cierra huecos finos
    w,h = bg_e.size
    flood = Image.new('L',(w+2,h+2),255)                   # borde de fondo alrededor
    flood.paste(bg_e,(1,1))
    flood = flood.point(lambda v: 128 if v==255 else 0)
    ImageDraw.floodfill(flood,(0,0),255,thresh=0)
    for sx,sy in SEEDS.get(name,[]):
        ImageDraw.floodfill(flood,(sx+1,sy+1),255,thresh=0)
    flood = flood.crop((1,1,w+1,h+1)).point(lambda v: 255 if v==255 else 0)
    flood = ImageChops.multiply(flood.filter(ImageFilter.MaxFilter(5)), bg)  # vuelve al tamaño real
    alpha = ImageChops.invert(flood)
    d = ImageDraw.Draw(alpha)
    for r in KILL.get(name,[]): d.rectangle(r, fill=0)
    alpha = alpha.filter(ImageFilter.GaussianBlur(0.8))
    c.putalpha(alpha)
    c.save(f'{out}/p_{name}.png')
    print(name, c.size)
