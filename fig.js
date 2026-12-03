/* body figure: holographic-anatomical style, own vector drawing */
window.CLFIG=(function(){
var R={
head:{once:["M100 4C113 4 121 13 121 26C121 34 119 40 117 44L116 47C114 54 108 62 100 62C92 62 86 54 84 47L83 44C81 40 79 34 79 26C79 13 87 4 100 4Z"],mir:[]},
neck:{once:["M92 57C93 62 94 67 94 71C86 73 78 76 72 80C84 85 93 88 100 88C107 88 116 85 128 80C122 76 114 73 106 71C106 67 107 62 108 57C104 61 96 61 92 57Z"],mir:[]},
chest:{once:["M72 80C84 85 93 88 100 88C107 88 116 85 128 80C138 86 142 99 142 113C142 127 138 141 133 153C123 158 112 160 100 160C88 160 77 158 67 153C62 141 58 127 58 113C58 99 62 86 72 80Z"],mir:[]},
abdomen:{once:["M67 153C77 158 88 160 100 160C112 160 123 158 133 153C134 168 131 185 127 200C119 205 110 207 100 207C90 207 81 205 73 200C69 185 66 168 67 153Z"],mir:[]},
pelvis:{once:["M73 200C81 205 90 207 100 207C110 207 119 205 127 200C132 212 136 226 137 240C134 250 126 258 116 264L100 274L84 264C74 258 66 250 63 240C64 226 68 212 73 200Z"],mir:[]},
shoulder:{once:[],mir:["M128 80C139 80 149 85 153 95C157 105 156 115 154 123C149 126 143 126 138 122C139 108 135 92 128 80Z"]},
arm:{once:[],mir:["M138 122C143 126 149 126 154 123C158 140 161 158 162 174C164 190 168 208 171 224C173 236 175 244 175 252C177 256 181 259 184 264C187 268 188 274 186 278C184 281 181 278 180 275C181 280 181 285 179 288C177 291 174 289 174 286C174 291 173 296 171 298C169 300 166 298 166 294C165 297 164 300 161 300C159 298 159 295 160 291C158 293 156 294 154 291C152 288 154 283 156 278C157 271 158 262 159 254C156 244 152 232 148 220C143 204 140 190 138 176C136 160 136 140 138 122Z"]},
leg:{once:[],mir:["M100 274L116 264C126 258 134 250 137 240C141 262 142 286 139 312C137 326 135 338 133 350C132 368 131 384 129 400C129 412 129 424 131 432C135 438 139 444 137 449C133 452 121 452 113 450C109 448 109 442 110 436C110 426 111 414 110 402C109 384 109 368 109 352C108 338 105 322 103 306C101 292 100 282 100 274Z"]}
};
/* decor: muscle definition lines (stroke only) */
var DECO_ONCE=["M100 90L100 205","M80 164C90 167 110 167 120 164","M81 179C91 182 109 182 119 179","M83 193C92 196 108 196 117 193","M86 156C92 159 96 160 100 160","M100 60L100 68"];
var DECO_MIR=["M100 100C108 94 120 96 130 102C132 114 129 126 121 130C112 132 104 128 100 120","M125 130C129 140 131 148 131 154","M128 82C122 86 112 89 100 90","M147 98C151 108 153 116 153 122","M144 132C150 150 155 168 157 182","M143 130C140 148 139 166 141 184","M157 188C162 204 167 222 170 240","M156 200C157 216 160 232 163 248","M119 209C123 224 127 238 129 252","M113 218C115 234 117 248 118 260","M70 156C75 170 80 186 86 200","M106 284C112 304 117 326 119 342C119 354 117 364 115 374","M127 276C133 300 135 322 133 346","M114 346C119 351 125 351 131 346","M120 352C120 362 121 372 123 384","M112 392C114 404 115 416 115 428","M84 36C79 36 78 46 82 48","M171 262L173 276M167 270L168 282","M81 36C82 40 83 43 86 45","M130 100L130 110"];
function pathEl(d,cls,reg,m){return '<path class="'+cls+'" d="'+d+'"'+(m?' transform="translate(200 0) scale(-1 1)"':'')+'/>'}
function build(){
 var s='<defs>'+
 '<linearGradient id="bg" x1="0" x2="1"><stop offset="0" stop-color="#27506b"/><stop offset=".28" stop-color="#4f8fb0"/><stop offset=".5" stop-color="#8fc7dd"/><stop offset=".72" stop-color="#4f8fb0"/><stop offset="1" stop-color="#27506b"/></linearGradient>'+
 '<linearGradient id="bgv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>'+
 '<linearGradient id="yg" x1="0" x2="1"><stop offset="0" stop-color="#d9a21b"/><stop offset=".5" stop-color="#ffe27a"/><stop offset="1" stop-color="#d9a21b"/></linearGradient>'+
 '<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
 '<filter id="soft"><feGaussianBlur stdDeviation="9"/></filter></defs>';
 s+='<ellipse cx="100" cy="452" rx="52" ry="6" fill="#000" opacity=".35" filter="url(#soft)"/>';
 s+='<g filter="url(#glow)" opacity=".55" style="pointer-events:none">';
 Object.keys(R).forEach(function(k){R[k].once.forEach(function(d){s+=pathEl(d,'halo')});R[k].mir.forEach(function(d){s+=pathEl(d,'halo');s+=pathEl(d,'halo',0,1)})});
 s+='</g>';
 ['leg','arm','pelvis','abdomen','chest','shoulder','neck','head'].forEach(function(k){
  s+='<g class="rg" data-r="'+k+'" role="button" aria-label="'+k+'">';
  R[k].once.forEach(function(d){s+=pathEl(d,'b')+pathEl(d,'sh')});
  R[k].mir.forEach(function(d){s+=pathEl(d,'b')+pathEl(d,'sh')+pathEl(d,'b',0,1)+pathEl(d,'sh',0,1)});
  s+='</g>'});
 s+='<g class="deco">';
 DECO_ONCE.forEach(function(d){s+=pathEl(d,'ln')});
 DECO_MIR.forEach(function(d){s+=pathEl(d,'ln')+pathEl(d,'ln',0,1)});
 s+='</g>';
 return s}
return {svg:build()};
})();
