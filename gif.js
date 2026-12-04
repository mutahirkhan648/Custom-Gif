// Chhota sa GIF encoder (koi library nahi chahiye). frames = [Uint8ClampedArray RGBA], delay = centiseconds
function encodeGIF(frames,w,h,delay){
  const o=[],b=(...a)=>{for(const x of a)o.push(x)},w16=v=>b(v&255,(v>>8)&255);
  for(const c of 'GIF89a')b(c.charCodeAt(0));
  w16(w);w16(h);b(0xF7,0,0);
  for(let i=0;i<256;i++)b(Math.round(((i>>5)&7)*255/7),Math.round(((i>>2)&7)*255/7),Math.round((i&3)*255/3));
  b(0x21,0xFF,0x0B);for(const c of 'NETSCAPE2.0')b(c.charCodeAt(0));b(3,1,0,0,0);
  for(const px of frames){
    const idx=new Uint8Array(w*h);
    for(let i=0,j=0;i<idx.length;i++,j+=4)idx[i]=((px[j]>>5)<<5)|((px[j+1]>>5)<<2)|(px[j+2]>>6);
    b(0x21,0xF9,4,0,delay&255,(delay>>8)&255,0,0);
    b(0x2C);w16(0);w16(0);w16(w);w16(h);b(0);b(8);
    const by=lzw(idx);
    for(let p=0;p<by.length;p+=255){const n=Math.min(255,by.length-p);b(n);for(let k=0;k<n;k++)o.push(by[p+k]);}
    b(0);
  }
  b(0x3B);
  return new Uint8Array(o);
}
function lzw(idx){
  const out=[];let cur=0,nb=0,size=9,next=258,dict=new Map();
  const emit=c=>{cur|=c<<nb;nb+=size;while(nb>=8){out.push(cur&255);cur>>=8;nb-=8;}};
  emit(256);let prefix=idx[0];
  for(let i=1;i<idx.length;i++){
    const k=idx[i],key=(prefix<<8)|k,v=dict.get(key);
    if(v!==undefined){prefix=v;continue;}
    emit(prefix);prefix=k;
    if(next===4096){emit(256);next=258;size=9;dict.clear();}
    else{if(next>=(1<<size))size++;dict.set(key,next++);}
  }
  emit(prefix);emit(257);if(nb>0)out.push(cur&255);
  return out;
}
if(typeof module!=='undefined')module.exports={encodeGIF};
