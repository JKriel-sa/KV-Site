#!/usr/bin/env python3
"""Age the photographs into album sleeves for the rack on /portfolio/.

    python3 make-sleeves.py     # needs Pillow and numpy

Reads images/portfolio-<name>-sleeve.jpg and writes portfolio-<name>-lp.jpg with
rubbed corners, a faint ring from the record inside, creases and a little gloss.
Only the rack uses these; everywhere else shows the clean photograph.
"""

import glob
import os
import zlib

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))

W=640;yy,xx=np.mgrid[0:W,0:W].astype(np.float32);ed=np.minimum.reduce([xx,yy,W-1-xx,W-1-yy])
for fn in (sorted(glob.glob(os.path.join(ROOT, 'images', 'portfolio-*-sleeve.jpg')))):
    r=np.random.default_rng(zlib.crc32(os.path.basename(fn).encode()));im=np.asarray(Image.open(fn).convert('RGB').resize((W,W),Image.LANCZOS),np.float32)/255
    def nz(s):return np.asarray(Image.fromarray(np.uint8(r.random((W//s+2,W//s+2))*255)).resize((W,W),Image.BICUBIC),np.float32)/255
    n1=.55*nz(5)+.45*nz(30);cor=np.minimum(xx,W-1-xx)+np.minimum(yy,W-1-yy)
    wear=np.clip((n1-.52)*7,0,1)*np.exp(-ed/3.2)+.95*np.clip((nz(4)-.30)*4,0,1)*np.exp(-cor/11)+.35*np.exp(-ed/1.1)
    RR=np.hypot(xx-W/2+r.uniform(-8,8),yy-W/2+r.uniform(-8,8));ring=np.exp(-((RR-W*.462)/5.5)**2)*np.clip((nz(9)*.6+nz(70)*.6-.52)*3,0,1)*.17
    cr=np.zeros((W,W),np.float32)
    for k in range(3):
        cxn=r.choice((0,W));cyn=r.choice((0,W));d=r.uniform(25,75);u=np.abs(xx-cxn)+np.abs(yy-cyn)*r.uniform(.6,1.5)-d;cr+=np.exp(-(u/1.1)**2)*.33*(np.hypot(xx-cxn,yy-cyn)<d*1.5)
    a=np.clip(wear*.8+ring+cr,0,.9)[...,None];card=np.array([.83,.79,.71]);o=im*(1-a)+card*a
    gl=np.exp(-(((xx*.8+yy*.6)/W-r.uniform(.3,.9))/.16)**2)*.055;o=o*.955+.015+gl[...,None]
    Image.fromarray(np.uint8(np.clip(o,0,1)*255)).save(fn.replace('-sleeve','-lp'),quality=80)
