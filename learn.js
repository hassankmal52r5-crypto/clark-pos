/* Clark Pos - practice layer (content file, no build step).
   1) Tap the centering point on the patient-position photo.
   2) Rotation slider between the orientations of the same part.
   Reads window.CLD / window.CLPH. Writes only localStorage "clarkpos.prac". */
(function(){
if(window.CLP)return;
var KEY="clarkpos.prac";
var NS="http://www.w3.org/2000/svg";
function st(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return{}}}
function sav(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}

/* landmarks: x,y are % of the photo, taken from the card's own centering text
   and checked against the photo. t = tolerance as a fraction of photo width. */
var PT={
 "hand-pa":      {x:44.5,y:61.5,t:0.075,l:"3rd metacarpal head",a:"رأس المشطية الثالثة"},
 "hand-obl":     {x:46.0,y:50.0,t:0.075,l:"3rd metacarpal head",a:"رأس المشطية الثالثة"},
 "hand-lateral": {x:49.5,y:56.5,t:0.075,l:"2nd metacarpal head",a:"رأس المشطية الثانية"},
 "wrist-pa":     {x:41.0,y:41.5,t:0.070,l:"between the styloids",a:"بين الإبريين"},
 "wrist-obl":    {x:48.0,y:40.0,t:0.070,l:"between the styloids",a:"بين الإبريين"},
 "wrist-lat":    {x:49.5,y:45.0,t:0.070,l:"radial styloid",a:"الإبري الكعبري"}
};

var ROT={
 "Hand":{why:"الدوران بيفصل عظام المشط عن بعض ويبيّن المفاصل في بروفايل. السنتر بيتحرك مع كل وضعية.",
  stops:[
   {id:"hand-pa",deg:0,n:"PA",ar:"اليد مسطحة على الكاسيت، الصوابع مفرودة. الشعاع عمودي.",c:"رأس المشطية الثالثة"},
   {id:"hand-obl",deg:45,n:"Oblique 45°",ar:"اليد مدوّرة ٤٥° على وسادة، الإبهام لفوق. الشعاع مايل.",c:"رأس المشطية الثالثة"},
   {id:"hand-lateral",deg:90,n:"Lateral",ar:"اليد ٩٠°، الإبهام لفوق والصوابع مفرودة.",c:"رأس المشطية الثانية"}
  ]},
 "Wrist":{why:"دوران الرسغ بيبيّن الإبريين والمفاصل الرسغية من غير تراكب. السنتر بيتحرك مع الوضعية.",
  stops:[
   {id:"wrist-pa",deg:0,n:"PA",ar:"الرسغ مسطح على الكاسيت، الشعاع بين الإبريين.",c:"بين الإبريين"},
   {id:"wrist-obl",deg:45,n:"Oblique 45°",ar:"الرسغ مدوّر ٤٥°، الشعاع لسه بين الإبريين.",c:"بين الإبريين"},
   {id:"wrist-lat",deg:90,n:"Lateral",ar:"الرسغ جانبي، الشعاع على الإبري الكعبري.",c:"الإبري الكعبري"}
  ]}
};

var CSS=[
".cl-wrap{margin:10px 0 2px}",
".cl-bar{display:flex;gap:8px;align-items:center}",
".cl-b{flex:1;padding:11px 12px;border:0;border-radius:12px;background:#2dd4bf;color:#0b2a26;font-weight:700;font-size:15px;cursor:pointer}",
".cl-b.on{background:#2a2c32;color:#eee;border:1px solid #444850}",
".cl-sc{font-size:12px;color:#9aa0aa;white-space:nowrap}",
".cl-msg{font-size:14px;line-height:1.55;text-align:center;margin:8px 0 0}",
".cl-msg.ok{color:#5fd39a}.cl-msg.no{color:#ff8a9b}",
".cl-again{display:block;margin:8px auto 0;padding:7px 16px;border-radius:10px;background:#2a2c32;border:1px solid #444850;color:#eee;font-size:14px;cursor:pointer}",
".cl-p2{position:relative;width:100%;aspect-ratio:4/5;background:#07131a;border-radius:10px;overflow:hidden;margin-top:10px;display:none}",
".cl-p2.on{display:block}",
".cl-p2 img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain}",
".cl-ov{position:absolute;left:0;top:0;right:0;bottom:0;z-index:2;cursor:crosshair}",
".cl-hint{position:absolute;left:0;right:0;top:0;padding:11px 8px 7px;font-size:11px;line-height:1.35;text-align:center;background:linear-gradient(rgba(0,0,0,.75),rgba(0,0,0,0));color:#fff;pointer-events:none}",
".cl-ring{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:3px solid #4fb87a;box-shadow:0 0 0 2px rgba(0,0,0,.5);pointer-events:none}",
".cl-ring.no{border-color:#ff5a6e}",
".cl-dot{position:absolute;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;border-radius:50%;background:#f2c744;border:2px solid #1b1d22;box-shadow:0 0 0 2px rgba(255,255,255,.45);pointer-events:none}",
".cl-lab{position:absolute;padding:3px 7px;border-radius:8px;background:rgba(8,10,18,.9);border:1px solid #f2c744;color:#fff;font-size:11px;line-height:1.3;text-align:center;pointer-events:none}",
".cl-svg{position:absolute;left:0;top:0;pointer-events:none}",
".cl-rot{margin:16px 0 0}",
".cl-rbtn{width:100%;padding:11px;border-radius:12px;background:#2a2c32;border:1px solid #444850;color:#eee;font-size:15px;font-weight:600;cursor:pointer}",
".cl-rbody{display:none;margin-top:10px}",
".cl-rbody.on{display:block}",
".cl-rh{text-align:center;font-size:13px;color:#f2c744;margin-bottom:7px}",
".cl-stage{position:relative;width:100%;aspect-ratio:1/1;background:#07131a;border-radius:10px;overflow:hidden}",
".cl-stage img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain}",
".cl-sdot{position:absolute;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;border-radius:50%;background:#f2c744;border:2px solid #1b1d22;box-shadow:0 0 0 2px rgba(255,255,255,.4);pointer-events:none;transition:left .12s linear,top .12s linear}",
".cl-range{width:100%;margin:10px 0 0;accent-color:#f2c744;height:28px}",
".cl-cap{font-size:14px;line-height:1.55;text-align:center;margin-top:2px}",
".cl-cap b{color:#f2c744}",
".cl-note{font-size:11px;line-height:1.5;color:#9aa0aa;text-align:center;margin:6px 0 0}"
].join("\n");

function css(){if(document.getElementById("cl-css"))return;var s=document.createElement("style");s.id="cl-css";s.textContent=CSS;document.head.appendChild(s)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function setAR(e,r){e.style.aspectRatio=String(r);var w=e.clientWidth||(e.parentNode&&e.parentNode.clientWidth)||300;e.style.height=Math.round(w*r)+"px"}
function imgBox(img,host){var nw=img.naturalWidth||1,nh=img.naturalHeight||1,hw=host.clientWidth,hh=host.clientHeight;var s=Math.min(hw/nw,hh/nh);return{x:(hw-nw*s)/2,y:(hh-nh*s)/2,w:nw*s,h:nh*s}}
function ph(cb){if(window.CLPH&&CLPH["hand-pa"]){cb();return}
  var c=window.__cp;
  if(c&&c.load){c.load("ph.js",function(){cb()});return}
  var s=document.createElement("script");s.src="ph.js";s.onload=function(){cb()};document.head.appendChild(s)}

function attach(app,p){
  var pt=PT[p.id]||null,rotCfg=ROT[p.g]||null;
  if(!pt&&!rotCfg)return;
  var imgs=app.querySelector(".imgs");
  if(!imgs)return;
  var tile=imgs.querySelectorAll(".tile")[0];
  var cap=app.querySelector(".cap");
  if(!tile||!cap)return;
  css();
  var wrap=el("div","cl-wrap");
  cap.parentNode.insertBefore(wrap,cap.nextSibling);
  if(pt)practice(wrap,p,pt);
  if(rotCfg&&rotCfg.stops.filter(function(s){return s.id===p.id}).length)rotBlock(wrap,p,rotCfg);
}

/* ---------- 1. tap the centering point ---------- */
function practice(wrap,p,pt){
  var bar=el("div","cl-bar"),b=el("button","cl-b","اضغط مكان السنتر · Tap the beam centre"),sc=el("span","cl-sc",""),msg=el("p","cl-msg","");
  bar.appendChild(b);bar.appendChild(sc);wrap.appendChild(bar);
  var stage=el("div","cl-p2"),im=document.createElement("img");im.alt="Patient position";
  stage.appendChild(im);wrap.appendChild(stage);wrap.appendChild(msg);
  var ov=null,live=false,curAr=0.8;
  function score(){var s=st(),k=s[p.id]||{a:0,o:0};sc.textContent=k.a?("صح "+k.o+"/"+k.a):""}
  score();
  b.onclick=function(){if(live){stop();return}ph(start)};
  window.addEventListener("resize",function(){if(live)setAR(stage,curAr)});
  function stop(){live=false;stage.className="cl-p2";b.className="cl-b";b.textContent="اضغط مكان السنتر · Tap the beam centre";msg.textContent="";msg.className="cl-msg";ov=null}
  function start(){
    if(!window.CLPH||!CLPH[p.id]){msg.className="cl-msg no";msg.textContent="الصورة لسه بتحمّل.";return}
    im.src=CLPH[p.id];
    stage.className="cl-p2 on";
    var ar=(im.naturalWidth&&im.naturalHeight)?im.naturalWidth/im.naturalHeight:0.8;
    ar=Math.max(0.6,Math.min(1.35,ar));curAr=ar;setAR(stage,ar);b.className="cl-b on";b.textContent="× وقف التمرين · Stop";live=true;
    msg.className="cl-msg";msg.textContent="";
    ov=el("div","cl-ov",'<div class="cl-hint">اضغط مكان السنتر · Tap where the beam is centred</div>');
    stage.appendChild(ov);
    ov.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();answer(e)},true);
  }
  function answer(e){
    if(!im.naturalWidth)return;
    var r=stage.getBoundingClientRect(),bx=imgBox(im,stage);
    var nx=(e.clientX-r.left-bx.x)/bx.w,ny=(e.clientY-r.top-bx.y)/bx.h;
    if(nx<0||nx>1||ny<0||ny>1)return;
    var lx=pt.x/100,ly=pt.y/100;
    var dx=(nx-lx)*bx.w,dy=(ny-ly)*bx.h,d=Math.sqrt(dx*dx+dy*dy),ok=d<=pt.t*bx.w;
    var s=st(),k=s[p.id]||{a:0,o:0};k.a++;if(ok)k.o++;s[p.id]=k;sav(s);score();
    draw(bx,nx,ny,lx,ly,ok);
    msg.className="cl-msg "+(ok?"ok":"no");
    msg.innerHTML=(ok?"✓ صح — السنتر على <b>"+pt.a+"</b><br><span class=\"muted s\">"+pt.l+"</span>":"✗ غلط — السنتر على <b>"+pt.a+"</b><br><span class=\"muted s\">"+pt.l+" · الدايرة الحمرا مكان ضغطتك، والصفرا مكان السنتر الصح</span>");
    var ag=el("button","cl-again","جرب تاني · Try again");
    ag.onclick=function(){msg.textContent="";msg.className="cl-msg";ov.innerHTML='<div class="cl-hint">اضغط مكان السنتر · Tap where the beam is centred</div>'};
    msg.appendChild(ag);
  }
  function draw(bx,nx,ny,lx,ly,ok){
    if(!ov)return;
    var W=stage.clientWidth,H=stage.clientHeight;
    ov.innerHTML="";
    var X=bx.x+lx*bx.w,Y=bx.y+ly*bx.h;
    var ring=el("div","cl-ring"+(ok?"":" no"));
    ring.style.left=(bx.x+nx*bx.w)+"px";ring.style.top=(bx.y+ny*bx.h)+"px";ov.appendChild(ring);
    var dot=el("div","cl-dot");dot.style.left=X+"px";dot.style.top=Y+"px";ov.appendChild(dot);
    var right=X<W*0.55;
    var ax=right?W-6:6,ay=Math.max(26,Math.min(H-30,Y-46));
    var sv=document.createElementNS(NS,"svg");sv.setAttribute("class","cl-svg");sv.setAttribute("width",W);sv.setAttribute("height",H);
    var ln=document.createElementNS(NS,"line");
    ln.setAttribute("x1",X);ln.setAttribute("y1",Y);ln.setAttribute("x2",ax);ln.setAttribute("y2",ay);
    ln.setAttribute("stroke","#f2c744");ln.setAttribute("stroke-width","1.6");sv.appendChild(ln);
    var c=document.createElementNS(NS,"circle");c.setAttribute("cx",X);c.setAttribute("cy",Y);c.setAttribute("r","4.5");c.setAttribute("fill","none");c.setAttribute("stroke","#f2c744");sv.appendChild(c);
    ov.appendChild(sv);
    var lab=el("div","cl-lab",pt.l+"<br>"+pt.a);
    lab.style.top=(ay-13)+"px";
    if(right)lab.style.right="6px";else lab.style.left="6px";
    ov.appendChild(lab);
  }
}

/* ---------- 2. rotation slider ---------- */
function rotBlock(wrap,p,R){
  var stops=R.stops,cur=0;
  stops.forEach(function(s,i){if(s.id===p.id)cur=i});
  var box=el("div","cl-rot");
  var btn=el("button","cl-rbtn","دوران الوضعية · Rotation slider");
  var body=el("div","cl-rbody");
  box.appendChild(btn);
  var hd=el("div","cl-rh","");
  var stage=el("div","cl-stage");setAR(stage,1);
  var imA=document.createElement("img"),imB=document.createElement("img");
  imA.alt="";imB.alt="";stage.appendChild(imA);stage.appendChild(imB);
  var dot=el("div","cl-sdot");dot.style.display="none";stage.appendChild(dot);
  var rng=document.createElement("input");rng.type="range";rng.min="0";rng.max="100";rng.step="1";rng.className="cl-range";
  rng.setAttribute("aria-label","Rotation");
  var capEl=el("div","cl-cap");
  var note=el("div","cl-note","الصورتين من الكتاب مش نفس اليد: السلايدر تقاطع بين صورتين، مش دوران حقيقي.<br>The two photos are separate book images, so this is a cross-fade, not a true rotation of one hand.");
  body.appendChild(hd);body.appendChild(stage);body.appendChild(rng);body.appendChild(capEl);body.appendChild(note);
  box.appendChild(body);wrap.appendChild(box);setAR(stage,1);
  btn.onclick=function(){var on=body.className.indexOf("on")<0;body.className="cl-rbody"+(on?" on":"");btn.className="cl-rbtn"+(on?" on":"");if(on){rng.value=String(cur*100/(stops.length-1));setTimeout(function(){paint(parseFloat(rng.value))},0)}};
  var nat={};
  ph(function(){
    stops.forEach(function(s,i){var im=new Image();im.onload=function(){nat[s.id]={w:im.naturalWidth,h:im.naturalHeight};if(i===0||s.id===p.id)paint(parseFloat(rng.value));};im.src=CLPH[s.id]||""});
    rng.value=String(cur*100/(stops.length-1));
    paint(parseFloat(rng.value));
  });
  function paint(u){
    var seg=u/100*(stops.length-1),i=Math.min(Math.floor(seg),stops.length-2),f=seg-i;
    var A=stops[i],B=stops[i+1];
    if(CLPH){imA.src=CLPH[A.id]||"";imB.src=CLPH[B.id]||"";}
    imB.style.opacity=String(f);
    var near=Math.round(seg),S=stops[near];
    var deg=Math.round((A.deg+(B.deg-A.deg)*f));
    hd.textContent="دوران الوضعية · Rotation  "+deg+"°";
    capEl.innerHTML="<b>"+S.n+"</b> — "+S.ar+"<br><span class=\"muted s\">Centering: "+S.c+"</span>";
    var n=nat[S.id];
    if(n&&stage.clientWidth){
      var s2=Math.min(stage.clientWidth/n.w,stage.clientHeight/n.h);
      var w=n.w*s2,h=n.h*s2,ox=(stage.clientWidth-w)/2,oy=(stage.clientHeight-h)/2;
      var lm=PT[S.id];
      if(lm){dot.style.display="";dot.style.left=(ox+lm.x/100*w)+"px";dot.style.top=(oy+lm.y/100*h)+"px"}
    } else dot.style.display="none";
  }
  rng.oninput=function(){paint(parseFloat(rng.value))};
  rng.onchange=function(){var seg=Math.round(parseFloat(rng.value)/100*(stops.length-1));rng.value=String(seg*100/(stops.length-1));paint(parseFloat(rng.value))};
  var wh=el("div","cl-note",R.why);body.appendChild(wh);
  window.addEventListener("resize",function(){setAR(stage,1);paint(parseFloat(rng.value))});
}

window.CLP={attach:attach,PT:PT,ROT:ROT};
})();
