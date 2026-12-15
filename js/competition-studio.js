/* ==========================================================================
 * MATH 461 COMPETITION STUDIO
 * 3D learning views, controlled algorithm animations, ten what-if experiments,
 * three model-comparison workbenches, and five small digital artifacts.
 * All core computations execute locally in the browser.
 * ========================================================================== */
(function (global) {
  "use strict";

  const $ = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const fmt = (n, d = 3) => Number.isFinite(Number(n)) ? Number(n).toFixed(d) : "—";
  const button = (label, cls = "button button-secondary") => {
    const b = $("button", cls, label); b.type = "button"; return b;
  };
  const section = (title, note) => {
    const s = $("section", "lab-card competition-card");
    s.append($("h3", "", title), $("p", "lab-explanation", note));
    return s;
  };

  function seededPoints(type) {
    const groups = type === "kmeans" ? 3 : 2;
    return Array.from({ length: 42 }, (_, i) => {
      const g = i % groups;
      const t = i * 2.399963;
      const center = type === "pca" ? [0, 0, 0] : [[-1.5, -0.8, -0.4], [1.2, 0.9, 0.5], [0.1, 1.7, -1]][g];
      const scale = type === "pca" ? 0.55 : 0.48;
      return {
        x: center[0] + Math.cos(t) * scale + Math.sin(i * 1.7) * 0.2,
        y: center[1] + Math.sin(t) * scale + Math.cos(i * 0.8) * 0.2,
        z: center[2] + Math.sin(t * 0.7) * scale,
        group: g
      };
    });
  }

  function draw3D(canvas, type, state) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
    const points = seededPoints(type);
    const ca = Math.cos(state.a), sa = Math.sin(state.a);
    const cb = Math.cos(state.b), sb = Math.sin(state.b);
    const project = p => {
      const x1 = p.x * ca - p.z * sa;
      const z1 = p.x * sa + p.z * ca;
      const y1 = p.y * cb - z1 * sb;
      const z2 = p.y * sb + z1 * cb;
      const depth = 4.8 + z2;
      const scale = 185 * state.zoom / Math.max(1.2, depth);
      return { x: w / 2 + x1 * scale, y: h / 2 - y1 * scale, depth };
    };
    ctx.strokeStyle = "rgba(148,163,184,.28)"; ctx.lineWidth = 1;
    const origin = project({x:0,y:0,z:0});
    [[1.8,0,0,"X"],[0,1.8,0,"Y"],[0,0,1.8,"Z"]].forEach(axis => {
      const end = project({x:axis[0],y:axis[1],z:axis[2]});
      ctx.beginPath(); ctx.moveTo(origin.x,origin.y); ctx.lineTo(end.x,end.y); ctx.stroke();
      ctx.fillStyle="#52647b"; ctx.font="12px sans-serif"; ctx.fillText(axis[3],end.x+5,end.y-4);
    });
    if (type === "regression") {
      ctx.strokeStyle = "rgba(56,189,248,.75)"; ctx.lineWidth = 1.4;
      for (let i=-5;i<=5;i++) {
        ctx.beginPath();
        for(let j=-5;j<=5;j++){
          const p=project({x:i/3,y:(i/3)*0.45+(j/3)*0.25,z:j/3});
          if(j===-5)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
        }
        ctx.stroke();
      }
    }
    points.map(p=>({p,screen:project(p)})).sort((a,b)=>b.screen.depth-a.screen.depth).forEach(({p,screen})=>{
      const colors=["#38bdf8","#f59e0b","#a78bfa"];
      ctx.beginPath(); ctx.arc(screen.x,screen.y, type==="kmeans"&&p.group===0?5:4,0,Math.PI*2);
      ctx.fillStyle=colors[p.group%colors.length]; ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,.35)";ctx.stroke();
    });
    if(type==="pca"){
      const p1=project({x:-1.7,y:-1.05,z:-0.55}),p2=project({x:1.7,y:1.05,z:0.55});
      ctx.strokeStyle="#facc15";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();
    }
    if(type==="svm"){
      ctx.strokeStyle="#facc15";ctx.lineWidth=2;ctx.setLineDash([7,5]);
      const p1=project({x:-1.8,y:0,z:0}),p2=project({x:1.8,y:0,z:0});
      ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();ctx.setLineDash([]);
    }
    if(type==="kmeans"){
      [[-1.5,-.8,-.4],[1.2,.9,.5],[.1,1.7,-1]].forEach(c=>{
        const p=project({x:c[0],y:c[1],z:c[2]});
        ctx.strokeStyle="#334155";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-8,p.y);ctx.lineTo(p.x+8,p.y);ctx.moveTo(p.x,p.y-8);ctx.lineTo(p.x,p.y+8);ctx.stroke();
      });
    }
  }

  function draw2D(canvas,index,value) {
    const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#ffffff";ctx.fillRect(0,0,w,h);
    const L=42,R=18,T=18,B=32,pw=w-L-R,ph=h-T-B;
    ctx.strokeStyle="rgba(148,163,184,.35)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(L,T);ctx.lineTo(L,T+ph);ctx.lineTo(L+pw,T+ph);ctx.stroke();
    const X=x=>L+x*pw,Y=y=>T+(1-y)*ph;
    const colors=["#38bdf8","#f59e0b","#a78bfa"];
    const points=Array.from({length:24},(_,i)=>({x:.12+(i%6)*.145+Math.sin(i*2)*.025,y:.18+Math.floor(i/6)*.2+Math.cos(i*1.7)*.05,g:i%2}));
    points.forEach(p=>{ctx.beginPath();ctx.arc(X(p.x),Y(p.y),4,0,Math.PI*2);ctx.fillStyle=colors[p.g];ctx.fill();});
    const line=(fn,color,width=2,dash=[])=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();for(let i=0;i<=100;i++){const x=i/100,y=Math.max(0,Math.min(1,fn(x)));if(i===0)ctx.moveTo(X(x),Y(y));else ctx.lineTo(X(x),Y(y));}ctx.stroke();ctx.setLineDash([]);};
    const p=value/10;
    if(index===0){ctx.strokeStyle="#facc15";ctx.lineWidth=2;ctx.beginPath();ctx.arc(X(.52),Y(.52),12+value*4,0,Math.PI*2);ctx.stroke();}
    if(index===1){for(let i=0;i<5;i++){const bar=(i+1)*p/6;ctx.fillStyle=colors[i%2];ctx.fillRect(L+20+i*52,T+ph*(1-bar),30,ph*bar);}}
    if(index===2)line(x=>.18+.62*x*p,"#facc15",3);
    if(index===3)line(x=>1/(1+Math.exp(-((x-.5)*value*2))),"#facc15",3);
    if(index===4){line(x=>.75-.7*x,"#facc15",2);line(x=>.82-.7*x,"#a78bfa",1,[6,4]);line(x=>.68-.7*x,"#a78bfa",1,[6,4]);}
    if(index===5){const threshold=.2+p*.6;line(x => (x < threshold ? 0.72 : 0.28),"#facc15",3);}
    if(index===6){for(let t=0;t<5;t++)line(x=>.2+.55*x+(t-2)*.025*Math.sin(x*8),colors[t%3],1.5);line(x=>.2+.55*x,"#334155",2);}
    if(index===7)line(x=>.18+.6*x-(.18*(1-p))*Math.sin(x*3*Math.PI),"#facc15",3);
    if(index===8){line(x=>.1+.82*x,"#facc15",3);line(x=>.18+.82*x,"#a78bfa",1,[5,4]);}
    if(index===9){[[.25,.3],[.72,.68],[.5,.8]].slice(0,Math.max(2,Math.min(3,Math.round(value/3)))).forEach((c,i)=>{ctx.strokeStyle=colors[i];ctx.lineWidth=3;ctx.beginPath();ctx.arc(X(c[0]),Y(c[1]),9,0,Math.PI*2);ctx.moveTo(X(c[0])-13,Y(c[1]));ctx.lineTo(X(c[0])+13,Y(c[1]));ctx.moveTo(X(c[0]),Y(c[1])-13);ctx.lineTo(X(c[0]),Y(c[1])+13);ctx.stroke();});}
  }

  function build2DGallery(root) {
    const host=$("div","competition-grid");
    const items=[
      ["KNN decision neighbourhood","Adjust k to change the neighbourhood radius."],
      ["Naive Bayes likelihood profile","Change the illustrative prior/likelihood scale."],
      ["Linear Regression fit","Adjust the slope scale of the fitted response line."],
      ["Logistic Regression sigmoid","Adjust coefficient strength and observe the S-curve."],
      ["SVM margin geometry","Inspect the separating line and its two margin guides."],
      ["Decision Tree split regions","Move the split threshold and observe the stepwise prediction."],
      ["Random Forest ensemble","Compare several weak boundaries with their aggregate trend."],
      ["Gradient Boosting updates","Adjust the stage contribution to the additive prediction."],
      ["PCA principal direction","Inspect the leading direction and an offset comparison line."],
      ["K-Means centroid map","Change the cluster count and inspect centroid markers."]
    ];
    items.forEach(([title,note],index)=>{
      const card=section(title,note),canvas=$("canvas","animation-canvas");canvas.width=640;canvas.height=280;
      const label=$("label","form-field");label.appendChild($("span","field-label","Interactive parameter"));
      const slider=$("input","text-input");slider.type="range";slider.min=1;slider.max=10;slider.value=5;
      const value=$("strong","metric-value","5");label.append(slider,value);
      const redraw=()=>{value.textContent=slider.value;draw2D(canvas,index,Number(slider.value));};
      slider.addEventListener("input",redraw);redraw();card.append(canvas,label);host.append(card);
    });
    root.append(host);
  }

  function build3DGallery(root) {
    const host = $("div", "competition-grid");
    const views = [
      ["KNN neighbourhoods","knn","Rotate the feature space to inspect nearby observations and a query point."],
      ["SVM separating margin","svm","The dashed plane is a conceptual separating boundary; points are illustrative."],
      ["Linear regression plane","regression","A fitted-plane teaching view showing how two features can map to a response."],
      ["PCA principal direction","pca","The gold axis illustrates a direction of high variance in the point cloud."],
      ["K-Means clusters","kmeans","Three coloured groups and cross-shaped centroid markers illustrate centroid-based grouping."]
    ];
    views.forEach(([title,type,note])=>{
      const card=section(title,note);
      const canvas=$("canvas","viz-3d");canvas.width=640;canvas.height=360;
      canvas.setAttribute("aria-label",title+" rotatable three-dimensional scatter view");
      const hint=$("p","small-note","Drag to rotate · scroll to zoom");
      const state={a:.65,b:.35,zoom:1,drag:false,x:0,y:0};
      draw3D(canvas,type,state);
      canvas.addEventListener("pointerdown",e=>{state.drag=true;state.x=e.clientX;state.y=e.clientY;canvas.setPointerCapture(e.pointerId);});
      canvas.addEventListener("pointerup",()=>{state.drag=false;});
      canvas.addEventListener("pointercancel",()=>{state.drag=false;});
      canvas.addEventListener("pointermove",e=>{if(!state.drag)return;state.a+=(e.clientX-state.x)*.008;state.b=Math.max(-1.2,Math.min(1.2,state.b+(e.clientY-state.y)*.008));state.x=e.clientX;state.y=e.clientY;draw3D(canvas,type,state);});
      canvas.addEventListener("wheel",e=>{e.preventDefault();state.zoom=Math.max(.55,Math.min(1.8,state.zoom+(e.deltaY<0?.08:-.08)));draw3D(canvas,type,state);},{passive:false});
      const reset=button("Reset view");reset.addEventListener("click",()=>{state.a=.65;state.b=.35;state.zoom=1;draw3D(canvas,type,state);});
      card.append(canvas,hint,reset);host.appendChild(card);
    });
    root.append(host);
  }

  const ANIMATIONS = [
    ["KNN","Distances are calculated, the nearest k neighbours are selected, and their labels vote."],
    ["Naive Bayes","Class priors and feature likelihoods are combined into posterior probabilities."],
    ["Linear Regression","Residuals are measured and gradient descent updates the coefficients."],
    ["Logistic Regression","A linear score passes through the sigmoid and is converted to a class."],
    ["SVM","The separating hyperplane is adjusted to increase the margin while penalizing violations."],
    ["Decision Tree","Candidate splits are scored by impurity reduction and the best split is selected."],
    ["Random Forest","Bootstrap samples train diverse trees whose predictions are aggregated."],
    ["Gradient Boosting","Each weak learner fits the residuals left by the current additive model."],
    ["PCA","The covariance matrix is decomposed and data are projected onto leading eigenvectors."],
    ["K-Means","Points are assigned to the nearest centroid, then centroids are recomputed."]
  ];

  function drawAnimation(canvas,index,step) {
    const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#0b1424";ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="rgba(148,163,184,.35)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(35,h-28);ctx.lineTo(w-20,h-28);ctx.moveTo(35,18);ctx.lineTo(35,h-28);ctx.stroke();
    const progress=step/6;
    if(index===0||index===4||index===5||index===6||index===9){
      for(let i=0;i<16;i++){
        const x=65+(i%8)*62,y=55+Math.floor(i/8)*82+Math.sin(i*2)*8;
        ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fillStyle=i%2?"#f59e0b":"#38bdf8";ctx.fill();
      }
      if(index===0){
        ctx.strokeStyle="#facc15";ctx.lineWidth=2;ctx.beginPath();ctx.arc(65+progress*420,95,28+progress*5,0,Math.PI*2);ctx.stroke();
      } else if(index===4){
        ctx.strokeStyle="#facc15";ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(40+progress*25,190-progress*105);ctx.lineTo(560-progress*25,45+progress*105);ctx.stroke();ctx.setLineDash([]);
      } else if(index===5){
        ctx.strokeStyle="#a78bfa";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(320,25);ctx.lineTo(320,80);ctx.lineTo(175,80);ctx.moveTo(320,80);ctx.lineTo(465,80);ctx.stroke();
        ctx.fillStyle="#334155";ctx.font="13px sans-serif";ctx.fillText("feature ≤ threshold?",240,20);
      } else if(index===6){
        for(let t=0;t<Math.min(5,Math.floor(progress*6)+1);t++){ctx.strokeStyle="#a78bfa";ctx.strokeRect(90+t*90,75,55,90);}
      } else {
        for(let t=0;t<3;t++){ctx.strokeStyle="#facc15";ctx.beginPath();ctx.arc(170+t*150,120,12+progress*5,0,Math.PI*2);ctx.stroke();}
      }
    } else {
      ctx.strokeStyle="#38bdf8";ctx.lineWidth=3;ctx.beginPath();
      for(let x=0;x<=500;x+=5){const t=x/500;let y;
        if(index===1)y=180-90*(1-Math.exp(-progress*3))*Math.sin(t*8);
        else if(index===2)y=205-(35+progress*65)*t;
        else if(index===3)y=210-150/(1+Math.exp(-10*(t-.5)*Math.max(.15,progress)));
        else if(index===7)y=210-140*(1-Math.pow(1-progress,2))*t;
        else y=190-130*Math.sin(t*Math.PI/2)*progress;
        if(x===0)ctx.moveTo(45+x,y);else ctx.lineTo(45+x,y);
      }ctx.stroke();
      if(index===2||index===7){
        for(let i=0;i<7;i++){const x=70+i*68;const y=220-(20+i*17)*progress;ctx.fillStyle="#f59e0b";ctx.fillRect(x,y,13,220-y);}
      }
    }
    ctx.fillStyle="#52647b";ctx.font="13px sans-serif";ctx.fillText("Step "+(step+1)+" of 7",w-105,h-10);
  }

  function buildAnimationLab(root) {
    const grid=$("div","competition-grid");
    ANIMATIONS.forEach(([name,description],index)=>{
      const card=section(name+" · algorithm animation",description);
      const canvas=$("canvas","animation-canvas");canvas.width=640;canvas.height=260;
      let step=0,timer=null;
      const controls=$("div","button-row");
      const status=$("span","small-note","Step 1 / 7");
      const render=()=>{drawAnimation(canvas,index,step);status.textContent="Step "+(step+1)+" / 7";};
      const play=button("Play");const pause=button("Pause");const next=button("Step");const reset=button("Reset");
      play.addEventListener("click",()=>{if(timer)return;timer=global.setInterval(()=>{step=(step+1)%7;render();},700);});
      pause.addEventListener("click",()=>{if(timer){global.clearInterval(timer);timer=null;}});
      next.addEventListener("click",()=>{step=Math.min(6,step+1);render();});
      reset.addEventListener("click",()=>{if(timer){global.clearInterval(timer);timer=null;}step=0;render();});
      render();controls.append(play,pause,next,reset,status);card.append(canvas,controls);grid.appendChild(card);
    });
    root.append(grid);
  }

  const WHAT_IFS = [
    ["KNN","Neighbour count k",1,9,1,3,k=>"Prediction stability changes as the vote includes "+k+" neighbours. Odd k can reduce ties; too-large k can blur local boundaries."],
    ["Naive Bayes","Prior probability of class A",10,90,5,50,p=>{const likelihood=.8,other=.25;const post=(likelihood*p)/(likelihood*p+other*(100-p));return "Posterior P(A|evidence) = "+fmt(post*100,1)+"%. Changing the prior changes the posterior even when likelihoods stay fixed."; }],
    ["Linear Regression","Learning rate",1,50,1,10,rate=>{const eta=rate/100,gradient=-12;return "One gradient update from w=0: w₁ = 0 − η(−12) = "+fmt(eta*12,3)+". A very large step can overshoot the minimum."; }],
    ["Logistic Regression","Classification threshold",10,90,5,50,t=>{const p=0.63;return "For a fixed predicted probability of 0.63, threshold "+(t/100)+" gives class "+(p>=t/100?1:0)+". Lower thresholds usually raise recall and may increase false positives."; }],
    ["SVM","Penalty parameter C",1,100,1,10,c=>{const margin=1.2,violation=.4;return "Illustrative objective = ½w² + C·hinge = 0.5 + "+(c/10).toFixed(1)+" × "+violation+" = "+fmt(.5+c/10*violation,3)+". Larger C penalizes margin violations more strongly."; }],
    ["Decision Tree","Maximum depth",1,8,1,3,d=>"A full binary tree of depth "+d+" can have up to "+(2**d)+" leaf nodes. More depth can capture detail but increases overfitting risk."],
    ["Random Forest","Number of trees",1,200,1,25,n=>"With independent trees, a simplified variance illustration σ²/T gives "+fmt(1/n,4)+" of a single-tree variance unit. Real trees are correlated, so gains are smaller."],
    ["Gradient Boosting","Learning rate",1,50,1,10,r=>{const residual=20,stages=5;return "After "+stages+" identical residual updates, approximate correction = "+fmt(stages*r/100*residual,2)+". Smaller rates usually need more stages."; }],
    ["PCA","Components retained",1,3,1,2,k=>{const v=[.62,.27,.11].slice(0,k).reduce((a,b)=>a+b,0);return "Retained variance = "+fmt(v*100,1)+"%. More components preserve more information but reduce compression."; }],
    ["K-Means","Number of clusters k",2,6,1,3,k=>"The model is asked to form "+k+" clusters. Compare within-cluster SSE and silhouette score; increasing k cannot increase the best achievable SSE but can over-segment data."]
  ];

  function buildWhatIf(root) {
    const grid=$("div","competition-grid");
    WHAT_IFS.forEach(([name,label,min,max,step,initial,explain])=>{
      const card=section(name+" · what-if experiment","Move the control and recalculate the mathematical consequence.");
      const wrap=$("label","form-field");wrap.appendChild($("span","field-label",label));
      const input=$("input","text-input");input.type="range";input.min=min;input.max=max;input.step=step;input.value=initial;
      const value=$("strong","metric-value",String(initial));wrap.append(input,value);
      const output=$("output","lab-result",explain(initial));
      input.addEventListener("input",()=>{value.textContent=input.value;output.textContent=explain(Number(input.value));});
      card.append(wrap,output);grid.appendChild(card);
    });
    root.append(grid);
  }

  function buildComparison(root) {
    const card=section("Three reproducible model-comparison experiments",
      "Models are compared on the same fixed-seed hold-out split within each task. Results are calculated in the browser; they are not pre-recorded scores.");
    const run=button("Run all three comparisons","button button-primary");
    const output=$("div","lab-result","Run the experiments to calculate held-out metrics.");
    run.addEventListener("click",()=>{
      output.replaceChildren();
      try{
        const ds=global.MLDatasets;
        const classification=ds.getDataset("binaryClassification");
        const names=classification.features.map(f=>f.name);
        const X=classification.rows.map(r=>names.map(n=>Number(r[n])));
        const y=classification.rows.map(r=>r[classification.target.name]);
        const trainIdx=[0,2,3,5,6,8,9,11], testIdx=[1,4,7,10];
        const Xtr=trainIdx.map(i=>X[i]),ytr=trainIdx.map(i=>y[i]);
        const Xte=testIdx.map(i=>X[i]),yte=testIdx.map(i=>y[i]);
        const algos=[
          ["KNN",()=>new global.MLSupervisedPart1.KNearestNeighbors({k:3})],
          ["Naive Bayes",()=>new global.MLSupervisedPart1.GaussianNaiveBayes()],
          ["Logistic",()=>new global.MLSupervisedPart2.LogisticRegression({learningRate:.05,iterations:1200})],
          ["SVM",()=>new global.MLSupervisedPart2.LinearSVM({learningRate:.01,iterations:1500,C:1})],
          ["Decision Tree",()=>new global.MLSupervisedPart3.DecisionTreeClassifier({maxDepth:4,randomState:42})],
          ["Random Forest",()=>new global.MLSupervisedPart3.RandomForestClassifier({nEstimators:25,maxDepth:4,randomState:42})]
        ];
        const classificationRows=algos.map(([name,make])=>{const m=make();m.fit(Xtr,ytr);const p=m.predict(Xte);return [name,fmt(p.filter((v,i)=>v===yte[i]).length/p.length*100,1)+"%"];});
        const reg=ds.getDataset("linearRegression"),fn=reg.features.map(f=>f.name);
        const RX=reg.rows.map(r=>fn.map(n=>Number(r[n]))),Ry=reg.rows.map(r=>Number(r[reg.target.name]));
        const rcut=6, Rtr=RX.slice(0,rcut),Rty=Ry.slice(0,rcut),Rte=RX.slice(rcut),Rye=Ry.slice(rcut);
        const linear=new global.MLSupervisedPart1.LinearRegression({learningRate:.01,iterations:2500,l2:.001});linear.fit(Rtr,Rty);
        const boost=new global.MLSupervisedPart4.GradientBoostingRegressor({nEstimators:30,learningRate:.08});boost.fit(Rtr,Rty);
        const mae=m=>m.predict(Rte).reduce((s,v,i)=>s+Math.abs(v-Rye[i]),0)/Rye.length;
        const regressionRows=[["Linear Regression",fmt(mae(linear),3)],["Gradient Boosting",fmt(mae(boost),3)]];
        const customer=ds.getDataset("customerSegments"),cx=customer.features.map(f=>f.name);
        const CX=customer.rows.map(r=>cx.map(n=>Number(r[n])));
        const clusteringRows=[2,3,4].map(k=>{const m=new global.MLUnsupervisedPart1.KMeans({nClusters:k,randomState:42});m.fit(CX);return ["K-Means (k="+k+")",fmt(m.getParameters().inertia,2)];});
        const makeTable=(title,headers,rows,metricLabel)=>{const s=$("section","comparison-result");s.appendChild($("h4","",title));const t=$("table","data-table");const h=$("tr");headers.forEach(v=>h.appendChild($("th","",v)));const thead=$("thead");thead.appendChild(h);t.appendChild(thead);const body=$("tbody");rows.forEach(row=>{const tr=$("tr");row.forEach(v=>tr.appendChild($("td","",v)));body.appendChild(tr);});t.appendChild(body);s.append(t,$("p","small-note",metricLabel));output.appendChild(s);};
        makeTable("Experiment 1 · classification",["Model","Held-out accuracy"],classificationRows,"Same binary dataset and hold-out observations; accuracy is not sufficient for every imbalanced task.");
        makeTable("Experiment 2 · regression",["Model","Held-out MAE"],regressionRows,"Same regression dataset and held-out rows; lower MAE is better.");
        makeTable("Experiment 3 · clustering",["Configuration","Within-cluster SSE"],clusteringRows,"Lower SSE is expected as k increases; choose k using context and additional diagnostics, not SSE alone.");
      }catch(e){output.appendChild($("p","error-message",e.message));}
    });
    card.append(run,output);root.append(card);
  }

  function buildArtifacts(root) {
    const grid=$("div","competition-grid");
    const makeTool=(title,desc,fields,calculate)=>{
      const card=section(title,desc),controls=$("div","lab-controls"),inputs={};
      fields.forEach(([name,value,min,max,step])=>{
        const label=$("label","form-field");label.appendChild($("span","field-label",name));
        const input=$("input","text-input");input.type="number";input.value=value;input.min=min;input.max=max;input.step=step||"any";inputs[name]=input;label.appendChild(input);controls.append(label);
      });
      const run=button("Calculate result","button button-primary"),out=$("output","lab-result","Enter values and calculate.");
      run.addEventListener("click",()=>{try{out.textContent=calculate(Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,Number(v.value)])));}catch(e){out.textContent=e.message;out.classList.add("is-error");}});
      card.append(controls,run,out);grid.append(card);
    };
    makeTool("Artifact 1 · Study-score estimator","A one-feature Linear Regression model trained on a small synthetic teaching set.",[["Study hours",5,0,16]],v=>{
      const m=new global.MLSupervisedPart1.LinearRegression({learningRate:.01,iterations:3000});m.fit([[1],[2],[3],[4],[5],[6],[7],[8]],[42,48,53,61,65,72,76,83]);return "Estimated score: "+fmt(m.predict([[v["Study hours"]]])[0],1)+" points. Synthetic demonstration only.";
    });
    makeTool("Artifact 2 · Evidence-based spam probability","Naive Bayes posterior calculator for an illustrative evidence pattern.",[["Prior spam (%)",35,1,99],["Likelihood if spam (%)",80,1,99],["Likelihood if not spam (%)",20,1,99]],v=>{
      const a=v["Prior spam (%)"]/100,b=v["Likelihood if spam (%)"]/100,c=v["Likelihood if not spam (%)"]/100;const p=a*b/(a*b+(1-a)*c);return "Posterior spam probability: "+fmt(p*100,1)+"%. This is a teaching calculator, not a deployed filter.";
    });
    makeTool("Artifact 3 · Customer segment finder","Assign a new two-feature customer profile to the nearest fitted K-Means centroid.",[["Annual spend (scaled units)",4,0,10],["Visits per month",3,0,10]],v=>{
      const X=[[1,2],[2,1],[1.5,2.5],[7,8],[8,7],[7.5,8.5],[4,4],[5,4.5],[4.5,5]];const m=new global.MLUnsupervisedPart1.KMeans({nClusters:3,randomState:42});m.fit(X);const x=[v["Annual spend (scaled units)"],v["Visits per month"]];const d=m.getParameters().centroids.map(c=>Math.hypot(c[0]-x[0],c[1]-x[1]));return "Assigned to segment "+(d.indexOf(Math.min(...d))+1)+". Distances: "+d.map(x=>fmt(x,2)).join(", ")+".";
    });
    makeTool("Artifact 4 · Churn-risk threshold explorer","Logistic probability and a user-selected decision threshold.",[["Predicted probability (%)",62,0,100],["Decision threshold (%)",50,1,99]],v=>{
      const p=v["Predicted probability (%)"]/100,t=v["Decision threshold (%)"]/100;return "Predicted class: "+(p>=t?"HIGH RISK":"LOW RISK")+". Probability "+fmt(p*100,1)+"%; threshold "+fmt(t*100,1)+"%. Threshold changes trade-offs between false positives and false negatives.";
    });
    makeTool("Artifact 5 · Crop-yield estimator","A Gradient Boosting regression-stump model fitted to synthetic input-output examples.",[["Rainfall index",6,0,10],["Fertilizer index",5,0,10]],v=>{
      const X=[[1,2],[2,3],[3,2],[4,5],[5,4],[6,6],[7,7],[8,8],[9,7]],y=[1.8,2.2,2.5,3.4,3.7,4.4,5.1,5.7,6.0];const m=new global.MLSupervisedPart4.GradientBoostingRegressor({nEstimators:35,learningRate:.08});m.fit(X,y);return "Illustrative yield index: "+fmt(m.predict([[v["Rainfall index"],v["Fertilizer index"]]])[0],2)+". Synthetic model; not agricultural advice.";
    });
  }

  function buildIrisProject(root) {
    const card=section("End-to-end real-data project · Iris species classification",
      "A complete browser-run workflow using the documented public Iris dataset: inspect the data, make a stratified train/test split, fit a selected classifier, evaluate held-out predictions, and interpret class-level errors. The four measurements are in centimetres; the three labels are species.");
    const controls=$("div","lab-controls"),label=$("label","form-field");
    label.appendChild($("span","field-label","Classifier"));
    const select=$("select","text-input");
    [["knn","K-Nearest Neighbors"],["nb","Gaussian Naive Bayes"],["tree","Decision Tree"],["forest","Random Forest"]].forEach(([v,n])=>select.appendChild(new Option(n,v)));
    label.appendChild(select);
    const run=button("Run complete Iris pipeline","button button-primary");
    controls.append(label,run);
    const output=$("div","lab-result","Choose a classifier and run the pipeline to calculate held-out metrics.");
    run.addEventListener("click",()=>{
      output.replaceChildren();
      try{
        const ds=global.MLDatasets.getDataset("iris"),featureNames=ds.features.map(f=>f.name);
        const X=ds.rows.map(r=>featureNames.map(n=>Number(r[n]))),y=ds.rows.map(r=>r[ds.target.name]);
        const classes=ds.target.values,train=[],test=[];
        classes.forEach((cls,classIndex)=>{
          const indices=y.map((v,i)=>v===cls?i:-1).filter(i=>i>=0);
          let seed=2026+classIndex;
          for(let i=indices.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[indices[i],indices[j]]=[indices[j],indices[i]];}
          test.push(...indices.slice(0,10));train.push(...indices.slice(10));
        });
        const Xtr=train.map(i=>X[i]),ytr=train.map(i=>y[i]),Xte=test.map(i=>X[i]),yte=test.map(i=>y[i]);
        let model;
        if(select.value==="knn")model=new global.MLSupervisedPart1.KNearestNeighbors({k:5});
        if(select.value==="nb")model=new global.MLSupervisedPart1.GaussianNaiveBayes();
        if(select.value==="tree")model=new global.MLSupervisedPart3.DecisionTreeClassifier({maxDepth:4,randomState:42});
        if(select.value==="forest")model=new global.MLSupervisedPart3.RandomForestClassifier({nEstimators:60,maxDepth:4,randomState:42});
        model.fit(Xtr,ytr);const pred=model.predict(Xte);
        const correct=pred.filter((v,i)=>v===yte[i]).length,accuracy=correct/pred.length;
        const metrics=$("div","results-grid");
        [["Observations",String(X.length)],["Training rows",String(train.length)],["Held-out rows",String(test.length)],["Test accuracy",fmt(accuracy*100,1)+"%"]].forEach(([a,b])=>{const m=$("div","metric-card");m.append($("span","metric-label",a),$("strong","metric-value",b));metrics.append(m);});
        output.append(metrics);
        const matrix=classes.map(()=>classes.map(()=>0));
        pred.forEach((v,i)=>matrix[classes.indexOf(yte[i])][classes.indexOf(v)]++);
        const table=$("table","data-table"),head=$("thead"),hr=$("tr");["Actual \\ Predicted",...classes].forEach(v=>hr.appendChild($("th","",v)));head.append(hr);table.append(head);
        const body=$("tbody");matrix.forEach((row,i)=>{const tr=$("tr");tr.appendChild($("th","",classes[i]));row.forEach(v=>tr.appendChild($("td","",String(v))));body.append(tr);});table.append(body);
        output.append($("h4","","Confusion matrix"),table);
        const perClass=$("table","data-table"),ph=$("thead"),pr=$("tr");["Species","Precision","Recall","Support"].forEach(v=>pr.appendChild($("th","",v)));ph.append(pr);perClass.append(ph);
        const pb=$("tbody");
        classes.forEach((cls,i)=>{const tp=matrix[i][i],fp=matrix.reduce((sum,row,j)=>sum+(j===i?0:row[i]),0),fn=matrix[i].reduce((sum,v,j)=>sum+(j===i?0:v),0),support=matrix[i].reduce((a,b)=>a+b,0);const tr=$("tr");[cls,fmt(tp/(tp+fp||1),3),fmt(tp/(tp+fn||1),3),String(support)].forEach(v=>tr.appendChild($("td","",v)));pb.append(tr);});
        perClass.append(pb);output.append($("h4","","Per-class evaluation"),perClass);
        if(model.featureImportances){output.append($("p","lab-explanation","Normalized feature importance: "+model.featureImportances.map((v,i)=>featureNames[i]+" "+fmt(v,3)).join(" · ")));}
        output.append($("p","small-note","Protocol: 40 training and 10 test observations per species (stratified 80/20 split). The test set is not used for fitting. Results depend on the selected model and fixed random seed; this compact dataset is a teaching benchmark, not a deployment recommendation."));
      }catch(e){output.append($("p","error-message",e.message));}
    });
    card.append(controls,output);
    const workflow=$("ol","project-pipeline");
    ["Problem: classify Iris species from four flower measurements","Data: 150 public observations, three classes, four numeric features","Preprocessing: verify units and missing values; scaling is not required for this small same-unit demonstration","Split: stratified 80% training / 20% held-out test data","Model: KNN, Gaussian Naive Bayes, Decision Tree, or Random Forest","Evaluation: accuracy, confusion matrix, per-class precision and recall","Interpretation: inspect class-specific errors and feature importance where available","Decision: use results as an educational benchmark; document limitations"].forEach(t=>workflow.appendChild($("li","",t)));
    card.append($("h4","","Pipeline record"),workflow);
    root.append(card);
  }

  function buildRubric(root) {
    const card=section("Instructor-guided assessment rubric","The website is organized to demonstrate these twelve areas of learning, implementation, validation, and communication.");
    const rows=[
      ["Course content and conceptual understanding",10],
      ["Mathematical foundations",15],
      ["Data understanding and preprocessing",10],
      ["ML implementation",10],
      ["Interactive ML laboratories",10],
      ["Visualization and animation",10],
      ["Model evaluation and scientific validation",10],
      ["What-if analysis and model comparison",5],
      ["Real-world applications and decision support",5],
      ["Website design and user experience",5],
      ["Originality and innovation",5],
      ["Documentation, presentation and viva",5]
    ];
    const table=$("table","data-table"),head=$("thead"),hr=$("tr");
    ["Assessment area","Marks"].forEach(v=>hr.appendChild($("th","",v)));
    head.appendChild(hr);table.appendChild(head);
    const body=$("tbody");
    rows.forEach(([name,marks])=>{const tr=$("tr");tr.append($("td","",name),$("td","",String(marks)));body.appendChild(tr);});
    const total=$("tr");total.append($("th","","Total"),$("th","","100"));body.appendChild(total);
    table.appendChild(body);card.append(table);root.append(card);
  }

  function renderCompetitionStudio(target) {
    const mount=typeof target==="string"?document.querySelector(target):target;
    if(!mount)throw new Error("Competition studio mount was not found.");
    const root=$("div","competition-studio");
    const intro=$("p","lab-explanation","The views below are live teaching tools. The 3D point clouds are illustrative coordinates, while model comparisons and digital artifacts run actual local calculations. Drag 3D plots to rotate and use the mouse wheel to zoom.");
    root.append(intro);
    buildRubric(root);
    buildIrisProject(root);
    const twoD=section("Ten interactive 2D visualizations","Each plot includes a parameter control and redraws when the input changes.");
    build2DGallery(twoD);root.append(twoD);
    const gallery=section("Five interactive 3D visualizations","Each plot supports rotation and zoom. Axes and surfaces represent the mathematical geometry of the selected method.");
    build3DGallery(gallery);root.append(gallery);
    const animations=section("Ten step-by-step algorithm animations","Use Play, Pause, Step, and Reset to inspect the stages. Animations are educational visual explanations, not recordings of a model training run.");
    buildAnimationLab(animations);root.append(animations);
    const whatIf=section("Ten adjustable what-if scenarios","Each control recomputes a mathematical consequence so you can explain how a parameter changes model behaviour.");
    buildWhatIf(whatIf);root.append(whatIf);
    const comparisons=section("Model comparison workbench","Compare algorithms on consistent datasets and held-out observations, then inspect the limitations of each metric.");
    buildComparison(comparisons);root.append(comparisons);
    const artifacts=section("Five functional digital artifacts","Small browser tools that accept user inputs and calculate an output using or illustrating one of the selected algorithms.");
    buildArtifacts(artifacts);root.append(artifacts);
    mount.replaceChildren(root);
    return {element:root,visualizations2D:10,visualizations3D:5,animations:ANIMATIONS.length,whatIfScenarios:WHAT_IFS.length,artifacts:5};
  }

  global.renderCompetitionStudio=renderCompetitionStudio;
  global.MLCompetitionStudio=Object.freeze({render:renderCompetitionStudio,animations:ANIMATIONS,whatIfScenarios:WHAT_IFS});
  if(typeof module!=="undefined"&&module.exports)module.exports={renderCompetitionStudio};
})(typeof window!=="undefined"?window:globalThis);
