(() => {
  'use strict';

  const body = document.querySelector('#guide-body');
  const search = document.querySelector('#guide-search');
  const empty = document.querySelector('#guide-empty');

  /** コマンド文字列を、<引数> を薄く表示する要素として組み立てる */
  function renderCommand(container, cmd) {
    for (const part of cmd.split(/(<[^>]+>)/)) {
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

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderCard(card) {
    const article = el('article', 'guide-card');
    article.id = cardId(card.cmd);
    article.dataset.search = [card.cmd, card.desc, card.detail].join(' ').toLowerCase();

    const heading = el('h3', 'guide-cmd');
    const anchor = el('a');
    anchor.href = `#${article.id}`;
    const code = el('code');
    renderCommand(code, card.cmd);
    anchor.append(code);
    heading.append(anchor);

    const desc = el('p', 'guide-desc', card.desc);
    const detail = el('p', 'guide-detail', card.detail);

    const exampleLabel = el('p', 'guide-example-label', '使用例');
    const example = el('pre', 'guide-example');
    example.append(el('code', '', card.example));

    article.append(heading, desc, detail, exampleLabel, example);
    return article;
  }

  function render() {
    for (const [level, cards] of Object.entries(CARDS)) {
      const section = el('section', 'guide-level');
      section.id = level;
      const title = el('h2', 'guide-level-title', LEVEL_LABELS[level]);
      title.append(el('span', 'guide-count', `${cards.length} 枚`));
      section.append(title);
      for (const card of cards) section.append(renderCard(card));
      body.append(section);
    }
  }

  function filter() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const section of body.querySelectorAll('.guide-level')) {
      let sectionShown = 0;
      for (const card of section.querySelectorAll('.guide-card')) {
        const match = words.every((word) => card.dataset.search.includes(word));
        card.hidden = !match;
        if (match) sectionShown += 1;
      }
      section.hidden = sectionShown === 0;
      shown += sectionShown;
    }
    empty.hidden = shown > 0;
  }

  document.querySelector('#git-version').textContent =
    `収録しているコマンドは Git ${GIT_VERSION.min} 以降で使えます（Git ${GIT_VERSION.tested} で動作を確認）。`;

  render();
  search.addEventListener('input', filter);

  // 中身を描いたあとで、URL の # の位置へ移動する
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
})();
