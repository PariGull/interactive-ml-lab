/* Advanced course topics: manifold learning and a browser face-detection pipeline. */
(function (global) {
  "use strict";
  const $=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  function points(){
    return Array.from({length:42},(_,i)=>{const t=1.5*Math.PI*(1+2*i/41),h=2*i/41-1;return [t*Math.cos(t)/6,h*2,t*Math.sin(t)/6];});
  }
  function distances(data){
    return data.map(a=>data.map(b=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])));
  }
  function shortestPaths(matrix,k){
    const n=matrix.length, d=matrix.map(row=>row.map(()=>Infinity));
    matrix.forEach((row,i)=>{
      const nearest=row.map((v,j)=>({v,j})).filter(x=>x.j!==i).sort((a,b)=>a.v-b.v).slice(0,k);
      nearest.forEach(x=>{d[i][x.j]=x.v;d[x.j][i]=Math.min(d[x.j][i],x.v);});
      d[i][i]=0;
    });
    for(let m=0;m<n;m++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(d[i][m]+d[m][j]<d[i][j])d[i][j]=d[i][m]+d[m][j];
    const finite=d.flat().filter(Number.isFinite),fallback=Math.max(...finite)*2;
    return d.map(row=>row.map(v=>Number.isFinite(v)?v:fallback));
  }
  function jacobi(matrix){
    const n=matrix.length,a=matrix.map(r=>r.slice()),v=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));
    for(let iter=0;iter<Math.max(1,n*n*8);iter++){
      let p=0,q=1,max=0;
      for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(a[i][j])>max){max=Math.abs(a[i][j]);p=i;q=j;}
      if(max<1e-10)break;
      const angle=.5*Math.atan2(2*a[p][q],a[q][q]-a[p][p]),c=Math.cos(angle),s=Math.sin(angle);
      const app=c*c*a[p][p]-2*s*c*a[p][q]+s*s*a[q][q],aqq=s*s*a[p][p]+2*s*c*a[p][q]+c*c*a[q][q];
      for(let r=0;r<n;r++)if(r!==p&&r!==q){const arp=a[r][p],arq=a[r][q];a[r][p]=a[p][r]=c*arp-s*arq;a[r][q]=a[q][r]=s*arp+c*arq;}
      a[p][p]=app;a[q][q]=aqq;a[p][q]=a[q][p]=0;
      for(let r=0;r<n;r++){const vrp=v[r][p],vrq=v[r][q];v[r][p]=c*vrp-s*vrq;v[r][q]=s*vrp+c*vrq;}
    }
    return Array.from({length:n},(_,i)=>({value:a[i][i],vector:v.map(row=>row[i])})).sort((x,y)=>y.value-x.value);
  }
  function mds(distance){
    const n=distance.length,means=distance.map(row=>row.reduce((s,x)=>s+x*x,0)/n),grand=means.reduce((s,x)=>s+x,0)/n;
    const b=distance.map((row,i)=>row.map((d,j)=>-.5*(d*d-means[i]-means[j]+grand)));
    const eig=jacobi(b),axes=eig.slice(0,2);
    return distance.map((_,i)=>axes.map(axis=>Math.sqrt(Math.max(0,axis.value))*axis.vector[i]));
  }
  function renderManifold(host){
    const card=$("section","lab-card");
    card.append($("h3","","Manifold learning: unfold a Swiss roll"),
      $("p","lab-explanation","Manifold learning seeks a low-dimensional representation that preserves meaningful structure in data. MDS preserves pairwise distances; Isomap first estimates geodesic distances on a neighbourhood graph; LLE reconstructs each point from nearby neighbours and preserves those local reconstruction weights."));
    const controls=$("div","lab-controls"),methodLabel=$("label","form-field"),methodName=$("span","field-label","Embedding method"),method=$("select","text-input");
    [["mds","Classical MDS (Euclidean distances)"],["isomap","Isomap (graph geodesic distances)"]].forEach(([v,t])=>{const o=$("option","",t);o.value=v;method.appendChild(o);});
    methodLabel.append(methodName,method);
    const kLabel=$("label","form-field"),kName=$("span","field-label","Neighbour count (Isomap)"),k=$("input","text-input");k.type="range";k.min=3;k.max=10;k.value=6;const kOut=$("strong","metric-value","6");kLabel.append(kName,k,kOut);controls.append(methodLabel,kLabel);
    const canvas=$("canvas","animation-canvas");canvas.width=720;canvas.height=360;canvas.setAttribute("aria-label","Computed two-dimensional Swiss roll embedding");
    const result=$("p","lab-result","");
    function draw(){
      kOut.textContent=k.value;const source=points(),euclidean=distances(source),D=method.value==="isomap"?shortestPaths(euclidean,Number(k.value)):euclidean,embedding=mds(D);
      const xs=embedding.map(p=>p[0]),ys=embedding.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
      const ctx=canvas.getContext("2d");ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.strokeStyle="#d8dce5";ctx.beginPath();ctx.moveTo(38,18);ctx.lineTo(38,326);ctx.lineTo(700,326);ctx.stroke();
      embedding.forEach((p,i)=>{const x=48+(p[0]-minX)/(maxX-minX||1)*630,y=315-(p[1]-minY)/(maxY-minY||1)*280;ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle="hsl("+Math.round(i/embedding.length*270+190)+" 62% 56%)";ctx.fill();});
      result.textContent=method.value==="isomap"?"Isomap computed from a "+k.value+"-nearest-neighbour graph using shortest-path geodesic distances, then classical MDS.":"Classical MDS computed from Euclidean pairwise distances, then projected onto the two largest positive eigen-directions.";
    }
    method.addEventListener("change",draw);k.addEventListener("input",draw);card.append(controls,canvas,result);
    const theory=$("p","small-note","MDS objective: preserve pairwise distances as closely as possible. Isomap replaces straight-line distances with shortest-path distances along the neighbourhood graph. LLE instead preserves local linear reconstruction weights; it is described here conceptually and is not computed in this demo.");
    card.appendChild(theory);host.appendChild(card);draw();
  }
  function renderFaceDetection(host){
    const card=$("section","lab-card");
    card.append($("h3","","Face detection pipeline"),
      $("p","lab-explanation","Upload an image and run the browser's native FaceDetector API when available. The pipeline demonstrates image input, candidate detection, bounding-box output, and visual inspection. It does not upload the image or send it to a server."));
    const input=$("input","text-input");input.type="file";input.accept="image/*";
    const canvas=$("canvas","face-overlay");canvas.width=720;canvas.height=420;
    const status=$("p","lab-result","Choose an image to begin.");status.setAttribute("role","status");
    const run=$("button","button button-primary","Run face detection");run.type="button";run.disabled=true;
    let image=null;
    input.addEventListener("change",()=>{
      const file=input.files&&input.files[0];if(!file)return;
      const url=URL.createObjectURL(file);image=new Image();
      image.onload=()=>{const scale=Math.min(1,720/image.width,420/image.height);canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);run.disabled=false;status.textContent="Image loaded locally. Select Run face detection.";URL.revokeObjectURL(url);};
      image.onerror=()=>{status.textContent="The selected image could not be read.";URL.revokeObjectURL(url);};
      image.src=url;
    });
    run.addEventListener("click",async()=>{
      if(!image)return;
      const ctx=canvas.getContext("2d"),scale=Math.min(1,720/image.width,420/image.height),w=Math.round(image.width*scale),h=Math.round(image.height*scale);
      canvas.width=w;canvas.height=h;ctx.drawImage(image,0,0,w,h);
      if(typeof global.FaceDetector!=="function"){status.textContent="This browser does not expose the experimental FaceDetector API. No detection result is fabricated. Try a browser/device that supports FaceDetector; the image remains local.";return;}
      try{
        const detector=new global.FaceDetector({fastMode:false,maxDetectedFaces:20}),faces=await detector.detect(image);
        faces.forEach(face=>{const b=face.boundingBox;ctx.strokeStyle="#6254d9";ctx.lineWidth=Math.max(2,w/300);ctx.strokeRect(b.x*scale,b.y*scale,b.width*scale,b.height*scale);});
        status.textContent=faces.length+" face region(s) detected. Boxes show browser API output; accuracy depends on browser implementation, image quality, lighting, pose, and occlusion.";
      }catch(error){status.textContent="Detection failed: "+error.message+". The browser API may be unavailable or restricted."; }
    });
    card.append(input,run,canvas,status,$("p","small-note","Pipeline stages: image acquisition → candidate region detection by the browser API → bounding-box filtering/inspection → visual output. Detection is browser-dependent and is not a production biometric system."));
    host.appendChild(card);
  }
  function renderAdvancedTopics(target){
    const mount=typeof target==="string"?document.querySelector(target):target;if(!mount)throw new Error("Advanced topics mount was not found.");
    const root=$("div","competition-studio");root.append($("p","lab-explanation","Two additional syllabus components: nonlinear manifold embeddings and an image-based face-detection pipeline."));
    const manifold=$("div","");renderManifold(manifold);const face=$("div","");renderFaceDetection(face);root.append(manifold,face);mount.replaceChildren(root);
    return {element:root,manifoldMethods:["MDS","Isomap","LLE theory"],faceDetection:true};
  }
  global.renderAdvancedTopics=renderAdvancedTopics;
})(typeof window!=="undefined"?window:globalThis);
