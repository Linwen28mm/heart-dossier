const app = document.getElementById('app');
const KEY = 'heart-dossier-v3';
const OLD_KEY = 'heart-dossier-v2';
const PREF_KEY = 'heart-dossier-auto-next';
const SITE_URL = 'https://linwen28mm.github.io/heart-dossier/';
const answerLetters = 'ABCD';
let db = {};
let storageOK = true;
let active = null;
let share = null;
let hasLegacy = false;
let hasPreviousRecords = false;
let autoNext = false;
let advanceTimer;

const byId = id => document.getElementById(id);
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

function toast(message) {
    const element = byId('toast');
    element.textContent = message;
    element.style.display = 'block';
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { element.style.display = 'none'; }, 4500);
}

function readObject(key) {
    const value = localStorage.getItem(key);
    try {
        const data = JSON.parse(value || '{}');
        return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch {
        return {};
    }
}

function validRecord(test, record) {
    if (!record) return false;
    const validAnswers = answers => Array.isArray(answers) && answers.length <= test.count &&
        answers.every(value => Number.isInteger(value) && value >= 0 && value < 4);
    if (!validAnswers(record.a) || !validAnswers(record.b)) return false;
    if (!Number.isInteger(record.pos) || record.pos < 0 || record.pos >= test.count) return false;
    const couple = test.id === 'couple';
    if (record.phase === 'setup') return couple && !record.a.length && !record.b.length;
    if (record.phase === 'a') return record.pos <= record.a.length && !record.b.length;
    if (record.phase === 'handoff') return couple && record.a.length === test.count && !record.b.length;
    if (record.phase === 'b') return couple && record.a.length === test.count && record.pos <= record.b.length;
    return record.phase === 'result' && record.a.length === test.count && (!couple || record.b.length === test.count);
}

try {
    const stored = readObject(KEY);
    for (const test of TESTS) {
        if (validRecord(test, stored[test.id])) db[test.id] = stored[test.id];
    }
    hasLegacy = Object.keys(readObject('heart-dossier-v1')).length > 0;
    hasPreviousRecords = Object.keys(readObject(OLD_KEY)).length > 0;
    autoNext = localStorage.getItem(PREF_KEY) === 'true';
} catch {
    storageOK = false;
}

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(db));
        storageOK = true;
    } catch {
        storageOK = false;
        toast('本机存储暂不可用。本次仍可作答，刷新后可能无法继续。');
    }
}

function theme(test) {
    document.documentElement.style.setProperty('--accent', test?.color || '#823c50');
    document.documentElement.style.setProperty('--tint', test?.tint || '#f4e6e8');
}

function cancelAdvance() {
    clearTimeout(advanceTimer);
    advanceTimer = undefined;
}

function home() {
    cancelAdvance();
    active = null;
    share = null;
    document.body.dataset.view = 'home';
    document.body.classList.remove('screenshot-mode');
    theme();
    app.innerHTML = homeView();
    if (hasPreviousRecords) {
        app.querySelector('#tests').insertAdjacentHTML('afterbegin', '<p class="notice">题库和评分已更新。原作答记录按旧版题目保存，可单独查看。 <a class="text-link" href="legacy-v2.html">查看旧版记录</a></p>');
    }
    for (const button of app.querySelectorAll('[data-start]')) button.onclick = () => start(button.dataset.start);
    for (const button of app.querySelectorAll('[data-retake]')) button.onclick = () => requestRestart(button.dataset.retake);
}

function start(id) {
    cancelAdvance();
    const test = TESTS.find(item => item.id === id);
    if (!test) return;
    active = test;
    share = null;
    theme(test);
    db[id] ??= {a:[], b:[], pos:0, phase:id === 'couple' ? 'setup' : 'a', names:['','']};
    save();
    render();
    window.scrollTo(0, 0);
}

function panel(html) {
    app.innerHTML = `<div class="panel"><button class="quiet" id="home">返回测试首页</button>${html}</div>`;
    byId('home').onclick = () => { home(); window.scrollTo(0, 0); };
}

function openDialog(label, content, firstFocus) {
    const previous = document.querySelector('.action-dialog');
    if (previous) return null;
    const trigger = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.className = 'action-dialog';
    dialog.setAttribute('aria-label', label);
    dialog.innerHTML = content;
    function dismiss(restoreFocus = true) {
        if (dialog.open && typeof dialog.close === 'function') dialog.close();
        dialog.remove();
        if (restoreFocus) trigger?.focus();
    }
    dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
    dialog.querySelector('[data-dismiss]').onclick = () => dismiss();
    document.body.append(dialog);
    try { dialog.showModal(); }
    catch { dialog.setAttribute('open', ''); }
    dialog.querySelector(firstFocus)?.focus();
    return {dialog, dismiss};
}

function requestRestart(id) {
    const test = TESTS.find(item => item.id === id);
    if (!test) return;
    const scope = id === 'couple' ? '这次情侣测试的 A、B 答案' : '这项测试的答案和结果';
    const modal = openDialog('重新测试', `<h2>重新测试</h2><p><strong>${esc(test.name)}</strong></p><p>重新开始会覆盖${scope}。其他测试记录会保留。</p><div class="actions"><button class="quiet" id="cancel-restart" data-dismiss>取消</button><button id="confirm-restart">开始重测</button></div>`, '[data-dismiss]');
    if (!modal) return;
    modal.dialog.id = 'restart-dialog';
    byId('confirm-restart').onclick = () => {
        modal.dismiss(false);
        delete db[id];
        document.body.classList.remove('screenshot-mode');
        start(id);
        app.querySelector('#question, h1')?.focus();
    };
}

function render() {
    const test = active;
    const record = db[test.id];
    if (record.phase === 'result') return result();
    document.body.dataset.view = 'quiz';

    if (record.phase === 'setup') {
        panel('<h1 tabindex="-1">把两份期待，放在一起看看。</h1><p>A 先回答 18 题，再把设备交给 B。B 开始后只会看到自己的题目和选项。</p><p class="note">请各自独立选择。昵称可留空，仅保存在本机。</p><label>A 的昵称（选填）<input id="nameA" maxlength="20" autocomplete="off"></label><label>B 的昵称（选填）<input id="nameB" maxlength="20" autocomplete="off"></label><button id="begin">由 A 开始作答</button>');
        byId('begin').onclick = () => {
            record.names = [byId('nameA').value.trim(), byId('nameB').value.trim()];
            record.phase = 'a';
            save();
            render();
        };
        return;
    }
    if (record.phase === 'handoff') {
        panel(`${lineArt('couple')}<h1 tabindex="-1">A 已答完，准备交接</h1><p>交给 B 前，A 可以返回修改。B 点击开始后，A 的答案将收起，直到双方完成。</p><div class="actions"><button class="quiet" id="edit-a">返回修改 A 的答案</button><button id="handoff">我是 B，开始作答</button></div>`);
        byId('edit-a').onclick = () => {
            record.phase = 'a';
            record.pos = test.count - 1;
            save();
            render();
            byId('question').focus();
        };
        byId('handoff').onclick = () => {
            record.phase = 'b';
            record.pos = 0;
            save();
            render();
            byId('question').focus();
        };
        return;
    }

    const answers = record.phase === 'b' ? record.b : record.a;
    const question = test.questions[record.pos];
    const chosen = answers[record.pos];
    const last = record.pos === test.count - 1;
    const who = test.id === 'couple' ? `${record.phase.toUpperCase()} 独立作答 · ` : '';
    const nextLabel = last ? (test.id === 'couple' && record.phase === 'a' ? '确认交接' : '查看结果') : '下一题';
    const options = question.options.map((option, index) => `<button class="option ${chosen === index ? 'selected' : ''}" data-option="${index}" aria-pressed="${chosen === index}"><span class="letter">${answerLetters[index]}</span><span>${esc(option.label)}</span></button>`);
    panel(`<p class="eyebrow">${esc(test.name)}</p><div class="progress-label"><span>${who}第 ${record.pos + 1} / ${test.count} 题</span><span>已答 ${answers.length} 题</span></div><div class="track" role="progressbar" aria-label="答题进度" aria-valuemin="0" aria-valuemax="${test.count}" aria-valuenow="${answers.length}"><i style="width:${answers.length / test.count * 100}%"></i></div><h2 tabindex="-1" id="question">${esc(question.text)}</h2><p class="note">选最接近你日常倾向的一项。</p><div class="options" role="group" aria-labelledby="question">${options.join('')}</div><div class="quiz-preference"><label><input id="auto-next" type="checkbox" ${autoNext ? 'checked' : ''}> 选完自动进入下一题</label></div><div class="actions quiz-actions"><button class="quiet" id="prev" ${record.pos === 0 ? 'disabled' : ''}>上一题</button><button id="next" ${chosen === undefined ? 'disabled' : ''}>${nextLabel}</button></div><p class="note">${storageOK ? '答案保存在本机，可返回修改。' : '本地存储不可用，请勿刷新。'}</p>`);

    function stepForward() {
        cancelAdvance();
        if (active !== test || db[test.id] !== record || answers[record.pos] === undefined) return;
        if (last) {
            record.phase = test.id === 'couple' && record.phase === 'a' ? 'handoff' : 'result';
            record.pos = 0;
        } else {
            record.pos++;
        }
        save();
        render();
        window.scrollTo(0, 0);
        app.querySelector('#question, .panel h1')?.focus({preventScroll:true});
    }

    const optionButtons = [...app.querySelectorAll('[data-option]')];
    for (const button of optionButtons) {
        button.onclick = () => {
            cancelAdvance();
            answers[record.pos] = Number(button.dataset.option);
            save();
            for (const option of optionButtons) {
                const selected = option === button;
                option.classList.toggle('selected', selected);
                option.setAttribute('aria-pressed', String(selected));
            }
            byId('next').disabled = false;
            const progress = app.querySelector('[role=progressbar]');
            progress.setAttribute('aria-valuenow', answers.length);
            progress.querySelector('i').style.width = `${answers.length / test.count * 100}%`;
            app.querySelector('.progress-label > span:last-child').textContent = `已答 ${answers.length} 题`;
            if (autoNext && !last) advanceTimer = setTimeout(stepForward, 240);
        };
    }
    byId('auto-next').onchange = event => {
        cancelAdvance();
        autoNext = event.target.checked;
        try { localStorage.setItem(PREF_KEY, String(autoNext)); } catch {}
    };
    byId('prev').onclick = () => {
        cancelAdvance();
        record.pos--;
        save();
        render();
        byId('question').focus();
    };
    byId('next').onclick = stepForward;
}

function detail(title, body) {
    return `<section class="detail"><h2>${esc(title)}</h2>${body}</section>`;
}

function p(text) { return `<p>${esc(text)}</p>`; }
function list(value) { return `<ul>${value.split('、').map(text => `<li>${esc(text)}</li>`).join('')}</ul>`; }

function scoreBar(label, score, explanation = '') {
    return `<div class="score-item"><div class="bar-label"><span>${esc(label)}</span><strong>${score}<span class="score-scale"> / 100</span></strong></div><div class="track" role="meter" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}"><i style="width:${score}%"></i></div>${explanation ? `<div class="score-note">${esc(explanation)}</div>` : ''}</div>`;
}

function coupleResult(test, record) {
    const scored = compareCouple(test, record.a, record.b);
    const {total, rows, dimensions, common, differences, discussions} = scored;
    const tags = [`${common.length} 项共同偏好`, `${differences.length} 项回答不同`];
    const types = [
        ['重要期待差异', differences.filter(row => row.important)],
        ['可协商差异', differences.filter(row => !row.important)],
    ];
    const differenceSummary = differences.length ? types.filter(([,items]) => items.length).map(([label, items]) =>
        `<p><strong>${label} · ${items.length} 项</strong></p><ul>${items.map(row => `<li>第 ${row.i + 1} 题 · ${esc(row.topic)} · ${esc(test.questions[row.i].text)}</li>`).join('')}</ul>`
    ).join('') : p('这次双方的选择完全相同。也可以借下面的问题聊聊各自选择的原因。');
    const names = Array.isArray(record.names) && record.names.some(Boolean)
        ? `<p class="note">A · ${esc(record.names[0] || '未填昵称')}　B · ${esc(record.names[1] || '未填昵称')}</p>` : '';
    const body = detail('六个维度的贴近度', `${names}<p class="note">分数反映这次两组回答的接近程度。指数由站内规则计算，仅供双方交流。</p><div class="bars">${dimensions.map(d => scoreBar(d.label, d.score, `${d.commonCount} 项相同 · ${d.negotiableCount} 项可协商${d.importantCount ? ` · ${d.importantCount} 项重要期待差异` : ''}`)).join('')}</div>`)
        + detail(`共同偏好 · ${common.length} 项`, common.length ? `<ul>${common.slice(0, 3).map(row => `<li><strong>${esc(row.topic)}</strong> · ${esc(row.a)}</li>`).join('')}</ul>${common.length > 3 ? p('其余共同选择可在逐题对照中查看。') : ''}` : p('本次没有选到完全相同的答案。下面的讨论问题可以帮你们了解各自选择背后的原因。'))
        + detail('可以一起聊的差异', `<details class="answer-audit"${types[0][1].length ? ' open' : ''}><summary>查看差异分类 · ${differences.length} 项</summary>${differenceSummary}</details>`)
        + detail('三个讨论问题', `<ol class="discussion-list">${discussions.map(item => `<li><strong>${esc(item.label)}</strong>${p(item.text)}</li>`).join('')}</ol>`)
        + detail(`逐题对照 · ${rows.length} 题`, `<details class="answer-audit"><summary>展开 A、B 的选择和贴近度</summary><ol class="answer-list">${rows.map(row => `<li><strong>${esc(test.questions[row.i].text)}</strong><p class="score-note">${esc(row.kind)} · 本题 ${row.score} / 100 · 权重 ${row.weight}${row.distance === null ? ' · 分类比较' : ` · 相差 ${row.distance} 档`}</p><p>A 的选择：${esc(row.a)}<br>B 的选择：${esc(row.b)}</p></li>`).join('')}</ol></details>`);
    return {
        title: '情侣适配度',
        total,
        signature: '把相同的地方记下来，把不同的地方说具体。',
        tags,
        body,
        rules: COUPLE_RULES_TEXT,
    };
}

function soloAudit(scored) {
    const format = scores => scores.map(item => `${esc(item.label)} ${item.points} / ${item.maxPoints}`).join(' · ');
    return `<ol class="answer-list">${scored.rows.map(row => `<li><strong>${esc(row.question)}</strong><ol class="answer-options" type="A">${row.options.map((option, index) => `<li${index === row.selectedIndex ? ' class="your-answer"' : ''}>${esc(option.label)}${index === row.selectedIndex ? ' <strong>你的选择</strong>' : ''}<div class="score-note">${format(option.scores)}</div></li>`).join('')}</ol></li>`).join('')}</ol>`;
}

function soloResult(test, record) {
    const scored = scoreIndividual(test, record.a);
    const entries = RESULTS[test.id];
    const [primaryTitle, primarySignature] = entries[scored.index];
    const details = {
        personality: data => detail('恋爱表现', p(data[2])) + detail('相处中的优势', list(data[3])) + detail('容易踩的坑', list(data[4])) + detail('试着这样相处', p(data[5])),
        attraction: data => detail('你释放的吸引信号', p(data[2])) + detail('可能心动的场景', p(data[3])) + detail('相处可能遇到的摩擦', p(data[4])) + detail('如何识别是否合适', p(data[5])),
        blindspot: data => detail('容易出现的生活场景', p(data[2])) + detail('这个习惯想保护的需要', p(data[3])) + detail('可能造成的误解', p(data[4])) + detail('三条可以尝试的改变', list(data[5])),
        script: data => detail('你的理想恋爱片段', p(data[3])) + detail('让故事走进日常', p(data[4])),
    };
    let title = primaryTitle;
    let signature = primarySignature;
    let tags = test.id === 'script' ? entries[scored.index][2].split('、') : [primaryTitle];
    let body = '';
    if (scored.status === 'low') {
        title = '本次未见突出的短板倾向';
        signature = '这次作答中，六个维度的得分均未超过各自满分的三分之一。';
        tags = ['情境观察', '清楚表达', '保留边界'];
        body = detail('可以保留的沟通习惯', list('把具体发生的事说清楚、答应请求前确认自己的精力、暂停前约好再聊的时间'));
    } else if (scored.status === 'balanced' || scored.status === 'tied') {
        title = scored.status === 'balanced' ? '多种倾向接近' : '多个结果并列';
        signature = scored.status === 'balanced' ? '没有显示出明显的高低侧面，可以结合具体题目来看。' : '这些方向的分数相同，可以对照各自的描述。';
        tags = scored.status === 'balanced' ? ['多种倾向接近'] : scored.contenders.slice(0, 3).map(index => entries[index][0]);
        if (scored.status === 'tied') {
            body = detail('并列结果', `<ul>${scored.contenders.map(index => `<li><strong>${esc(entries[index][0])}</strong>${p(entries[index][1])}</li>`).join('')}</ul>`);
        } else {
            body = detail('从具体场景看', p('可以在逐题区选两道你很确定的题，想想自己会在什么场景下换一个答案。'));
        }
    } else {
        if (test.id === 'personality') tags = scored.dimensions.slice().sort((a, b) => b.value - a.value).slice(0, 2).map(dimension => dimension.label);
        else if (test.id !== 'script') tags = [test.dims[scored.index]];
        if (scored.status === 'close') {
            const close = scored.contenders.filter(index => index !== scored.index).map(index => entries[index][0]);
            body += detail('接近的其他结果', p(close.join('、')));
        }
        body += details[test.id](entries[scored.index]);
    }
    body = detail('六个维度的分数', `<p class="note">每个维度按对应题目的得分换算为 0–100 分。分数越高，表示这次选择越符合该维度的描述。</p><div class="bars">${scored.dimensions.map(d => scoreBar(d.label, d.percent, `原始得分 ${d.points} / ${d.maxPoints}`)).join('')}</div>`) + body;
    if (test.id === 'personality') {
        body += detail('六种人格的匹配分', `<details class="answer-audit"><summary>展开匹配分和各类型的维度模板</summary><p class="note">每行依次列出 ${test.dims.map(esc).join('、')} 的模板分。</p><ul>${scored.order.map(({i, percent}) => `<li><strong>${esc(entries[i][0])} · ${percent} / 100</strong><div class="score-note">${PERSONALITY_PROFILES[i].map(value => Math.round(value * 100)).join(' / ')}</div></li>`).join('')}</ul></details>`);
    }
    body += detail('逐题核对分数', `<details class="answer-audit"><summary>展开选项与维度的对应关系</summary>${soloAudit(scored)}</details>`);
    const matching = test.id === 'personality'
        ? '人格结果按六个维度与各类型模板的平均差距排序。类型匹配分为 100 减去六个维度的平均差距（百分制）。'
        : '六个维度按换算后的分数从高到低排列，每个维度对应一种结果。';
    const lowRule = test.id === 'blindspot' ? '各维度均不超过满分的三分之一时，显示未见突出倾向。' : '';
    return {title, signature, tags, body, rules:`同一维度把各题本次所得分相加，再除以可得总分，换算为 0–100 分。逐题区可核对各选项的分值。${matching}${lowRule}六个维度最高与最低相差不超过 8 分时，显示多种倾向接近。其他情况下，领先的结果同分会显示并列，离最高分不超过 8 分的结果会提示接近。比较用未四舍五入的分数。`};
}

function result() {
    document.body.dataset.view = 'result';
    const test = active;
    const record = db[test.id];
    const content = test.id === 'couple' ? coupleResult(test, record) : soloResult(test, record);
    share = {test:test.name, title:content.title, signature:content.signature, tags:content.tags, total:content.total, color:test.color, tint:test.tint, symbol:test.symbol};
    const displayScore = content.total === undefined ? '' : `<p class="cover-score"><strong>${content.total}</strong><span> / 100 · 趣味贴近度</span></p>`;
    panel(`<div class="result-layout"><div class="result-lead"><div class="share-card result-cover" id="share-card" data-test="${test.id}"><span class="eyebrow">心动档案 · THE LOVE JOURNAL</span><p class="cover-test">${esc(test.name)}</p><div class="result-art">${lineArt(test.id)}</div><h1 tabindex="-1">${esc(content.title)}</h1>${displayScore}<div class="tags">${content.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join('')}</div><p>${esc(content.signature)}</p><p class="note">${DISCLAIMER}</p></div><div class="actions result-actions"><button id="restart">重新测试</button><button class="quiet" id="share-result">分享结果</button><button class="quiet" id="download">保存结果卡</button><button class="quiet" id="capture">简洁截图视图</button><button class="quiet" id="others">体验其他测试</button></div></div><div class="result-content">${content.body}<details class="detail"><summary>查看评分规则</summary>${p(content.rules)}</details></div></div>`);
    byId('restart').onclick = () => requestRestart(test.id);
    byId('download').onclick = download;
    byId('share-result').onclick = shareResult;
    byId('capture').onclick = () => {
        const enabled = document.body.classList.toggle('screenshot-mode');
        byId('capture').textContent = enabled ? '恢复完整结果' : '简洁截图视图';
        window.scrollTo(0, 0);
    };
    byId('others').onclick = () => { home(); window.scrollTo(0, 0); };
}

function shareText() {
    const score = share.total === undefined ? '' : ` ${share.total} / 100`;
    return `《${share.test}》我的结果：${share.title}${score}\n${share.signature}`;
}

function copyFallback(text) {
    const modal = openDialog('分享结果', '<h2>分享结果</h2><p>复制这段内容，粘贴到微信或其他应用。也可以用浏览器菜单转发测试链接。</p><textarea id="share-copy-text" rows="6" aria-label="可复制的分享内容" readonly></textarea><div class="actions"><button class="quiet" data-dismiss>关闭</button><button id="copy-share">复制结果与链接</button></div><p class="note" id="share-copy-status" role="status"></p>', '#share-copy-text');
    if (!modal) return;
    const field = byId('share-copy-text');
    const status = byId('share-copy-status');
    field.value = text;
    byId('copy-share').onclick = async () => {
        try {
            await navigator.clipboard.writeText(text);
            status.textContent = '已复制，可以粘贴分享。';
        } catch {
            if (!modal.dialog.isConnected) return;
            field.focus();
            field.select();
            field.setSelectionRange(0, field.value.length);
            status.textContent = '请使用系统的复制菜单。';
        }
    };
}

async function shareResult() {
    const current = share;
    const text = shareText();
    if (typeof navigator.share === 'function') {
        try {
            await navigator.share({title:'心动档案', text, url:SITE_URL});
            return;
        } catch (error) {
            if (error.name === 'AbortError' || share !== current) return;
        }
    }
    copyFallback(`${text}\n${SITE_URL}`);
}

function renderResultPng(data) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw Error('Canvas unavailable');
    const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
    gradient.addColorStop(0, data.tint);
    gradient.addColorStop(1, '#fffaf1');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = data.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(50, 50, 980, 1250);
    ctx.fillStyle = data.color;
    ctx.textAlign = 'center';
    let y = 155;
    function writeLine(text, size, maxWidth = 850) {
        ctx.font = `${size}px "Microsoft YaHei", sans-serif`;
        let line = '';
        for (const char of text) {
            if (line && ctx.measureText(line + char).width > maxWidth) {
                ctx.fillText(line, 540, y);
                y += size * 1.6;
                line = '';
            }
            line += char;
        }
        if (line) {
            ctx.fillText(line, 540, y);
            y += size * 1.6;
        }
    }
    writeLine('心动档案', 40);
    y += 48;
    writeLine(data.test, 30);
    y += 38;
    writeLine(data.symbol, 84);
    y += 22;
    writeLine(data.title, 62);
    if (data.total !== undefined) writeLine(`${data.total} / 100 · 趣味贴近度`, 34);
    y += 26;
    writeLine(data.tags.join(' · '), 28);
    y += 50;
    ctx.fillStyle = '#59434a';
    writeLine(data.signature, 35, 800);
    y = 1170;
    writeLine('趣味测试，仅供自我探索', 24);
    writeLine('不代表专业心理评估', 24);
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(Error('PNG unavailable')), 'image/png'));
}

async function download() {
    const data = share;
    const modal = openDialog('保存结果卡', '<h2>保存结果卡</h2><p id="png-status" role="status">正在生成 PNG…</p><div id="png-preview"></div><div class="actions"><button class="quiet" data-dismiss>关闭</button></div>', '[data-dismiss]');
    if (!modal) return;
    try {
        const blob = await renderResultPng(data);
        if (!modal.dialog.isConnected) return;
        const url = URL.createObjectURL(blob);
        const image = document.createElement('img');
        image.src = url;
        image.alt = '结果卡 PNG 预览';
        byId('png-preview').append(image);
        const link = document.createElement('a');
        link.className = 'button-link';
        link.id = 'png-download';
        link.href = url;
        link.download = `心动档案-${data.title}.png`;
        link.textContent = '下载 PNG';
        link.onclick = () => { byId('png-status').textContent = '已请求下载。请查看浏览器的下载列表，或长按上方图片保存。'; };
        modal.dialog.querySelector('.actions').append(link);
        byId('png-status').textContent = '图片已生成。可下载 PNG，手机也可尝试长按图片保存。';
        const cleanup = new MutationObserver(() => {
            if (modal.dialog.isConnected) return;
            cleanup.disconnect();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
        cleanup.observe(document.body, {childList:true});
    } catch {
        if (modal.dialog.isConnected) byId('png-status').textContent = '这次无法生成 PNG。关闭窗口后可用「简洁截图视图」保存。';
    }
}

byId('brand').onclick = event => { event.preventDefault(); home(); window.scrollTo(0, 0); };
byId('clear').onclick = () => {
    cancelAdvance();
    const modal = openDialog('清除本机记录', '<h2>清除本机记录</h2><p>会清除这台设备上本网站的五项作答、昵称和旧版记录。</p><div class="actions"><button class="quiet" data-dismiss>取消</button><button id="confirm-clear">清除全部记录</button></div>', '[data-dismiss]');
    if (!modal) return;
    byId('confirm-clear').onclick = () => {
        modal.dismiss(false);
        db = {};
        try {
            localStorage.removeItem('heart-dossier-v1');
            localStorage.removeItem(OLD_KEY);
            localStorage.removeItem(KEY);
            hasLegacy = false;
            hasPreviousRecords = false;
        } catch {
            storageOK = false;
        }
        home();
        toast(storageOK ? '本机记录已清除。' : '本次页面记录已清除，浏览器存储暂不可用。');
        byId('clear').focus();
    };
};
home();
