"""Builds look-01 assets by compositing the real Coat-1 render with drawn parts (no image-gen API available)."""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
S='public/coats/'; O='public/assets/'
def fit(im,h):
    im=im.crop(im.getbbox()); return im.resize((round(im.width*h/im.height),h),Image.LANCZOS)

c1=Image.open(S+'Coat-1.png').convert('RGBA')
FAB=c1.crop((1360,1950,1700,2650)).convert('RGB')          # clean pinstripe cloth
TIE=c1.crop((1840,1100,2020,1800)).convert('RGB')           # woven tie cloth

def cloth(w,h,dark=0.92):
    f=FAB.resize((w,h),Image.LANCZOS)
    g=np.linspace(-1,1,w); shade=(1-0.35*g**4)*dark       # rounded-leg shading
    a=np.asarray(f).astype(float)*shade[None,:,None]
    return Image.fromarray(a.clip(0,255).astype('uint8'))

def leg(canvas, top, bottom, crease=True):
    """top/bottom: (xl,xr,y). Paste a tapered pinstripe trouser leg."""
    (tl,tr,ty),(bl,br,by)=top,bottom
    x0,x1=min(tl,bl)-4,max(tr,br)+4; w,h=x1-x0,by-ty
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).polygon([(tl-x0,0),(tr-x0,0),(br-x0,h),(bl-x0,h)],fill=255)
    tile=cloth(w,h)
    if crease:
        d=ImageDraw.Draw(tile); cx0=(tl+tr)/2-x0; cx1=(bl+br)/2-x0
        d.line([(cx0,0),(cx1,h)],fill=(38,38,44),width=3)
    canvas.paste(tile,(x0,ty),m.filter(ImageFilter.GaussianBlur(1)))

def shadow(alpha,blur,offset=(0,0),op=110):
    s=Image.new('RGBA',alpha.size,(0,0,0,0)); a=alpha.point(lambda v:v*op//255)
    s.putalpha(ImageChops.offset(a,*offset).filter(ImageFilter.GaussianBlur(blur))); return s

# ---------- 1. hero mannequin ----------
coat=c1.resize((1920,2199),Image.LANCZOS)
a=np.asarray(coat).astype(float); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
H,W=al.shape; yy=np.arange(H)[:,None]*np.ones((1,W))
wood=(r>g+18)&(r>b+28)&(al>0)&((yy<480)|(yy>1580))      # wooden neck/hands only (skip pocket square)
wood|=(yy<325)&(al>0)&((0.3*r+0.59*g+0.11*b)<225)     # all neck grain above the collar
lum=(0.3*r+0.59*g+0.11*b)
lum=np.asarray(Image.fromarray(lum.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(float)/255
lum=np.clip(lum*1.3+0.5,0.62,1.02)                         # smooth matte plastic, no wood grain
cream=np.array([236,228,214])
for i in range(3): a[...,i]=np.where(wood,cream[i]*lum,a[...,i])
al=np.where(yy<215,0,al)                                  # drop the wooden finial knob
# remove the stand pole showing below/through the hem
al=np.where((yy>1560)&(np.abs(np.arange(W)[None,:]-958)<40)&wood,0,al)
al=np.where((yy>1700)&(np.abs(np.arange(W)[None,:]-958)<40),0,al)
a[...,3]=al
coat=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
coat=coat.crop(coat.getbbox()); ox=(1920-coat.width)//2
CW,CH=1920,3500; hero=Image.new('RGBA',(CW,CH),(0,0,0,0))
coat_y=220-coat.getbbox()[1]+40
body=Image.new('RGBA',(CW,CH),(0,0,0,0))
# cylindrical neck cap
d=ImageDraw.Draw(body)
for x in range(895,1026):                                   # shaded cylinder
    t=(x-960)/65; v=int(238-38*t*t+10*(t<0)*(-t)); d.line([(x,200),(x,330)],fill=(v,v-8,v-22,255))
d.ellipse((895,180,1025,222),fill=(246,241,231,255),outline=(214,206,192,255),width=2)
# trousers (walking stance: right leg forward/out)
legs=Image.new('RGB',(CW,CH)); lm=Image.new('L',(CW,CH))
tmp=Image.new('RGBA',(CW,CH),(0,0,0,0))
leg(tmp,(640,955,1500),(700,905,3120))
leg(tmp,(965,1285,1500),(1090,1300,3060))
# shoes
sd=ImageDraw.Draw(tmp)
for (x0,x1,y) in ((650,935,3110),(1050,1345,3050)):
    sd.ellipse((x0-25,y-35,x1+25,y+95),fill=(16,16,18,255))                 # oxford toe/vamp
    sd.rounded_rectangle((x0-30,y+60,x1+30,y+100),radius=18,fill=(10,10,11,255))
    sd.ellipse((x0+40,y-20,x1-40,y+30),fill=(34,34,38,255))                 # laces panel
    for k in range(3): sd.line([(x0+70,y-8+k*12),(x1-70,y-8+k*12)],fill=(55,55,60,255),width=3)
    sd.arc((x0-5,y-20,x1+5,y+80),200,250,fill=(120,120,128,255),width=6)    # polish highlight
    sd.line([(x0-25,y+98),(x1+25,y+98)],fill=(45,32,24,255),width=8)         # sole edge
body.alpha_composite(tmp)
body.alpha_composite(coat,(ox,coat_y))
ground=Image.new('L',(CW,CH),0); ImageDraw.Draw(ground).ellipse((520,3130,1460,3220),fill=150)
hero.alpha_composite(Image.merge('RGBA',[Image.new('L',(CW,CH))]*3+[ground.filter(ImageFilter.GaussianBlur(30))]))
hero.alpha_composite(body)
hero=hero.crop(hero.getbbox())
hero.thumbnail((900,1600),Image.LANCZOS); hero.save(O+'look-01/hero-mannequin.png',optimize=True)

# ---------- 2. shirt & tie flat-lay ----------
W2,H2=700,900; st=Image.new('RGBA',(W2,H2),(0,0,0,0)); d=ImageDraw.Draw(st)
shirt=(110,150,590,860)
m=Image.new('L',(W2,H2)); ImageDraw.Draw(m).rounded_rectangle(shirt,radius=18,fill=255)
st.alpha_composite(shadow(m,18,(8,14),90))
base=np.full((H2,W2,3),248.0); base-=np.linspace(0,14,H2)[:,None,None]
base+=np.random.default_rng(1).normal(0,2.2,(H2,W2,1))       # cotton grain
st.paste(Image.fromarray(base.clip(0,255).astype('uint8')),(0,0),m)
d=ImageDraw.Draw(st)
d.line([(350,250),(350,860)],fill=(228,226,222,255),width=26)   # placket
for y in range(300,860,95): d.ellipse((343,y,357,y+14),fill=(235,232,226,255),outline=(200,196,190,255))
d.line([(110,520),(590,520)],fill=(232,230,226,255),width=3)     # fold line
# collar
d.polygon([(205,150),(350,150),(350,215),(262,330)],fill=(252,252,250,255),outline=(214,212,206,255))
d.polygon([(495,150),(350,150),(350,215),(438,330)],fill=(250,250,248,255),outline=(214,212,206,255))
d.polygon([(205,150),(495,150),(470,120),(230,120)],fill=(240,238,234,255))
# tie with real woven texture
tm=Image.new('L',(W2,H2)); td=ImageDraw.Draw(tm)
td.polygon([(318,200),(382,200),(372,265),(328,265)],fill=255)                 # knot
td.polygon([(330,262),(370,262),(408,770),(350,820),(292,770)],fill=255)       # blade
st.alpha_composite(shadow(tm,6,(4,6),120))
st.paste(TIE.resize((W2,H2)).point(lambda v:v*0.9),(0,0),tm.filter(ImageFilter.GaussianBlur(0.8)))
d.line([(328,265),(372,265)],fill=(10,10,10,255),width=3)
st=st.crop(st.getbbox()); st.save(O+'look-01/shirt-tie.png',optimize=True)

# ---------- 3. hanging trousers (same cloth as hero) ----------
W3,H3=760,1500; tr=Image.new('RGBA',(W3,H3),(0,0,0,0)); tmp=Image.new('RGBA',(W3,H3),(0,0,0,0))
leg(tmp,(170,385,175),(150,350,1440)); leg(tmp,(375,590,175),(400,605,1440))
td=ImageDraw.Draw(tmp); wb=cloth(420,48,0.8); tmp.paste(wb,(170,170))                    # waistband
td=ImageDraw.Draw(tmp); td.line([(170,218),(590,218)],fill=(55,55,62,255),width=3)
tr.alpha_composite(shadow(tmp.getchannel('A'),14,(6,10),80)); tr.alpha_composite(tmp)
hd=ImageDraw.Draw(tr)
hd.arc((340,0,420,80),180,360,fill=(150,150,155,255),width=7); hd.line([(380,40),(380,120)],fill=(150,150,155,255),width=7)
hd.rounded_rectangle((120,118,640,150),radius=12,fill=(171,126,82,255)); hd.rounded_rectangle((120,138,640,150),radius=6,fill=(140,100,62,255))
for x in (185,545): hd.rectangle((x,140,x+34,195),fill=(185,185,190,255)); hd.line([(x,165),(x+34,165)],fill=(120,120,125,255),width=2)
tr=tr.crop(tr.getbbox()); tr.save(O+'look-01/trousers.png',optimize=True)

# ---------- other looks ----------
fit(c1,600).save(O+'look-01/coat.png',optimize=True)
for i,n in ((2,'look-02'),(3,'look-03')):
    im=Image.open(S+f'Coat-{i}.png').convert('RGBA')
    fit(im,1400).save(O+n+'/hero.png',optimize=True); fit(im,600).save(O+n+'/thumb.png',optimize=True)
