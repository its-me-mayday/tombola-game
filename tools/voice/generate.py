# Registra la voce del banditore con Kokoro (Apache-2.0, voce im_nicola)
import json,re,subprocess,os,sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
names=json.loads(subprocess.check_output(['node','-e',"const s=require('fs').readFileSync(process.argv[1],'utf8');console.log(JSON.stringify(eval(s+';SMORFIA').map(x=>x[0])))",os.path.join(OUT,'..','smorfia.js')]))
U='zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'.split()
D=['','','venti','trenta','quaranta','cinquanta','sessanta','settanta','ottanta','novanta']
def word(n):
    if n<20:return U[n]
    d,u=divmod(n,10);w=D[d]
    if not u:return w
    return (w[:-1] if u in(1,8) else w)+('tré' if u==3 else U[u])
FIX={29:"o pate de criature",30:"e palle do tenente",43:"onna Pèreta fore o barcone",67:"o tòtano inta chitarra",85:"l'àneme do priatòrio",27:"o càntero",57:"o scartellàto",70:"o palazzo",81:"e sciure",6:"chella ca guarda 'n terra",39:"a funa 'n ganna",82:"a tavula 'mbandita",69:"sotto e 'ncoppa",12:"o surdàto"}
def clean(s):
    s=re.sub(r"(^|\s)’+",r"\1",s).replace('’',"'");return s
def tts(t,sp):
    a,sr=K.create(t,voice='im_nicola',speed=sp,lang='it');a=np.asarray(a,np.float32).ravel()
    i=np.where(np.abs(a)>.009)[0];a=a[max(0,i[0]-int(.06*sr)):i[-1]+int(.09*sr)];n=int(.03*sr);a[-n:]*=np.linspace(1,0,n);return a/np.abs(a).max()*.92,sr
def save(a,sr,f):
    sf.write('t.wav',a,sr);subprocess.run(['ffmpeg','-v','error','-y','-i','t.wav','-af','acompressor=threshold=-20dB:ratio=3:makeup=2,alimiter=limit=0.95','-ac','1','-ar','24000','-b:a','48k',f],check=True)
SLOW={1,2,3,4,5,6,7,8,9,16,28,64,80,87,89}
cut={}
for n in range(1,91):
    a,sr=tts('Numero '+word(n)+'.' if n in SLOW else word(n).capitalize()+'!',.88 if n in SLOW else .92);b,_=tts(FIX.get(n,clean(names[n-1])).capitalize()+'.',.92)
    cut[n]=round(len(a)/sr+.1,2);save(np.concatenate([a,np.zeros(int(.2*sr),np.float32),b]),sr,f'{OUT}/n{n:02d}.mp3')
for k,w in enumerate(['Ambo','Terno','Quaterna','Cinquina','Tombola','Tombolino']):
    a,sr=tts('Signori, '+w.lower()+'!',.85);save(a,sr,f'{OUT}/p{k}.mp3')
open(f'{OUT}/../voce.js','w').write('// Secondi a cui finisce il numero e comincia il nome, per ogni registrazione\nconst VOCE='+json.dumps([cut[n] for n in range(1,91)])+';\n')
json.dump({n:word(n) for n in cut},open('words.json','w'))
