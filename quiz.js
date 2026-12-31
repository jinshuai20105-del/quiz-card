/* 多题问卷：点选、左右滑动、一次提交。用法见 README.md。改动后发新版本号，不要改旧版本。 */
(function(){
var Q=window.QZ,root=document.getElementById("qz");if(!Q||!root)return;
var L="ABCD",n=Q.length,i=0,ans=Q.map(function(q){return q[2]||0}),notes=Q.map(function(){return ""});
var css='#qz{font-size:15px;line-height:1.5;color:var(--text-primary);max-width:560px;margin:0 auto;touch-action:pan-y;overflow:hidden}#qz *{box-sizing:border-box}#qz button,#qz input,#qz textarea{font:inherit;color:inherit;background:transparent}#qz .bar{height:4px;background:var(--border);border-radius:2px;margin-bottom:12px;overflow:hidden}#qz .bar i{display:block;height:100%;background:var(--text-accent);transition:width .2s}#qz .card{background:var(--surface-1);border:1px solid var(--border);border-radius:12px;padding:16px;min-height:300px}#qz .num,#qz .muted{color:var(--text-secondary);font-size:13px}#qz .q{font-weight:600;margin:4px 0 12px}#qz .opt{display:block;width:100%;text-align:left;border:1px solid var(--border);border-radius:10px;padding:11px 12px;margin:8px 0;cursor:pointer}#qz .opt.on{border-color:var(--text-accent);box-shadow:inset 0 0 0 1px var(--text-accent)}#qz .rec{color:var(--text-success);font-size:12px;margin-left:6px}#qz .note,#qz .out{width:100%;margin-top:8px;padding:9px 10px;border:1px solid var(--border);border-radius:8px;font-size:16px}#qz .out{min-height:90px}#qz .nav{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px}#qz .btn{border:1px solid var(--border);border-radius:10px;padding:10px 16px;cursor:pointer}#qz .btn.main{border-color:var(--text-accent);color:var(--text-accent);font-weight:600}';
root.innerHTML='<style>'+css+'</style><div class="bar"><i></i></div><div class="card"></div><div class="nav"><button class="btn">上一题</button><span class="muted"></span><button class="btn main">下一题</button></div>';
var bar=root.querySelector(".bar i"),card=root.querySelector(".card"),nav=root.lastChild,prev=nav.children[0],pos=nav.children[1],next=nav.children[2];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return "&#"+c.charCodeAt(0)+";"})}
function result(){return "问卷答案："+Q.map(function(q,k){return (k+1)+L[ans[k]]+(notes[k]?"（"+notes[k]+"）":"")}).join(" ")}
function go(d){var t=i+d;if(t<0||t>n)return;i=t;draw();if(card.animate)card.animate([{transform:"translateX("+d*40+"px)",opacity:.3},{transform:"none",opacity:1}],160)}
function draw(){
bar.style.width=i/n*100+"%";prev.style.visibility=i?"visible":"hidden";next.style.visibility=i<n?"visible":"hidden";
if(i<n){var q=Q[i];next.textContent=i===n-1?"去提交":"下一题";pos.textContent=(i+1)+" / "+n;
card.innerHTML='<div class="num">第 '+(i+1)+' 题，共 '+n+' 题</div><div class="q">'+esc(q[0])+'</div>'+q[1].map(function(o,k){return '<button class="opt'+(ans[i]===k?" on":"")+'" aria-pressed="'+(ans[i]===k)+'">'+L[k]+'　'+esc(o)+(q[2]===k?'<span class="rec">推荐</span>':"")+'</button>'}).join("")+'<input class="note" placeholder="补充说明（可不填）" value="'+esc(notes[i])+'">';
card.querySelectorAll(".opt").forEach(function(b,k){b.onclick=function(){ans[i]=k;draw()}});
card.querySelector(".note").oninput=function(e){notes[i]=e.target.value.trim()};
}else{var r=result(),f=window.sendPrompt||(window.claude&&window.claude.sendPrompt),can=typeof f==="function";pos.textContent="";
card.innerHTML='<div class="q">全部答完，确认后提交</div><div class="muted">没动过的题按推荐项算。'+(can?"点「提交」发到聊天；没反应就点「复制」，粘贴到聊天框发送。":"点「复制答案」，回到聊天粘贴发送。")+'</div><textarea class="out" readonly>'+esc(r)+'</textarea><div class="nav"><button class="btn'+(can?"":" main")+'">'+(can?"复制":"复制答案")+'</button><span class="muted"></span>'+(can?'<button class="btn main">提交</button>':"")+'</div>';
var out=card.querySelector(".out"),bs=card.querySelectorAll(".btn"),msg=card.querySelector(".nav .muted");
bs[0].onclick=function(){out.focus();out.select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}
function done(y){msg.textContent=y?"已复制":"请长按上面文字复制"}
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(r).then(function(){done(true)},function(){done(ok)});else done(ok)};
if(can)bs[1].onclick=function(){try{f(r);msg.textContent="已提交"}catch(e){msg.textContent="发不出去，请点复制"}};
}}
prev.onclick=function(){go(-1)};next.onclick=function(){go(1)};
var x=null,y;root.addEventListener("touchstart",function(e){x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
root.addEventListener("touchend",function(e){if(x===null)return;var dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(dx<0?1:-1)},{passive:true});
draw();
})();
