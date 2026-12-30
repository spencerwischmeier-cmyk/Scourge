"""Raw ElevenLabs takes -> the files the game loads (site audio folder) + audio-data.js"""
from look import *
import json,hashlib
from scipy.signal import butter,sosfilt
OUT='/home/claude/scoundrel/audio';os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'/*'):os.remove(f)
db=lambda v:10**(v/20)
def enc(x,name,kb):
    x=np.atleast_2d(x.T).T;p=f'/tmp/{name}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',f'{kb}k','-id3v2_version','0',p],input=np.clip(x,-1,1).astype(np.float32).tobytes(),check=True)
    b=open(p,'rb').read();n=f'{name}-{hashlib.sha1(b).hexdigest()[:8]}.mp3';open(f'{OUT}/{n}','wb').write(b);print(n,len(b)//1024,'KB %.1fs'%(len(x)/SR));return n
def raw(k,ch=1):return load(glob.glob(f'raw/{k}*.mp3')[0],ch)
def rms(x):return np.sqrt((x**2).mean())
D={'music':{},'amb':{},'sfx':{}};PAD=.15
def loop(x,t0,L,X):
    i,n,m=int(t0*SR),int(round(L*SR)),int(X*SR);y=x[i:i+n].copy();w=np.linspace(0,1,m)[:,None]
    y[:m]=y[:m]*np.sqrt(w)+x[i+n:i+n+m][:m]*np.sqrt(1-w);p=int(PAD*SR);return np.r_[y[-p:],y,y[:p]]
BAR=240/84
for n,t0,bars,lu in[('title',.025,24,-19),('crypt',.091,24,-21.5),('flood',.681+BAR,24,-21),('ember',.076,24,-19)]:
    x=raw('m_'+n,2);y=loop(x,t0,bars*BAR,.30);y*=db(lu)/rms(y);y=np.tanh(y*1.0) if abs(y).max()>.98 else y
    D['music'][n]=dict(f=enc(y,n,112),a=PAD,d=round(bars*BAR,5))
for n in['win','dead']:
    x=raw('m_'+n,2);x*=db(-18 if n=='win' else -19)/rms(x[:int(4*SR)]);D['music'][n]=dict(f=enc(np.clip(x,-.98,.98),n,112),once=1)
for n in['crypt','flood','ember']:
    x=raw('a_'+n);X=.8;L=len(x)/SR-X-.05;y=loop(x,0,L,X);y*=db(-34)/rms(y);D['amb'][n]=dict(f=enc(np.tanh(y),'air-'+n,56),a=PAD,d=round(L,5))
# name: loudness target (peak 60ms rms dB), max length, takes
S={'card':(-24,.22,'1l8Qw EY4y2 KHPJz rwvVv'),'shuffle':(-24,.95,'CkUNF I4xdC'),'slash':(-15,.6,'ACxLG XuNaj uoG2C'),'clang':(-17,.6,'OEiH0 xzfyt'),'punch':(-15,.35,'9ieaE VP5ln vYBXk zgVEX'),'grunt':(-18,.45,'AMYU2 Jqo5K Y3n65 r1eN6'),'boom':(-13,.9,'0uPNF CVQzw 5sfov'),'draw':(-20,.5,'GQZsH si3tF'),'drink':(-19,1.15,'aHdu7 xnonU'),'heal':(-24,1.1,'xdvF9 KF21J'),'JS':(-19,.75,'GTAr3 W2FvC kOeBm'),'JC':(-19,.6,'6fJfl rlwAP'),'QS':(-21,.95,'3dGGj 4hC2r'),'QC':(-22,.7,'QMsBt YkQic'),'KS':(-14,.5,'G5Jta a2hi0 uEL0a'),'KC':(-15,.95,'kWmCD PLbge'),'AS':(-16,1.1,'3MXO7 mEk98 Vgrja'),'AC':(-15,1.15,'dOAT3 wwi5r'),'bat':(-23,.4,'4arJl 0V48B'),'beast':(-19,.45,'CrrOG cfDJr x6Ebh'),'dice':(-22,.5,'8kMlX QvOMF il7Kw'),'steps':(-23,.85,'FYmXg JvtY0'),'spill':(-22,.6,'5Oegz TOJeW'),'click':(-24,.12,'xMDKY'),'heart':(-15,.45,'YgNke'),'coins':(-22,1.1,'rEy3h IyKJf')}
strip=[np.zeros(int(.1*SR))];pos=len(strip[0]);gap=int(.08*SR)
for n,(T,M,takes) in S.items():
    rows=[]
    for t in takes.split():
        x=raw(f'{n}_{t}')[:,0];e=env(x/abs(x).max(),.002);on=max(0,int((np.argmax(e>.12)*.002-.004)*SR));x=x[on:on+int(M*SR)]
        x=sosfilt(butter(2,35,'highpass',fs=SR,output='sos'),x);k=np.where(abs(x)>abs(x).max()*.012)[0][-1];x=x[:k+1]
        m=min(len(x)-1,int(.06*SR));x[-m:]*=np.linspace(1,0,m)**1.5;w=int(.06*SR);c=np.cumsum(np.r_[0,np.r_[x,np.zeros(w)]**2]);g=db(T)/np.sqrt((c[w:]-c[:-w]).max()/w)
        x=x*g;pk=abs(x).max();x=np.tanh(x/pk*1.6)/np.tanh(1.6)*min(pk,.95) if pk>.8 else x
        rows.append([round(pos/SR,4),round(len(x)/SR,3)]);strip+=[x,np.zeros(gap)];pos+=len(x)+gap
    D['sfx'][n]=rows
D['strip']=enc(np.concatenate(strip),'sfx',80)
# where a decoder starts the strip can differ by some ms: a click-free marker is not needed, the .004 s lead covers it
open('/home/claude/scoundrel/audio-data.js','w').write('// Written by audio/build.py: where every recording sits.\nwindow.AUDIO='+json.dumps(D,separators=(',',':'))+';\n')
