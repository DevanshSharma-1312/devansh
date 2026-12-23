import subprocess as sp, numpy as np, json
from scipy import ndimage
W,H=1280,720
rd=sp.Popen(['ffmpeg','-v','error','-i','walk.mp4','-vf','minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=sp.PIPE)
F=[];cx=[];ext=[];tops=[]
while len(b:=rd.stdout.read(W*H*3))==W*H*3:
    f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.int16)
    rb=np.maximum(f[...,0],f[...,2]); a=np.clip((55-(f[...,1]-rb))/40,0,1)
    lab,n=ndimage.label(a>.5)
    if n: a*=ndimage.binary_dilation(lab==np.bincount(lab.ravel())[1:].argmax()+1,iterations=3)
    f[...,1]=np.minimum(f[...,1],rb+2)
    m=a>.5; ys,xs=np.nonzero(m)
    if len(ys):
        top=ys.min(); cx.append(xs[ys<top+110].mean()); ext.append((xs.min(),xs.max())); tops.append(top)
    else:
        cx.append(0); ext.append((0,0)); tops.append(H)
    F.append((f.astype(np.uint8),(a*255).astype(np.uint8)))
c=ndimage.gaussian_filter1d(np.array(cx),6,mode='nearest')
half=int(max(max(x-l,r-x) for x,(l,r) in zip(c,ext)))+12; half+=half%2
top=max(int(min(tops))-12,0); top-=top%2
wr=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{half*4}x{H-top}','-r','60','-i','-','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','public/me.mp4'],stdin=sp.PIPE)
for (f,a),x in zip(F,c):
    x0=int(round(x))-half; out=np.zeros((H-top,half*4,3),np.uint8)
    s,e=max(x0,0),min(x0+2*half,W)
    out[:,s-x0:e-x0]=f[top:,s:e]
    out[:,2*half+s-x0:2*half+e-x0]=a[top:,s:e,None]
    wr.stdin.write(out.tobytes())
wr.stdin.close();wr.wait()
json.dump({'w':half*2,'h':H-top,'x':[round(int(round(x))+0.0,1) for x in c]},open('public/path.json','w'))
print(len(F),half*2,H-top,c[0],c[-1])
