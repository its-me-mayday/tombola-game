# Registra la voce del banditore: Piper, voce italiana "riccardo", con pronuncia (nap.py) e melodia napoletane.
# Di ogni frase genera piu' prese e tiene quella che un riconoscitore vocale capisce meglio.
import numpy as np,soundfile as sf,warnings,sys,json,subprocess,os,re,difflib,unicodedata
warnings.filterwarnings('ignore')
import pyworld as pw,sherpa_onnx
from piper import PiperVoice,SynthesisConfig
from nap import *
OUT=sys.argv[1];VOICE=sys.argv[2];SPEED=float(sys.argv[3]);N=int(sys.argv[4]);only=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else list(range(1,91))
os.makedirs(OUT,exist_ok=True)
p=PiperVoice.load(f'vits-piper-it_IT-{VOICE}/it_IT-{VOICE}.onnx');sr=p.config.sample_rate
d='sherpa-onnx-whisper-small/small-'
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language='it',num_threads=1)
def melody(a):
    # cantilena: escursione piu' ampia, salita sull'ultimo accento e caduta lenta
    x=a.astype(np.float64);f,t=pw.harvest(x,sr,f0_floor=60,f0_ceil=350);sp=pw.cheaptrick(x,f,t,sr);ap=pw.d4c(x,f,t,sr);v=f>0
    if v.sum()<8:return a
    m=np.exp(np.log(f[v]).mean());i=np.where(v)[0];u=np.clip((np.arange(len(f))-i[0])/max(1,i[-1]-i[0]),0,1)
    bend=1+.13*np.exp(-((u-.6)/.17)**2)-.13*np.clip((u-.78)/.22,0,1)
    f[v]=np.clip(m*(f[v]/m)**1.3*bend[v],65,330);return pw.synthesize(f,sp,ap,sr).astype(np.float32)
def take(q,sp):
    a=np.concatenate([np.asarray(c).ravel() for c in [p.phoneme_ids_to_audio(p.phonemes_to_ids(q),SynthesisConfig(length_scale=sp,noise_scale=.5,noise_w_scale=.6))]]);a=a.astype(np.float32)/(32768 if a.dtype==np.int16 else 1)
    e=np.abs(a);i=np.where(e>.02*e.max())[0];a=a[max(0,i[0]-int(.03*sr)):i[-1]+int(.06*sr)];a=melody(a);n=int(.03*sr);a[-n:]*=np.linspace(1,0,n);return a/np.abs(a).max()*.9
def hear(a):
    s=R.create_stream();s.accept_waveform(sr,np.concatenate([np.zeros(sr//4,np.float32),a,np.zeros(sr//4,np.float32)]));R.decode_stream(s);return s.result.text.strip()
norm=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
GR=lambda s:norm(s.replace('ˈ','').replace('ː','').replace('ə','e').replace('ʃ','sc').replace('tsc','c').replace('ʎʎ','gli').replace('ʎ','gli').replace('ɲɲ','gn').replace('ɲ','gn').replace('ɡ','g').replace('ɛ','e').replace('ɔ','o').replace('k','c').replace('w','u').replace('j','i').replace('dʒ','g').replace('ʒ','s').replace('ts','z'))
W='zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'.split()
def word(n):
    if n<20:return W[n]
    q,u=divmod(n,10);w=['','','venti','trenta','quaranta','cinquanta','sessanta','settanta','ottanta','novanta'][q];return w if not u else (w[:-1] if u in(1,8) else w)+W[u]
sim=lambda a,b:difflib.SequenceMatcher(None,a,b).ratio()
def best(q,sp,score,n=N):
    b=None
    for k in range(n):
        a=take(q,sp*(1+.06*(k%3)));h=hear(a);s=score(h)
        if b is None or s>b[0]:b=(s,a,h)
        if s>=.98:break
    return b
def save(a,f):
    sf.write(os.environ.get('CUT','x')+'.wav',a,sr);subprocess.run(['ffmpeg','-v','error','-y','-i',os.environ.get('CUT','x')+'.wav','-af','highpass=f=70,treble=g=3:f=4500,acompressor=threshold=-20dB:ratio=3:makeup=2,alimiter=limit=0.95','-ac','1','-ar','24000','-b:a','48k',f],check=True)
cp=os.environ.get('CUT','voce_cut.json');cut=json.load(open(cp)) if os.path.exists(cp) and len(sys.argv)>5 else {}
bad=[]
for n in only:
    pre='ˈnuːmərə ' if n<10 or n==16 else ''
    sc=lambda h,n=n:1. if re.sub(r'\D','',h)==str(n) or word(n) in norm(h) else sim(norm(h).replace('numero',''),word(n))*.9
    A=best(ph(pre+num(n)+'!'),SPEED,sc);B=best(ph(NAP[n]+'.'),SPEED*1.08,lambda h,n=n:sim(norm(h),GR(NAP[n])))
    print(n,f'{A[0]:.2f} {A[2]!r} | {B[0]:.2f} {B[2]!r}  {(len(A[1])+len(B[1]))/sr:.1f}s',flush=True)
    if A[0]<.98:bad.append(n)
    cut[str(n)]=round(len(A[1])/sr+.1,2);save(np.concatenate([A[1],np.zeros(int(.16*sr),np.float32),B[1]]),f'{OUT}/n{n:02d}.mp3')
if len(sys.argv)<=5 or 'p' in sys.argv[5:]:
    for k,w in enumerate(['ambo','terno','quaterna','cinquina','tombola','tombolino']):
        A=best(ph(P[k]+'!'),SPEED,lambda h:sim(norm(h),'signori'+w),N*2);print(w,A[0],A[2]);save(A[1],f'{OUT}/p{k}.mp3')
json.dump(cut,open(cp,'w'));print('numeri dubbi',bad)
if len(cut)==90:open(f'{OUT}/../voce.js','w').write('// Secondi a cui finisce il numero e comincia il nome, per ogni registrazione\nconst VOCE='+json.dumps([cut[str(n)] for n in range(1,91)])+';\n')
