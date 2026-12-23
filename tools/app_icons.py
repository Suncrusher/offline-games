"""Original Spielbucht artwork in a 512-unit coordinate system. Python stdlib only."""
import math
import struct
import zlib
from pathlib import Path

WEB = {'icon-192.png': 192, 'icon-512.png': 512, 'maskable-512.png': 512,
       'apple-touch-icon.png': 180, 'favicon.png': 32}
DENSITIES = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}


def mix(a, b, t):
    t = max(0, min(1, t))
    return tuple(round(x+(y-x)*t) for x, y in zip(a, b))


def shape(k, x, y):
    if k == 0:  # polished sun
        return x*x+y*y < 79**2
    if k == 1:  # rounded diamond
        return max(0, abs(x+y)*.707-46)**2 + max(0, abs(x-y)*.707-46)**2 < 19**2
    if k == 2:  # sea glass
        return max(0, abs(x)-38)**2 + max(0, abs(y)-38)**2 < 40**2
    # Crest with a curled lip, and a gently curved lower edge.
    outside = (x-3)**2+(y-1)**2 < 82**2
    curl = (x-53)**2+(y-3)**2 < 50**2
    return (outside and not curl and y<51) or (
        -83<x<81 and 26+13*math.sin(x/24)<y<63+13*math.sin(x/24))


PALETTE = [((255,241,122),(255,161,31),(215,105,20)),
           ((255,151,122),(254,69,99),(181,42,79)),
           ((154,255,215),(28,214,169),(5,136,133)),
           ((248,255,255),(101,222,255),(30,153,213))]


def sample(x, y, scale, layer):
    if layer != 'background':
        a, b = (x-256)/scale, (y-256)/scale
        k = int(a>0)+2*int(b>0)
        u, v = a-(95 if a>0 else -95), b-(92 if b>0 else -96)
        top, bottom, edge = PALETTE[k]
        if shape(k,u,v):
            color = mix(top,bottom,(v+81+u*.18)/154)
            if not shape(k,u+2,v-6):
                color = mix(color,(255,255,255),.48)
            if k==0 and (u+23)**2+(v+28)**2 < 14**2:
                color = (255,255,226)
            if k==2 and (-53<u<-36 and -37<v<5 or (u+44.5)**2+(v+37)**2<8.5**2):
                color = (214,255,241)
            return (*color,255)
        if shape(k,u,v-10):
            return (*edge,255)
        if layer=='foreground':
            return (0,0,0,0)
    t = (y+.26*x)/645
    rgb = mix((8,141,161),(3,34,70),t)
    for i in (0,1):
        if y>404+i*56+26*math.sin(x/84+.7+i):
            rgb=mix(rgb,(19,190,194),.14+i*.12)
    return (*rgb,255)


def chunk(tag, data):
    return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))


def png(size, layer='normal'):
    # Maximum corner distance < 257 units before scaling. Stay inside
    # the PWA 40% radius and the Android 33/108 adaptive safe radius.
    scale = {'foreground':.60, 'maskable':.785}.get(layer,1.03)
    samples = 4 if size<=96 else 2 if size<=512 else 1
    pitch = 512/(size*samples)
    offsets = [(i+.5)*pitch for i in range(samples)]
    buf = bytearray()
    for j in range(size):
        buf.append(0)
        for i in range(size):
            if samples==1:
                buf.extend(sample((i+.5)*pitch,(j+.5)*pitch,scale,layer))
                continue
            pixels = [sample(i*512/size+dx,j*512/size+dy,scale,layer)
                      for dy in offsets for dx in offsets]
            opaque = [p for p in pixels if p[3]]
            if not opaque:
                buf.extend((0,0,0,0))
            else:
                buf.extend(sum(p[c] for p in opaque)//len(opaque) for c in range(3))
                buf.append(255*len(opaque)//len(pixels))
    return (b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,6,0,0,0))+
            chunk(b'IDAT',zlib.compress(buf,9))+chunk(b'IEND',b''))


def android(root):
    for density, factor in DENSITIES.items():
        folder=root/('mipmap-'+density)
        folder.mkdir(exist_ok=True,parents=True)
        (folder/'launcher.png').write_bytes(png(int(48*factor)))
        (folder/'reef_front.png').write_bytes(png(int(108*factor),'foreground'))
        (folder/'reef_back.png').write_bytes(png(int(108*factor),'background'))
    folder=root/'mipmap-anydpi-v26'
    folder.mkdir(exist_ok=True,parents=True)
    (folder/'launcher.xml').write_text('''<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@mipmap/reef_back"/>
  <foreground android:drawable="@mipmap/reef_front"/>
</adaptive-icon>
''', encoding='utf-8')


if __name__=='__main__':
    import sys
    android(Path(sys.argv[1]))
