'use strict';
window.EQMedia = (() => {
  const MB = 1024 * 1024;
  const extensions = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'};
  const inputType = file => file.type || (/\.(heic|heif)$/i.test(file.name) ? 'image/heic' : /\.mov$/i.test(file.name) ? 'video/quicktime' : /\.mp4$/i.test(file.name) ? 'video/mp4' : '');
  const isHeic=file=>/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
  let decoder;
  async function decodePhoto(file) {
    if (!isHeic(file)) return file;
    if (file.size>80*MB) throw Error('Şəkil 80 MB-dan böyükdür.');
    const original=URL.createObjectURL(file);
    try { return await photo(file,original); }
    catch {
      decoder ||= new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='./assets/vendor/heic2any/heic2any.min.js';
        script.onload=resolve;
        script.onerror=()=>{decoder=null;script.remove();reject(Error('HEIC çeviricisi yüklənmədi.'));};
        document.head.append(script);
      });
      await decoder;
      const converted=await window.heic2any({blob:file,toType:'image/jpeg',quality:.82});
      return new File([Array.isArray(converted)?converted[0]:converted],file.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'});
    } finally { URL.revokeObjectURL(original); }
  }
  function dimensions(width,height,max) {
    const scale = Math.min(1,max/Math.max(width,height));
    return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
  }
  function load(element,event) {
    return new Promise((resolve,reject) => {
      const finish = callback => () => {
        clearTimeout(timer);
        element.removeEventListener(event,ok);
        element.removeEventListener('error',fail);
        callback();
      };
      const ok = finish(resolve);
      const fail = finish(() => reject(Error('Media bu cihazda açıla bilmədi.')));
      const timer = setTimeout(fail,10000);
      element.addEventListener(event,ok,{once:true});
      element.addEventListener('error',fail,{once:true});
    });
  }
  async function photo(file,url) {
    const image = new Image();
    const ready = load(image,'load');
    image.src=url;
    await ready;
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d',{alpha:false});
    for (const [limit, quality] of [[1600,.78],[1200,.68],[880,.57]]) {
      [canvas.width,canvas.height]=dimensions(image.naturalWidth,image.naturalHeight,limit);
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
      if (blob && blob.size<=MB) {
        return file.size<blob.size && extensions[file.type] ? file : new File([blob],'foto.jpg',{type:'image/jpeg'});
      }
    }
    throw Error('Şəkli 1 MB həddinə qədər sıxışdırmaq mümkün olmadı.');
  }
  async function video(file,url,type) {
    const player=document.createElement('video');
    player.playsInline=true;
    player.muted=true;
    player.preload='metadata';
    const ready=load(player,'loadedmetadata');
    player.src=url;
    await ready;
    if (!Number.isFinite(player.duration) || player.duration<=0 || player.duration>30) throw Error('Video 30 saniyədən uzun olmamalıdır.');
    const original=()=>new File([file],file.name,{type});
    if (file.size<=3*MB) return original();
    const canvas=document.createElement('canvas');
    const mimeTypes=['video/mp4','video/webm;codecs=vp8,opus','video/webm'];
    const mime=mimeTypes.find(item=>window.MediaRecorder?.isTypeSupported(item));
    if (!mime || !canvas.captureStream || !player.captureStream) {
      if (file.size<=8*MB) return original();
      throw Error('Bu brauzerdə video sıxışdırma dəstəklənmir. Qalereyadan 8 MB-dək qısa video seçin.');
    }
    const ctx=canvas.getContext('2d',{alpha:false});
    [canvas.width,canvas.height]=dimensions(player.videoWidth,player.videoHeight,720).map(n=>Math.max(2,n-n%2));
    let animation, timer, source, stream, recorder, result;
    try {
      await player.play();
      source=player.captureStream();
      stream=canvas.captureStream(24);
      for (const track of source.getAudioTracks()) stream.addTrack(track);
      recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:850000,audioBitsPerSecond:96000});
      const chunks=[];
      result=await new Promise((resolve,reject)=>{
        recorder.ondataavailable=e=>{if(e.data.size) chunks.push(e.data);};
        recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType.split(';')[0]}));
        recorder.onerror=()=>reject(Error('Video sıxışdırılmadı.'));
        player.onended=()=>{if(recorder.state==='recording') recorder.stop();};
        timer=setTimeout(()=>reject(Error('Video sıxışdırma müddəti bitdi.')),41000);
        const frame=()=>{
          ctx.drawImage(player,0,0,canvas.width,canvas.height);
          if(!player.ended) animation=requestAnimationFrame(frame);
        };
        recorder.start(500);
        frame();
      });
    } catch (error) {
      if(file.size<=8*MB) return original();
      throw error;
    } finally {
      clearTimeout(timer);
      cancelAnimationFrame(animation);
      if(recorder?.state==='recording') recorder.stop();
      for(const track of stream?.getTracks() || []) track.stop();
      for(const track of source?.getTracks() || []) track.stop();
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    if (result.size && result.size<file.size && result.size<=8*MB && extensions[result.type]) return new File([result],'video.'+extensions[result.type],{type:result.type});
    if(file.size<=8*MB) return original();
    throw Error('Video 8 MB-dək sıxışdırılmadı. Daha kiçik video seçin.');
  }
  async function prepare(files,imagesOnly,progress,signal) {
    const isVideo=file=>inputType(file).startsWith('video/');
    if (files.length>3 || (files.some(isVideo) && (imagesOnly || files.length!==1))) throw Error('Maksimum 3 şəkil və ya 1 video seçin.');
    const prepared=[];
    for (const input of files) {
      const file=await decodePhoto(input);
      if (!file.size || file.size>80*MB) throw Error('Boş və ya 80 MB-dan böyük fayl qəbul edilmir.');
      if (isVideo(file) && !extensions[inputType(file)]) throw Error('MP4, MOV və ya WebM video seçin.');
      if (!isVideo(file) && !inputType(file).startsWith('image/')) throw Error('Dəstəklənən foto və ya video seçin.');
      progress(isVideo(file)?'Video hazırlanır…':'Şəkil sıxışdırılır…');
      const url=URL.createObjectURL(file);
      try { prepared.push(await (isVideo(file) ? video(file,url,inputType(file)) : photo(file,url))); }
      finally { URL.revokeObjectURL(url); }
      signal?.throwIfAborted();
    }
    return prepared;
  }
  return {extensions,prepare,decodePhoto};
})();
