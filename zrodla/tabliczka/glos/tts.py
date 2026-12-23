# Nagrywa kwestie lektora. Użycie: tts.py <kwestie.json> <katalog> <głos> [id...]
# Każde nagranie jest sprawdzane rozpoznawaniem mowy; przy błędach powstają kolejne próby i zostaje najlepsza.
import sys,os,re,json,difflib,numpy as np,lameenc,sherpa_onnx as s
from multiprocessing import Pool
from synth import load,say
L=json.load(open(sys.argv[1]));O=sys.argv[2];V=sys.argv[3];M='/home/user/tools/tts/sherpa-onnx-whisper-base/base-'
J='zero jeden dwa trzy cztery pięć sześć siedem osiem dziewięć dziesięć jedenaście dwanaście trzynaście czternaście piętnaście szesnaście siedemnaście osiemnaście dziewiętnaście'.split()
D='_ _ dwadzieścia trzydzieści czterdzieści pięćdziesiąt sześćdziesiąt siedemdziesiąt osiemdziesiąt dziewięćdziesiąt'.split()
def w(n): return 'sto' if n==100 else J[n] if n<20 else D[n//10]+(' '+J[n%10] if n%10 else '') if n<100 else str(n)
def norm(t):
    t=re.sub(r'\d+',lambda m:' '+w(int(m[0]))+' ',t.lower());return [x for x in re.findall(r'[^\W\d_]+',t) if x not in('razy','x','równa','się','to','plus','minus','okej','ok')]
def init():
    global F,R;F=load(V);R=s.OfflineRecognizer.from_whisper(M+'encoder.int8.onnx',M+'decoder.int8.onnx',M+'tokens.txt',language='pl',num_threads=1)
def one(k):
    best=None
    for i in range(3):
        x,r=say(F,L[k],[.9,.88,.92][i]);y=np.interp(np.arange(0,len(x),r/16000),np.arange(len(x)),x).astype(np.float32)
        t=R.create_stream();t.accept_waveform(16000,y);R.decode_stream(t);a,b=norm(L[k]),norm(t.result.text)
        e=1-sum(q.size for q in difflib.SequenceMatcher(None,a,b,False).get_matching_blocks())/len(a)
        if best is None or e<best[0]: best=(e,x,r,t.result.text)
        if e<=.15: break
    e,x,r,t=best;m=lameenc.Encoder();m.set_bit_rate(56);m.set_in_sample_rate(r);m.set_channels(1);m.set_quality(2)
    open(f'{O}/{k}.mp3','wb').write(m.encode((x*32767).astype(np.int16).tobytes())+m.flush());return k,round(len(x)/r,1),round(e,2),t
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    with Pool(4,init) as p: Z=list(p.imap_unordered(one,sys.argv[4:] or list(L),1))
    f=O+'/czasy.json';d=json.load(open(f)) if os.path.exists(f) else {};d.update({z[0]:z[1] for z in Z});json.dump(d,open(f,'w'))
    print(len(Z),'nagrań',round(sum(z[1] for z in Z)),'s; do sprawdzenia:')
    for z in sorted(Z,key=lambda z:-z[2]):
        if z[2]>.2: print(z[2],z[0],'|',L[z[0]],'\n   >',z[3])
