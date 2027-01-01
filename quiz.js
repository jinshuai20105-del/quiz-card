(() => {
  const R = document.getElementById("qz");
  if (!R) return;
  const bad = q => !Array.isArray(q) || !Array.isArray(q[1]) || q[1].length < 2 || q[1].length > 4 || !(q[2] in q[1]);
  if (!Array.isArray(window.Q) || !window.Q.length || window.Q.length > 100 || window.Q.some(bad)) return R.textContent = "题目格式不对，请回「问卷坏了」";

  const L = "ABCD";
  const clean = s => String(s).replace(/｜/g, "，").replace(/没动过/g, "未动").replace(/\s+/g, " ").trim();
  const esc = s => String(s || "").replace(/[&<>"]/g, c => "&#" + c.charCodeAt() + ";");
  // 题目末尾的「（选项说明 A：…；B：…）」拆开，放到各个选项下面
  const Q = window.Q.map(q => {
    const m = clean(q[0]).match(/^(.*?)（选项说明 (.*)）$/), notes = {};
    if (m) m[2].split(/；(?=[A-D]：)/).forEach(x => notes[L.indexOf(x[0])] = x.slice(2));
    return { title: m ? m[1] : clean(q[0]), notes, options: q[1].map(clean), best: q[2] };
  });
  const n = Q.length, one = n < 2;
  // 这些字眼关系到授权，不能替用户预先选好
  const care = /开工|放行|合并|发布|上线|部署|装上|推送|推上|提交|执行|删|清|去掉|扔掉|撤掉|改库|数据|发邮件|寄|回复|转给|付款|记忆|密钥|审|fable|流程|简易任务|只读/i;
  const must = Q.map(q => one || q.options.some(o => care.test(o)));
  const pick = Q.map((q, k) => must[k] ? -1 : q.best), touched = [], said = [];
  let i = 0, start;

  const quote = s => clean(s).replace(/[「」]/g, "").replace(/(\d)(?=[A-Da-d])/g, "$1 ");
  const answer = () => "问卷答案：" + Q.map((q, k) => k + 1
    + (pick[k] < 0 ? "没选" : touched[k] ? L[pick[k]] : L[pick[k]].toLowerCase())
    + (pick[k] >= 0 && must[k] ? "「" + quote(q.options[pick[k]]) + "」" : "")
    + (said[k] ? "｜补充：" + quote(said[k]) : "")).join(" ");

  const button = (k, text, cls) => `<button type="button" data-k="${k}" class="${cls}">${text}</button>`;
  const warn = m => m ? `<p class="w" role="alert">${m}</p>` : "";
  const option = (q, o, k) => `<button type="button" data-k="${k}" class="o" aria-pressed="${pick[i] == k}"><span class="l">${L[k]}</span><span class="t">${esc(o)}${q.best == k ? '<i>推荐</i>' : ""}${q.notes[k] ? `<small>${esc(q.notes[k])}</small>` : ""}</span></button>`;
  const review = () => Q.map((q, k) => `<button type="button" data-go="${k}" class="r"><small>${one ? "" : k + 1 + ". "}${esc(q.title)}</small><span>${pick[k] < 0 ? "没选" : esc(q.options[pick[k]])}${touched[k] || pick[k] < 0 ? "" : "<i>按推荐</i>"}</span>${said[k] ? `<span>补充：${esc(said[k])}</span>` : ""}</button>`).join("");

  const draw = m => {
    const q = Q[i];
    R.innerHTML = q
      ? (one ? "" : `<p class="c">第 ${i + 1} 题，共 ${n} 题</p><div class="bar"><div style="width:${(i + 1) / n * 100}%"></div></div>`)
        + `<h3>${esc(q.title)}</h3>` + q.options.map((o, k) => option(q, o, k)).join("")
        + `<textarea rows="2" aria-label="补充意见" placeholder="也可以不选，直接在这里写意见">${esc(said[i])}</textarea>` + warn(m)
        + `<nav>${i ? button("p", "上一题", "s") : ""}${button("n", one ? "提交" : "下一题", "m")}</nav>`
      : `<h3>都答完了，核对一下</h3><p class="c">点哪一题就改哪一题</p>${review()}<nav>${button("p", "上一题", "s")}${button("s", "提交", "m")}</nav>`;
  };
  const go = d => {
    if (d > 0 && i < n && pick[i] < 0 && !said[i]) return draw("选一项，或者写上意见");
    if (d > 0 && one) return send();
    i = Math.max(0, Math.min(n, i + d));
    draw();
  };
  const send = () => {
    let sent = true;
    try { (window.sendPrompt || window.claude.sendPrompt)(answer()); } catch (e) { sent = false; }
    i = n;
    R.innerHTML = (sent
      ? `<div class="done"><h3>还差一步：按发送键</h3><p>答案已经填进聊天输入框，按一次发送键才算发出。</p></div>${review()}<p class="c">要改就点上面的题，改之前先清空输入框。</p>`
      : `<h3>没能填进输入框</h3><p>请复制下面的字，发到聊天里。</p><textarea readonly rows="4">${esc(answer())}</textarea>`);
  };

  R.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    const k = b.dataset.k;
    if (b.dataset.go) { i = +b.dataset.go; return draw(); }
    if (k == "p") return go(-1);
    if (k == "n") return go(1);
    if (k == "s") return send();
    pick[i] = +k; touched[i] = 1;
    draw();
  };
  R.oninput = e => said[i] = e.target.value.trim();
  // 左右滑翻题；在输入框里滑不算
  R.ontouchstart = e => start = one || i >= n || e.target.closest("textarea") ? 0 : e.touches[0];
  R.ontouchend = e => {
    if (!start) return;
    const t = e.changedTouches[0], d = t.clientX - start.clientX;
    if (Math.abs(d) > 60 && Math.abs(d) > 2 * Math.abs(t.clientY - start.clientY)) go(d < 0 ? 1 : -1);
    start = 0;
  };

  R.insertAdjacentHTML("beforebegin", `<style>
#qz{max-width:560px;margin:auto;padding:4px 2px 8px;font-size:16px;line-height:1.5;color:var(--text-primary)}
#qz *{box-sizing:border-box;font-family:inherit}
#qz h3{margin:0 0 14px;font-size:17px;font-weight:600;line-height:1.5}
#qz p{margin:0 0 10px;font-size:15px}
#qz .c{font-size:13px;color:var(--text-secondary)}
#qz .bar{height:4px;margin:0 0 14px;border-radius:2px;background:var(--border);overflow:hidden}
#qz .bar div{height:100%;background:var(--text-accent)}
#qz button{font-size:16px;line-height:1.45;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#qz button:focus-visible,#qz textarea:focus-visible{outline:2px solid var(--text-accent);outline-offset:2px}
#qz .o{display:flex;gap:12px;width:100%;min-height:52px;margin:0 0 10px;padding:12px;text-align:left;background:var(--surface-1);border:1.5px solid var(--border);border-radius:12px}
#qz .l{flex:none;width:26px;height:26px;border:1.5px solid var(--text-muted);border-radius:50%;font-size:14px;line-height:23px;text-align:center;color:var(--text-secondary)}
#qz .t{flex:1;min-width:0;overflow-wrap:anywhere}
#qz small{display:block;margin-top:2px;font-size:14px;color:var(--text-secondary)}
#qz i{margin-left:8px;font-size:13px;font-style:normal;color:var(--text-success);white-space:nowrap}
#qz .o[aria-pressed=true]{border-color:var(--text-accent);box-shadow:inset 0 0 0 1px var(--text-accent)}
#qz .o[aria-pressed=true] .l{background:var(--text-accent);border-color:var(--text-accent);color:var(--surface-1);font-weight:600}
#qz textarea{display:block;width:100%;margin:0 0 12px;padding:12px;font-size:16px;line-height:1.5;color:inherit;background:transparent;border:1.5px solid var(--border);border-radius:12px;resize:vertical}
#qz textarea::placeholder{color:var(--text-muted);opacity:1}
#qz .w{color:var(--text-danger);font-weight:600}
#qz nav{display:flex;gap:10px;margin-top:4px}
#qz nav button{min-height:50px;border-radius:12px;font-weight:600}
#qz .m{flex:2;border:0;background:var(--text-accent);color:var(--surface-1)}
#qz .s{flex:1;background:transparent;border:1.5px solid var(--border)}
#qz .r{display:block;width:100%;padding:10px 0;text-align:left;background:none;border:0;border-bottom:1px solid var(--border)}
#qz .r span{display:block;overflow-wrap:anywhere}
#qz .r+.c{margin-top:10px}
#qz .r+nav{margin-top:14px}
#qz .done{margin:0 0 8px;padding:12px 14px;border:1.5px solid var(--text-success);border-radius:12px}
#qz .done h3{margin:0 0 2px;color:var(--text-success)}
#qz .done p{margin:0}
</style>`);
  draw();
})()
