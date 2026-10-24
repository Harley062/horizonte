// Local sound synthesis: no recording, request or network dependency.
export class Ambience {
 constructor(){this.context=null;this.nodes=[];this.mode='off';this.volume=.3;this.active=false;this.birds=null;this.epoch=0;this.waveDepth=null;}
 async set(mode,volume=.3,active=true){
  const epoch=++this.epoch;this.volume=Math.max(0,Math.min(1,Number(volume)||0));this.active=active;
  if(mode==='off'||!active){this.stop();this.mode=mode;return;}
  try{
   const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;
   this.context??=new C();await this.context.resume();if(epoch!==this.epoch)return;
   if(this.mode===mode&&this.nodes.length){this.master.gain.setTargetAtTime(this.volume*.32,this.context.currentTime,.12);if(this.waveDepth)this.waveDepth.gain.setTargetAtTime(this.volume*.11,this.context.currentTime,.12);return;}
   this.stop();this.mode=mode;const ac=this.context,master=ac.createGain();this.master=master;master.gain.value=this.volume*.32;master.connect(ac.destination);this.nodes.push(master);
   const buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),samples=buffer.getChannelData(0);let brown=0;
   for(let i=0;i<samples.length;i++){brown=(brown+(Math.random()*2-1)*.025)/1.025;samples[i]=mode==='rain'?(Math.random()*2-1)*.6:brown*5;}
   const noise=ac.createBufferSource(),filter=ac.createBiquadFilter();noise.buffer=buffer;noise.loop=true;filter.type='lowpass';filter.frequency.value=mode==='rain'?4800:mode==='ocean'?950:650;noise.connect(filter);filter.connect(master);noise.start();this.nodes.push(noise,filter);
   if(mode==='ocean'){const wave=ac.createOscillator(),depth=ac.createGain();this.waveDepth=depth;wave.frequency.value=.115;depth.gain.value=this.volume*.11;wave.connect(depth);depth.connect(master.gain);wave.start();this.nodes.push(wave,depth);}
   if(mode==='forest')this.birds=setInterval(()=>{if(!this.active||ac.state!=='running')return;const bird=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime;bird.type='sine';bird.frequency.setValueAtTime(1700+Math.random()*700,now);bird.frequency.exponentialRampToValueAtTime(3100,now+.12);bird.frequency.exponentialRampToValueAtTime(1850,now+.35);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.08,now+.03);gain.gain.exponentialRampToValueAtTime(.001,now+.42);bird.connect(gain);gain.connect(master);bird.start();bird.stop(now+.45);bird.onended=()=>{bird.disconnect();gain.disconnect();};},2300);
  }catch{this.stop();}
 }
 stop(){clearInterval(this.birds);this.birds=null;this.waveDepth=null;for(const n of this.nodes){try{n.stop?.();n.disconnect();}catch{}}this.nodes=[];}
}
