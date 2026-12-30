# rogue clips -> transparent frames -> trimmed and packed on a few sheets, with a small index for battle.js
from PIL import Image
import numpy as np,json,os,glob
from scipy import ndimage as nd
OUT='/home/claude/scoundrel/img';SC=.54;W,H=1112,834
raw=lambda c,i:np.asarray(Image.open(f'f/{c}/{i:03d}.png').convert('RGB')).astype(float)
def key(c,i):
    a=raw(c,i);bg=np.median(np.concatenate([a[:12].reshape(-1,3),a[-12:].reshape(-1,3),a[:,-12:].reshape(-1,3)]),0)
    ex=a[...,1]-np.maximum(a[...,0],a[...,2]);b0=bg[1]-max(bg[0],bg[2]);al=1-np.clip((ex-6)/(b0*.86-6),0,1)
    lab,n=nd.label(nd.binary_dilation(al>.35,iterations=2));sz=nd.sum(al>.35,lab,range(1,n+1));al=al*(lab==1+int(np.argmax(sz)))
    A=al[...,None];c_=np.where(A>.02,(a-(1-A)*bg)/np.maximum(A,.02),0);c_[...,1]=np.minimum(c_[...,1],np.maximum(c_[...,0],c_[...,2])*1.0)
    c_=255*(np.clip(c_,0,255)/255)**GAM*np.array(GAIN);al=np.clip((al-.08)/.86,0,1)
    im=Image.fromarray(np.dstack([np.clip(c_,0,255),al*255]).astype(np.uint8));return im.resize((round(W*SC),round(H*SC)),Image.LANCZOS)
# match the painting's own brightness
r=np.asarray(Image.open('/home/claude/scourge/tools/rogue-ready.png').convert('RGB')).astype(float);v=raw('idle',1);m=(r[...,1]-np.maximum(r[...,0],r[...,2])<5)&(v[...,1]-np.maximum(v[...,0],v[...,2])<5)
rm=r[m].mean(0)/255;vm=v[m].mean(0)/255;GAM=float(np.log(rm.mean())/np.log(vm.mean()));GAIN=[1,1,1];vg=((v[m]/255)**GAM).mean(0);GAIN=list(np.clip(rm/vg,.85,1.15));print('gamma',round(GAM,2),'gain',np.round(GAIN,2))
def even(c,n,a,b):
    F=[raw(c,i)[::4,::4] for i in range(a,b+1)];d=[0]+[abs(F[k+1]-F[k]).mean()**.8 for k in range(len(F)-1)];s=np.cumsum(d);o=[]
    for t in np.linspace(0,s[-1],n):
        k=int(np.argmin(abs(s-t)));k+=a
        if k not in o:o.append(k)
    return o
C={'idle':list(range(2,97,4)),'strike':[9,13,17,21,25,27,29,31,33,35,37,39,43,45,47,49,51,53,55,57,59,61,63,67,71,75],'back':even('back',17,5,66),'hurt':[19,21,23,25,27,29,31,33,37,41,47,53,61,71],'run':list(range(57,73)),'fall':even('fall',26,3,70)}
S=2048;pages=[];idx={}
def flush():pages.append(Image.new('RGBA',(S,S)))
flush();x=y=row=0;frames=[]
for c,ids in C.items():
    if False:flush();x=y=row=0
    idx[c]=[];L=[]
    for i in ids:
        im=key(c,i);bb=im.getchannel('A').point(lambda q:255 if q>10 else 0).getbbox();L.append((im.crop(bb),bb))
    for k in range(len(L)):
        im,bb=L[k];w,h=im.size
        if x+w+4>S:x=0;y+=row+4;row=0
        if y+h+4>S:flush();x=y=row=0
        pages[-1].paste(im,(x+2,y+2));idx[c].append([len(pages)-1,x+2,y+2,w,h,bb[0],bb[1]]);x+=w+4;row=max(row,h)
for f in glob.glob(OUT+'/rogue*'):os.remove(f)
for k,p in enumerate(pages):p.save(f'{OUT}/rogue{k}.webp',quality=80,method=6,alpha_quality=88);print(k,os.path.getsize(f'{OUT}/rogue{k}.webp')//1024,'KB')
json_=json.dumps({'S':S,'w':round(W*SC),'h':round(H*SC),'n':len(pages),'c':idx},separators=(',',':'));open('/home/claude/scoundrel/rogue-data.js','w').write('// where each frame of the rogue sits on the sheets: [sheet, x, y, w, h, offset x, offset y]\nwindow.ROGUE='+json_+';\n')
print({k:len(v) for k,v in idx.items()},C['back'],C['fall'],len(json_))
# proof on a mid tone
P=Image.new('RGB',(2048,1100),(96,104,112));im=Image.open(f'{OUT}/rogue1.webp') if len(pages)>1 else pages[0];P.paste(im.crop((0,0,2048,1100)),(0,0),im.crop((0,0,2048,1100)));P.save('proof.png')
