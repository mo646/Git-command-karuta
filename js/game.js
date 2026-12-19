(() => {
  'use strict';

  const FIELD_SIZE = 12;
  const PENALTY_MS = 3000;
  const TYPE_INTERVAL_MS = 55;
  const NEXT_DELAY_MS = 450;

  const MODE_LABELS = { 'desc-to-cmd': 'コマンドを当てる', 'cmd-to-desc': 'コマンドの意味を当てる' };

  const $ = (sel) => document.querySelector(sel);

  const views = {
    title: $('#view-title'),
    game: $('#view-game'),
    result: $('#view-result'),
  };

  const el = {
    settings: $('#settings'),
    titleBest: $('#title-best'),
    remaining: $('#remaining'),
    timer: $('#timer'),
    misses: $('#misses'),
    yomifuda: $('#yomifuda'),
    yomifudaText: $('#yomifuda-text'),
    yomifudaLive: $('#yomifuda-live'),
    penalty: $('#penalty'),
    field: $('#field'),
    resultConditions: $('#result-conditions'),
    resultTime: $('#result-time'),
    resultMisses: $('#result-misses'),
    resultBest: $('#result-best'),
    reviewList: $('#review-list'),
  };

  const state = {
    level: 'beginner',
    mode: 'desc-to-cmd',
    cards: [],      // 今回使う札（id 付き）
    readOrder: [],  // 読む順番
    readIndex: 0,
    current: null,
    taken: 0,
    misses: 0,
    missedIds: new Set(),
    penaltyMs: 0,
    startTime: 0,
    playing: false,
    locked: false,
    rafId: 0,
    typeTimer: 0,
    nextTimer: 0,
  };

  // ---------- ユーティリティ ----------

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function formatTime(ms) {
    const tenths = Math.floor(ms / 100);
    const min = Math.floor(tenths / 600);
    const sec = (tenths % 600) / 10;
    return `${min}:${sec.toFixed(1).padStart(4, '0')}`;
  }

  function showView(name) {
    for (const [key, view] of Object.entries(views)) view.hidden = key !== name;
    window.scrollTo(0, 0);
  }

  function getSetting(name) {
    return el.settings.querySelector(`input[name="${name}"]:checked`).value;
  }

  /** コマンド文字列を、<引数> を薄く表示する要素として組み立てる */
  function renderCommand(container, cmd, { withGit = true } = {}) {
    container.textContent = '';
    let text = cmd;
    if (!withGit) text = text.replace(/^git\s+/, '');
    for (const part of text.split(/(<[^>]+>)/)) {
      if (!part) continue;
      if (part.startsWith('<')) {
        const arg = document.createElement('span');
        arg.className = 'arg';
        arg.textContent = part;
        container.append(arg);
      } else {
        container.append(part);
      }
    }
  }

  // ---------- 自己ベスト ----------

  const bestKey = (level, mode) => `git-karuta:best:${level}:${mode}`;

  function loadBest(level, mode) {
    try {
      const raw = localStorage.getItem(bestKey(level, mode));
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveBest(level, mode, record) {
    try {
      localStorage.setItem(bestKey(level, mode), JSON.stringify(record));
    } catch {
      // 保存できない環境では記録を残さない
    }
  }

  function isBetter(record, best) {
    if (!best) return true;
    if (record.time !== best.time) return record.time < best.time;
    return record.misses < best.misses;
  }

  function describeBest(best) {
    return best ? `${formatTime(best.time)}（お手つき ${best.misses}）` : 'まだ記録がありません';
  }

  function updateTitleBest() {
    el.titleBest.textContent = describeBest(loadBest(getSetting('level'), getSetting('mode')));
  }

  // ---------- 出た札の記録 ----------
  // まだ出ていない札から順に出し、全部の札が一度ずつ出たら、また最初から数え直す。

  const seenKey = (level) => `git-karuta:seen:${level}`;

  function loadSeen(level) {
    try {
      const raw = localStorage.getItem(seenKey(level));
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveSeen(level, cmds) {
    try {
      localStorage.setItem(seenKey(level), JSON.stringify(cmds));
    } catch {
      // 保存できない環境では、毎回すべての札からランダムに選ぶ
    }
  }

  /** まだ出ていない札を優先して、12 枚を選ぶ */
  function pickCards(level) {
    const pool = CARDS[level];
    const seen = loadSeen(level);
    const seenSet = new Set(seen);
    const fresh = shuffle(pool.filter((card) => !seenSet.has(card.cmd)));

    if (fresh.length >= FIELD_SIZE) {
      const picked = fresh.slice(0, FIELD_SIZE);
      saveSeen(level, seen.concat(picked.map((card) => card.cmd)));
      return picked;
    }

    // 残りが 12 枚に足りないときは、残りを全部出し、足りない分は
    // 直前のゲームに出ていない札から補う。そこから新しい一巡を始める。
    const lastGame = new Set(seen.slice(-FIELD_SIZE));
    const filler = shuffle(pool.filter((card) => seenSet.has(card.cmd) && !lastGame.has(card.cmd)));
    const picked = fresh.concat(filler).slice(0, FIELD_SIZE);
    saveSeen(level, picked.map((card) => card.cmd));
    return picked;
  }

  // ---------- ゲーム進行 ----------

  function startGame() {
    clearTimers();
    state.level = getSetting('level');
    state.mode = getSetting('mode');
    state.cards = pickCards(state.level).map((card, i) => ({ ...card, id: i }));
    state.readOrder = shuffle(state.cards);
    state.readIndex = 0;
    state.current = null;
    state.taken = 0;
    state.misses = 0;
    state.missedIds = new Set();
    state.penaltyMs = 0;
    state.locked = false;
    state.playing = true;

    renderField();
    updateStatus();
    el.timer.textContent = formatTime(0);
    el.yomifudaText.textContent = '';
    showView('game');

    state.startTime = performance.now();
    tick();
    readNext();
  }

  function renderField() {
    el.field.textContent = '';
    el.field.className = `field take-${state.mode === 'desc-to-cmd' ? 'cmd' : 'desc'}`;
    for (const card of shuffle(state.cards)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fuda';
      btn.dataset.id = String(card.id);
      if (state.mode === 'desc-to-cmd') {
        const git = document.createElement('span');
        git.className = 'fuda-git';
        git.textContent = 'git';
        const cmd = document.createElement('span');
        cmd.className = 'fuda-cmd';
        renderCommand(cmd, card.cmd, { withGit: false });
        btn.append(git, cmd);
        btn.setAttribute('aria-label', card.cmd);
      } else {
        const desc = document.createElement('span');
        desc.className = 'fuda-desc';
        desc.textContent = card.desc;
        btn.append(desc);
      }
      el.field.append(btn);
    }
  }

  function readNext() {
    if (state.readIndex >= state.readOrder.length) {
      finishGame();
      return;
    }
    state.current = state.readOrder[state.readIndex];
    state.readIndex += 1;
    state.locked = false;
    typeYomifuda(state.current);
  }

  /** 読み札を 1 文字ずつ表示する（表示途中でも札は取れる） */
  function typeYomifuda(card) {
    clearInterval(state.typeTimer);
    const isCmd = state.mode === 'cmd-to-desc';
    const text = isCmd ? card.cmd : card.desc;

    el.yomifuda.classList.toggle('is-cmd', isCmd);
    el.yomifuda.classList.add('is-typing');
    el.yomifuda.classList.remove('is-correct');
    el.yomifudaLive.textContent = text;
    el.yomifudaText.textContent = '';

    let i = 0;
    const chars = Array.from(text);
    state.typeTimer = setInterval(() => {
      i += 1;
      el.yomifudaText.textContent = chars.slice(0, i).join('');
      if (i >= chars.length) {
        clearInterval(state.typeTimer);
        el.yomifuda.classList.remove('is-typing');
        if (isCmd) renderCommand(el.yomifudaText, text);
      }
    }, TYPE_INTERVAL_MS);
  }

  function onFieldClick(event) {
    const btn = event.target.closest('.fuda');
    if (!btn || !state.playing || state.locked || btn.classList.contains('taken')) return;

    if (Number(btn.dataset.id) === state.current.id) {
      takeCard(btn);
    } else {
      otetsuki(btn);
    }
  }

  function takeCard(btn) {
    state.locked = true;
    state.taken += 1;
    btn.classList.add('taken');
    btn.disabled = true;
    el.yomifuda.classList.add('is-correct');
    updateStatus();
    state.nextTimer = setTimeout(readNext, NEXT_DELAY_MS);
  }

  function otetsuki(btn) {
    state.misses += 1;
    state.penaltyMs += PENALTY_MS;
    state.missedIds.add(state.current.id);
    updateStatus();

    restartAnimation(btn, 'shake');
    restartAnimation(el.penalty, 'show');
  }

  function restartAnimation(node, className) {
    node.classList.remove(className);
    void node.offsetWidth; // アニメーションをやり直すためにレイアウトを確定させる
    node.classList.add(className);
  }

  function elapsed() {
    return performance.now() - state.startTime + state.penaltyMs;
  }

  function tick() {
    el.timer.textContent = formatTime(elapsed());
    state.rafId = requestAnimationFrame(tick);
  }

  function updateStatus() {
    el.remaining.textContent = String(FIELD_SIZE - state.taken);
    el.misses.textContent = String(state.misses);
  }

  function clearTimers() {
    cancelAnimationFrame(state.rafId);
    clearInterval(state.typeTimer);
    clearTimeout(state.nextTimer);
  }

  function quitGame() {
    state.playing = false;
    clearTimers();
    updateTitleBest();
    showView('title');
  }

  function finishGame() {
    const time = Math.round(elapsed());
    state.playing = false;
    clearTimers();

    const record = { time, misses: state.misses };
    const best = loadBest(state.level, state.mode);
    const newBest = isBetter(record, best);
    if (newBest) saveBest(state.level, state.mode, record);

    el.resultConditions.textContent = `${LEVEL_LABELS[state.level]} ／ ${MODE_LABELS[state.mode]}`;
    el.resultTime.textContent = formatTime(time);
    el.resultMisses.textContent = String(state.misses);
    el.resultBest.textContent = newBest
      ? (best ? `自己ベスト更新！（これまで ${describeBest(best)}）` : '初めての記録です！')
      : `自己ベスト：${describeBest(best)}`;
    el.resultBest.classList.toggle('is-new', newBest);

    renderReview();
    showView('result');
  }

  function renderReview() {
    el.reviewList.textContent = '';
    for (const card of state.readOrder) {
      const li = document.createElement('li');
      li.className = 'review-item';
      if (state.missedIds.has(card.id)) li.classList.add('missed');

      const cmd = document.createElement('a');
      cmd.className = 'review-cmd';
      cmd.href = `guide.html#${cardId(card.cmd)}`;
      cmd.title = '解説を見る';
      const code = document.createElement('code');
      renderCommand(code, card.cmd);
      cmd.append(code);

      const desc = document.createElement('span');
      desc.className = 'review-desc';
      desc.textContent = card.desc;

      // お手つきがない行にも空の欄を置いて、列の位置をそろえる
      const mark = document.createElement('span');
      mark.className = 'review-mark';
      if (state.missedIds.has(card.id)) mark.textContent = 'お手つき';

      li.append(cmd, desc, mark);
      el.reviewList.append(li);
    }
  }

  // ---------- イベント ----------

  el.settings.addEventListener('submit', (event) => {
    event.preventDefault();
    startGame();
  });
  el.settings.addEventListener('change', updateTitleBest);
  el.field.addEventListener('click', onFieldClick);
  el.field.addEventListener('animationend', (event) => event.target.classList.remove('shake'));
  $('#btn-quit').addEventListener('click', quitGame);
  $('#btn-retry').addEventListener('click', startGame);
  $('#btn-title').addEventListener('click', () => {
    updateTitleBest();
    showView('title');
  });

  $('#git-version').textContent =
    `収録しているコマンドは Git ${GIT_VERSION.min} 以降で使えます（Git ${GIT_VERSION.tested} で動作を確認）。`;
  updateTitleBest();
})();
