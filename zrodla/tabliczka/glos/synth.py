import re,json,numpy as np,sherpa_onnx as s
D='/home/user/tools/tts/'
def load(v):
    if v.startswith('st'):
        m=D+'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
        T=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(num_threads=1,supertonic=s.OfflineTtsSupertonicModelConfig(m+'duration_predictor.int8.onnx',m+'text_encoder.int8.onnx',m+'vector_estimator.int8.onnx',m+'vocoder.int8.onnx',m+'tts.json',m+'unicode_indexer.bin',m+'voice.bin'))))
        def f(t,speed):
            g=s.GenerationConfig();g.sid=int(v[2:]);g.num_steps=16;g.speed=speed;g.extra={'lang':'pl'}
            a=T.generate(t,g);return np.array(a.samples,np.float32),a.sample_rate
        return f
    import onnxruntime as ort,glob
    from piper import PiperVoice,SynthesisConfig
    from piper.config import PiperConfig
    m=glob.glob(D+f'vits-piper-pl_PL-{v}-medium/*.onnx')[0];o=ort.SessionOptions();o.intra_op_num_threads=1
    T=PiperVoice(session=ort.InferenceSession(m,o,providers=['CPUExecutionProvider']),config=PiperConfig.from_dict(json.load(open(m+'.json'))))
    def f(t,speed):
        c=list(T.synthesize(t,SynthesisConfig(length_scale=1/speed)));return np.concatenate([x.audio_float_array for x in c]),c[0].sample_rate
    return f
def trim(x,r):
    i=np.where(abs(x)>.012*max(abs(x).max(),1e-3))[0];p=int(r*.04);return x[max(0,i[0]-p):i[-1]+p*2]
# każde zdanie osobno, a między nimi prawdziwa cisza
def say(f,text,speed=.9,pause=.75):
    out=[]
    for part in re.findall(r'[^.!?]+[.!?]+',text):
        x,r=f(part.strip(),speed);x=trim(x,r);x=x*min(.09/max(float(np.sqrt((x**2).mean())),1e-4),.93/abs(x).max())
        out+=[x,np.zeros(int(r*pause),np.float32)]
    return np.concatenate([np.zeros(int(r*.15),np.float32)]+out[:-1]+[np.zeros(int(r*.25),np.float32)]),r
