from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter, ImageStat, ImageEnhance
import subprocess, json

ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'videos'/'pulvipar-parts'
OUT=ROOT/'assets'/'pulvipar-frame-thumb.webp'
FRAME_FILE=ROOT/'assets'/'pulvipar-frame-selected.jpg'
TMP=Path('/tmp/pulvipar-thumb')
TMP.mkdir(exist_ok=True)
VIDEO=TMP/'pulvipar.mp4'
paths=sorted(SRC.glob('part-*.bin'))
if len(paths)!=17: raise RuntimeError(f'Esperadas 17 partes, encontradas {len(paths)}')
with open(VIDEO,'wb') as video:
    for p in paths: video.write(p.read_bytes())
if VIDEO.stat().st_size!=19507873: raise RuntimeError(f'Tamanho inesperado: {VIDEO.stat().st_size}')
probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json',str(VIDEO)]))
duration=float(probe['format']['duration'])
frames=[]
for index in range(1,25):
    sec=duration*(index/26.0)
    p=TMP/f'frame-{index:02d}.jpg'
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-ss',str(sec),'-i',str(VIDEO),'-frames:v','1','-q:v','2','-y',str(p)],check=True)
    if not p.exists(): continue
    im=Image.open(p).convert('RGB')
    small=im.resize((160,284),Image.Resampling.LANCZOS)
    luma=ImageStat.Stat(small.convert('L')).mean[0]
    edge=ImageStat.Stat(small.convert('L').filter(ImageFilter.FIND_EDGES)).stddev[0]
    entropy=small.convert('L').entropy()
    color=ImageStat.Stat(small.convert('HSV')).mean[1]
    bright=min(1,max(0,(luma-22)/38)) * min(1,max(0,(238-luma)/22))
    score=bright*(edge*0.30 + entropy*2.7 + color*0.025)
    frames.append((score,sec,p,im))
if not frames: raise RuntimeError('Nenhum frame extraído')
frames.sort(key=lambda v:v[0],reverse=True)
score,sec,frame_path,frame=frames[0]
FRAME_FILE.parent.mkdir(parents=True,exist_ok=True)
frame.save(FRAME_FILE,quality=88,optimize=True)
W,H=1280,720
bg=ImageOps.fit(frame,(W,H),method=Image.Resampling.LANCZOS,centering=(.5,.5))
bg=bg.filter(ImageFilter.GaussianBlur(20))
bg=ImageEnhance.Color(bg).enhance(.77)
base=bg.convert('RGBA')
shade=Image.new('RGBA',(W,H));d=ImageDraw.Draw(shade)
for x in range(W):
    a=int(234 - 95*(x/W))
    d.line((x,0,x,H),fill=(8,8,11,max(80,min(245,a))))
base=Image.alpha_composite(base,shade)
d=ImageDraw.Draw(base)
d.polygon([(0,0),(260,0),(0,290)],fill=(110,12,27,110))
d.line([(52,0),(0,90)],fill=(242,43,68,255),width=8)
d.rectangle((0,H-10,W,H),fill=(228,33,61,255))
rect=(817,34,1194,684)
picture=ImageOps.fit(frame,(rect[2]-rect[0],rect[3]-rect[1]),method=Image.Resampling.LANCZOS,centering=(.5,.5))
picture=ImageEnhance.Contrast(picture).enhance(1.03)
mask=Image.new('L',picture.size,0)
ImageDraw.Draw(mask).rounded_rectangle((0,0,picture.width-1,picture.height-1),radius=19,fill=255)
shadow=Image.new('RGBA',(W,H),(0,0,0,0));sd=ImageDraw.Draw(shadow)
sd.rounded_rectangle((rect[0]+8,rect[1]+14,rect[2]+8,rect[3]+14),radius=22,fill=(0,0,0,180))
base=Image.alpha_composite(base,shadow.filter(ImageFilter.GaussianBlur(14)))
base.paste(picture,(rect[0],rect[1]),mask)
d=ImageDraw.Draw(base)
d.rounded_rectangle(rect,radius=20,outline=(255,91,104,255),width=3)
d.rounded_rectangle((rect[0]-9,rect[1]-9,rect[2]+9,rect[3]+9),radius=24,outline=(255,255,255,60),width=1)
d.polygon([(785,56),(796,56),(770,119),(759,119)],fill=(244,43,67,255))
d.polygon([(767,56),(778,56),(752,119),(741,119)],fill=(244,43,67,190))
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
regular='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def f(sz,bold=True):return ImageFont.truetype(font if bold else regular,sz)
d.rounded_rectangle((64,97,370,146),radius=9,fill=(233,33,62,255))
d.text((82,108),'REVIEW DE EVENTO',font=f(24),fill='white')
font_big=f(92)
while d.textbbox((0,0),'PULVIPAR',font=font_big)[2]>700:
    font_big=f(font_big.size-2)
d.text((59,210),'PULVIPAR',font=font_big,fill=(255,255,255,255),stroke_width=2,stroke_fill=(18,18,20,120))
d.text((63,323),'PY',font=f(133),fill=(255,55,80,255),stroke_width=2,stroke_fill=(30,0,0,190))
d.rectangle((66,477,665,482),fill=(242,44,71,255))
d.text((67,502),'NOVEMBRO 2026',font=f(35),fill=(245,243,246,255))
d.text((68,625),'MARCO  /  PORTFÓLIO',font=f(20),fill=(215,211,215,255))
base.convert('RGB').save(OUT,format='WEBP',quality=91,method=6)
print(json.dumps({'duration':duration,'time_selected':round(sec,2),'score':round(score,2),'thumbnail':str(OUT),'frame':str(FRAME_FILE)},ensure_ascii=False))
