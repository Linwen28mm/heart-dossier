const app=document.getElementById('app'),KEY='heart-dossier-v2';let db={},storageOK=true,active=null,share=null,hasLegacy=false;
try{const old=JSON.parse(localStorage.getItem('heart-dossier-v1')||'{}');hasLegacy=!!old&&Object.keys(old).length>0}catch{}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(s){const el=document.getElementById('toast');el.textContent=s;el.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.display='none',4500)}
try{db=JSON.parse(localStorage.getItem(KEY)||'{}');if(!db||typeof db!=='object'||Array.isArray(db))db={};TESTS.forEach(t=>{const s=db[t.id];if(!s)return;const valid=a=>Array.isArray(a)&&a.length<=t.count&&a.every(v=>Number.isInteger(v)&&v>=0&&v<4);if(!valid(s.a)||!valid(s.b)||!['setup','a','handoff','b','result'].includes(s.phase)||!Number.isInteger(s.pos)||s.pos<0||s.pos>=t.count||(s.phase==='result'&&(s.a.length!==t.count||(t.id==='couple'&&s.b.length!==t.count)))||(['handoff','b'].includes(s.phase)&&s.a.length!==t.count))delete db[t.id]})}catch{db={};storageOK=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch{storageOK=false;toast('浏览器未允许本地保存；本次可继续，关闭或刷新后可能丢失进度。')}}
function theme(t){document.documentElement.style.setProperty('--accent',t?.color||'#823c50');document.documentElement.style.setProperty('--tint',t?.tint||'#f4e6e8')}
function home(){active=null;share=null;document.body.dataset.view='home';document.body.classList.remove('screenshot-mode');theme();app.innerHTML=homeView();app.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>start(b.dataset.start));app.querySelectorAll('[data-retake]').forEach(b=>b.onclick=()=>requestRestart(b.dataset.retake));}
function start(id){active=TESTS.find(t=>t.id===id);theme(active);if(!db[id])db[id]={a:[],b:[],pos:0,phase:id==='couple'?'setup':'a',names:['','']};render();save();window.scrollTo(0,0)}
function panel(html){app.innerHTML=`<div class="panel"><button class="quiet" id="home">返回测试首页</button>${html}</div>`;document.getElementById('home').onclick=home;}
function render(){document.body.dataset.view='quiz';const t=active,s=db[t.id];if(s.phase==='result')return result();if(s.phase==='setup'){panel(`<h1>把两份期待，放在一起看看。</h1><p>A 先回答 18 题，再把设备交给 B。B 作答期间不会展示 A 的答案，也不能返回 A 的答题页。</p><p class="note">请各自独立选择。昵称可留空；仅保存在本机，不出现在分享卡中。</p><label>A 的昵称（选填）<input id="nameA" maxlength="20" autocomplete="off"></label><label>B 的昵称（选填）<input id="nameB" maxlength="20" autocomplete="off"></label><button id="begin">由 A 开始作答</button>`);document.getElementById('begin').onclick=()=>{s.names=[document.getElementById('nameA').value.trim(),document.getElementById('nameB').value.trim()];s.phase='a';s.pos=0;save();render()};return}
if(s.phase==='handoff'){panel(`<div class="symbol">∞</div><h1>A 已完成，请把设备交给 B。</h1><p>接下来是 B 的独立作答时间。请按照自己的想法选择，不必猜 A 会怎么答。</p><p class="note">A 的答案已收起。此后无法返回 A 的题目；如需重填 A，请重新开始整项测试。</p><button id="handoff">我是 B，开始作答</button><div class="actions"><button class="quiet" id="restart">重新开始双方测试</button></div>`);document.getElementById('handoff').onclick=()=>{s.phase='b';s.pos=0;save();render()};document.getElementById('restart').onclick=restart;return}
const arr=s.phase==='b'?s.b:s.a,q=t.questions[s.pos],chosen=arr[s.pos],who=t.id==='couple'?`${s.phase.toUpperCase()} 独立作答 · `:'';
panel(`<p class="eyebrow">${t.name}</p><div class="progress-label"><span>${who}第 ${s.pos+1} / ${t.count} 题</span><span>已答 ${arr.length} 题</span></div><div class="track" role="progressbar" aria-label="答题进度" aria-valuemin="0" aria-valuemax="${t.count}" aria-valuenow="${arr.length}"><i style="width:${arr.length/t.count*100}%"></i></div><h2 tabindex="-1" id="question">${q.text}</h2><p class="note">选最接近你日常倾向的一项，不必选“应该”的答案。</p><div class="options" role="group" aria-labelledby="question">${q.options.map((o,i)=>`<button class="option ${chosen===i?'selected':''}" data-option="${i}" aria-pressed="${chosen===i}"><span class="letter">${'ABCD'[i]}</span><span>${o.label}</span></button>`).join('')}</div><div class="actions"><button class="quiet" id="prev" ${s.pos===0?'disabled':''}>上一题</button><button id="next" ${chosen===undefined?'disabled':''}>${s.pos===t.count-1?(t.id==='couple'&&s.phase==='a'?'完成并交接':'查看我的结果'):'下一题'}</button></div><p class="note">${storageOK?'选择后自动保存在本机，可返回修改。':'本地存储不可用，请勿刷新。'}</p>`);
app.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{arr[s.pos]=Number(b.dataset.option);save();app.querySelectorAll('[data-option]').forEach(option=>{const selected=option===b;option.classList.toggle('selected',selected);option.setAttribute('aria-pressed',String(selected))});document.getElementById('next').disabled=false;const progress=app.querySelector('[role=progressbar]');progress.setAttribute('aria-valuenow',arr.length);progress.querySelector('i').style.width=arr.length/t.count*100+'%';app.querySelector('.progress-label>span:last-child').textContent=`已答 ${arr.length} 题`});document.getElementById('prev').onclick=()=>{s.pos--;save();render();document.getElementById('question').focus()};document.getElementById('next').onclick=()=>{if(arr[s.pos]===undefined)return;if(s.pos<t.count-1)s.pos++;else{s.phase=t.id==='couple'&&s.phase==='a'?'handoff':'result';s.pos=0}save();render();window.scrollTo(0,0);document.getElementById('question')?.focus()};}
function detail(title,body){return `<section class="detail"><h3>${title}</h3>${body}</section>`}function p(s){return `<p>${esc(s)}</p>`}function list(s){return `<ul>${s.split('、').map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}
function result(){document.body.dataset.view='result';const t=active,s=db[t.id];let title,signature,tags,body='',extra='';if(t.id==='couple'){const r=compareCouple(t,s.a,s.b);title=`${r.total} · 适配趣味指数`;signature='相似让靠近更轻松，差异需要具体地商量。';tags=r.dimensions.slice().sort((a,b)=>b.value-a.value).slice(0,3).map(x=>x.label);body+=detail('这份指数意味着什么',p('它是本站按答案差异计算的娱乐性指标，不是关系成功概率。表达方式不同可有多种回应；节奏差异需要协商；未来与承诺的大幅差异需重点讨论。分数不替你们决定关系。'));
body+=detail('六个维度 · 双方偏好比较',`<p class="note">以下为站内偏好贴近度。具体答案比数字更值得关注。</p><div class="bars">${r.dimensions.map(d=>`<div><div class="bar-label"><span>${d.label}</span><span>${d.value>=.85?'偏好接近':d.value>=.55?'有可协商差异':'值得重点对话'}</span></div><div class="track"><i style="width:${Math.round(d.value*100)}%"></i></div></div>`).join('')}</div>`);
const common=r.rows.filter(x=>x.kind==='共同偏好');body+=detail('三项共同点 / 共同探索入口',common.length>=3?common.slice(0,3).map(x=>p(`${t.dims[x.dim]}：双方都选择“${x.a}”。`)).join(''):[0,1,2].map((n)=>common[n]?p(`${t.dims[common[n].dim]}：双方都选择“${common[n].a}”。`):p(`第 ${n+1} 个共同探索入口：${r.dimensions[n].label}。目前没有足够相同答案可认定共同点，可以从这方面试一次双方同意的小安排。`)).join(''));
body+=detail('需要协商的差异',r.rows.filter(x=>x.kind!=='共同偏好').map(x=>`<p><strong>${x.kind} · ${t.questions[x.i].text}</strong><br>A：${esc(x.a)}<br>B：${esc(x.b)}</p>`).join('')||p('本次选项相同较多。仍可聊聊在忙碌或压力情境下，偏好是否会改变。'));
const diff=r.rows.filter(x=>x.kind!=='共同偏好').sort((a,b)=>(a.kind==='重要期待差异'?-1:0)-(b.kind==='重要期待差异'?-1:0)||a.similarity-b.similarity).slice(0,3);const qs=diff.map(x=>`关于“${t.dims[x.dim]}”，各自最想保护的需要是什么？你们愿意先试行怎样的具体安排？`);while(qs.length<3)qs.push(['忙碌时怎样告知彼此，才不会让一方一直等待？','哪些安排可以灵活调整，哪些期待需要明确确认？','下周可以共同尝试哪件小事，何时回顾双方感受？'][qs.length]);body+=detail('留给双方的三个讨论问题',`<ol>${qs.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`);extra=p('A、B 仅是作答顺序，无任何角色或性别含义。');
}else{const r=scoreIndividual(t,s.a),d=RESULTS[t.id][r.index];title=d[0];signature=d[1];tags=t.id==='script'?d[2].split('、'):[t.dims[r.index]];if(t.id==='personality')tags=d[3].split('、');const noProminent=t.id==='blindspot'&&Math.max(...r.dims)<.34;if(noProminent){title='本次未见突出的短板倾向';signature='这组答案中，六类习惯的出现倾向都较低。';tags=['情境观察','清楚表达','保留边界']}if(r.secondary!==null&&!noProminent)extra=p(`倾向接近：你也兼具“${RESULTS[t.id][r.secondary][0]}”的特点。并列时按固定类型顺序展示，不代表前者更重要。`);
if(t.id==='personality'){body+=detail('恋爱表现',p(d[2]))+detail('你的三个优势',list(d[3]))+detail('两个容易踩的坑',list(d[4]))+detail('试着这样相处',p(d[5]));}
if(t.id==='attraction'){body+=detail('你释放的吸引信号',p(d[2]))+detail('可能心动的场景',p(d[3]))+detail('相处可能遇到的摩擦',p(d[4]))+detail('如何识别是否合适',p(d[5])+p('可能被你吸引的人，与真正适合你的人并不相同。这些信号只能提示一种可能，无法预测现实中谁一定会喜欢你。'));}
if(noProminent){body+=detail('怎样理解这次结果',p('按你的本次选择，题库中的六类习惯都不突出，因此不为你指定某一种短板。这不表示所有情境都不会遇到困难，也不需要为了得到一个类型而改变答案。'))+detail('可以保留的三个沟通习惯',list('不舒服时说清具体发生了什么、答应请求前确认自己的时间和精力、需要暂停讨论时约好再聊的时间'));}else if(t.id==='blindspot'){body+=detail('容易出现的生活场景',p(d[2]))+detail('这个习惯想保护的需要',p(d[3]))+detail('可能造成的误解',p(d[4]))+detail('三条可以尝试的改变',list(d[5]))+detail('把关系放回两个人之间',p('这些只是情境习惯，不是固定人格标签。关系也受到对方的回应、共同环境与实际资源影响，不需要由你独自承担所有调整。'));}
if(t.id==='script')body+=detail('你的理想恋爱片段',p(d[3]))+detail('让故事走进日常',p(d[4]));
body+=detail('这次答案里的六个侧面',`<div class="bars">${t.dims.map((label,i)=>`<div><div class="bar-label"><span>${label}</span><span>${r.dims[i]>=.67?'较常选择':r.dims[i]>=.34?'视情境而定':'较少选择'}</span></div><div class="track"><i style="width:${Math.round(r.dims[i]*100)}%"></i></div></div>`).join('')}</div><p class="note">按各维度可得分范围归一化，表示本题库中的选择倾向，不是人群排名。</p>`);
const high=Math.max(...r.dims),low=Math.min(...r.dims),strongest=r.dims.indexOf(high),lowest=r.dims.indexOf(low);body+=detail('属于这组答案的补充',p(high-low<=.08?'六个维度的得分接近，这次答案没有显示出明显的高低侧面。可以结合具体情境理解，不必把自己固定成某一种类型。':`在这份题库里，你选择的答案与“${t.dims[strongest]}”更接近，与“${t.dims[lowest]}”的对应程度相对较低。这是不同情境中的选择差异，不是能力或价值的高低。`)+p(t.id==='personality'?'人格名称来自完整六维轮廓与六个原型的比较，不是只取最高一项。':'这些只是本次作答的线索，不能代替现实中的观察。'));if(!noProminent&&high-low>.08)signature+=` 这次答案的一个关键词：${t.dims[strongest]}。`;}
share={test:t.name,title,signature,tags};panel(`<div class="share-card" id="share-card"><div class="eyebrow">心动档案 · THE LOVE JOURNAL</div><p>${t.name}</p><div class="symbol">${t.symbol}</div><h1>${esc(title)}</h1><div class="tags">${tags.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div><p>${esc(signature)}</p><p class="note">${DISCLAIMER}</p></div>${extra}${body}<div class="actions"><button id="download">保存结果卡</button><button class="quiet" id="capture">简洁截图视图</button><button class="quiet" id="restart">重新测试</button><button class="quiet" id="others">体验其他测试</button></div><p class="note">分享卡不包含原始答案、昵称或个人信息。图片保存受限时，可切换简洁视图截图。</p><details class="detail"><summary>查看评分规则</summary><p>单人题目四个选项分别对应本题维度的 0–3 分。各维度总分除以可得最高分；人格以六维原型平均绝对距离排序，其余以对应维度得分排序。并列按题库中的类型顺序处理，前两名差不超过 0.08 时显示双倾向。</p><p>情侣题：相同选项贴近度为 1。表达方式不同按 0.65 计；其他题为 1−选项档位差/3。未来规划题权重 1.5，其余 1；加权平均乘 100 并取整。未来规划档位差至少 2 时标记重要期待差异；其他不同答案为可协商差异。维度偏好贴近度采用同样加权方式。数值只用于趣味对照，不是关系成功概率。</p></details>`);document.getElementById('download').onclick=download;document.getElementById('capture').onclick=()=>{document.body.classList.toggle('screenshot-mode');document.getElementById('capture').textContent=document.body.classList.contains('screenshot-mode')?'恢复完整结果':'简洁截图视图';window.scrollTo(0,0)};document.getElementById('restart').onclick=restart;document.getElementById('others').onclick=home;}
function requestRestart(id) {
    const test = TESTS.find(item => item.id === id);
    if (!test) return;
    const existingDialog = document.getElementById('restart-dialog');
    if (existingDialog) return;
    const trigger = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.id = 'restart-dialog';
    dialog.className = 'action-dialog';
    dialog.setAttribute('aria-labelledby', 'restart-heading');
    dialog.setAttribute('aria-describedby', 'restart-note');
    const scope = id === 'couple' ? '这次情侣测试的 A、B 答案' : '这项测试的答案和结果';
    dialog.innerHTML = `<h2 id="restart-heading">重新测试</h2><p><strong>${esc(test.name)}</strong></p><p id="restart-note">重新开始会覆盖${scope}。其他测试记录会保留。</p><div class="actions"><button class="quiet" id="cancel-restart" type="button">取消</button><button id="confirm-restart" type="button">开始重测</button></div>`;
    const closeDialog = () => {
        dialog.remove();
        trigger?.focus();
    };
    dialog.addEventListener('cancel', event => {
        event.preventDefault();
        closeDialog();
    });
    dialog.querySelector('#cancel-restart').onclick = closeDialog;
    dialog.querySelector('#confirm-restart').onclick = () => {
        dialog.remove();
        delete db[id];
        document.body.classList.remove('screenshot-mode');
        start(id);
        document.querySelector('#question, .panel h1')?.focus();
    };
    document.body.append(dialog);
    if (typeof dialog.showModal === 'function') {
        try { dialog.showModal(); }
        catch { dialog.setAttribute('open', ''); }
    } else {
        dialog.setAttribute('open', '');
    }
    dialog.querySelector('#cancel-restart').focus();
}

function restart() {
    if (active) requestRestart(active.id);
}
async function download(){try{if(document.fonts)await document.fonts.ready;const c=document.createElement('canvas');c.width=1080;c.height=1350;const ctx=c.getContext('2d');if(!ctx)throw Error();const gradient=ctx.createLinearGradient(0,0,1080,1350);gradient.addColorStop(0,active.tint);gradient.addColorStop(1,'#fffaf1');ctx.fillStyle=gradient;ctx.fillRect(0,0,1080,1350);ctx.strokeStyle=active.color;ctx.lineWidth=2;ctx.strokeRect(50,50,980,1250);ctx.fillStyle=active.color;ctx.textAlign='center';let y=155;function line(text,size,maxWidth=850){ctx.font=`${size}px "Microsoft YaHei",sans-serif`;let row='';for(const ch of text){if(ctx.measureText(row+ch).width>maxWidth){ctx.fillText(row,540,y);y+=size*1.6;row=ch}else row+=ch}if(row){ctx.fillText(row,540,y);y+=size*1.6}}line('心动档案',40);y+=50;line(share.test,30);y+=70;line('♡',100);y+=25;line(share.title,64);y+=35;line(share.tags.join(' · '),30);y+=70;ctx.fillStyle='#59434a';line(share.signature,35,800);y=Math.max(y+80,1160);line('趣味测试，仅供自我探索',24);line('不代表专业心理评估',24);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error();const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`心动档案-${share.title}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('已生成 PNG。若浏览器未保存，请使用简洁截图视图。')}catch{document.body.classList.add('screenshot-mode');toast('图片保存失败，已切换为可截图的简洁卡片。')}}
document.getElementById('brand').onclick=e=>{e.preventDefault();home();window.scrollTo(0,0)};document.getElementById('clear').onclick=()=>{if(confirm('清除本浏览器中五项测试的所有答案和昵称？此操作无法撤销。')){db={};try{localStorage.removeItem('heart-dossier-v1');hasLegacy=false}catch{}save();home();toast('本机记录已清除')}};home();
