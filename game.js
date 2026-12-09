(() => {
  'use strict';
  const root = document.getElementById('animal-memory');
  const board = root.querySelector('[data-board]');
  const turn = root.querySelector('[data-turn]');
  const message = root.querySelector('[data-message]');
  const reading = root.querySelector('[data-reading]');
  const inputs = [0, 1].map(i => root.querySelector(`[data-name="${i}"]`));
  const animals = [
    ['🐄', 'פָּרָה'], ['🐹', 'אוֹגֵר'], ['🐶', 'כֶּלֶב'], ['🐱', 'חָתוּל'],
    ['🐴', 'סוּס'], ['🐻', 'דּוֹב'], ['🐵', 'קוֹף'], ['🐘', 'פִּיל']
  ];
  let opened = [], moves = 0, pairs = 0, current = 0, points = [0, 0], locked = false, timer, notice = 'start';
  const name = i => inputs[i].value.trim() || `שחקן ${i + 1}`;
  function update() {
    root.querySelector('[data-moves]').textContent = moves;
    root.querySelector('[data-pairs]').textContent = `${pairs} / 8`;
    const progress = root.querySelector('[data-progress]');
    progress.setAttribute('aria-valuenow', pairs);
    progress.replaceChildren(...Array.from({length: 8}, (_, i) => {
      const dot = document.createElement('span');
      if (i < pairs) dot.className = 'found';
      return dot;
    }));
    turn.textContent = pairs === 8 ? 'כל הזוגות נמצאו!' : `תור ${name(current)}`;
    root.querySelector('[data-turn-wrap]').dataset.player = current;
    root.querySelector('[data-turn-icon]').textContent = pairs === 8 ? '🏆' : ['🐶', '🐱'][current];
    [0, 1].forEach(i => {
      root.querySelector(`[data-points="${i}"]`).textContent = points[i];
      root.querySelector(`[data-player-panel="${i}"]`).classList.toggle('is-active', i === current && pairs < 8);
    });
    root.classList.toggle('celebrate', pairs === 8);
    if (pairs === 8) message.textContent = points[0] === points[1] ? '🎉 תיקו! כל הכבוד לשניכם!' : `🏆 ניצחון ל${name(points[0] > points[1] ? 0 : 1)}! כל הכבוד לשניכם!`;
    else if (notice === 'match') message.textContent = `✨ מצאתם זוג! עוד תור ל${name(current)}`;
    else if (notice === 'miss') message.textContent = 'יש זמן לקרוא… עוד רגע התור מתחלף';
    else if (notice === 'next') message.textContent = `קדימה, ${name(current)}! איפה הזוג הבא?`;
    else message.textContent = 'הופכים שני קלפים ומחברים בין תמונה למילה';
  }
  function display(card, shown) {
    const button = card.button;
    button.classList.toggle('hidden-card', !shown);
    button.classList.toggle('word-card', shown && card.kind === 'word');
    button.classList.toggle('matched', card.matched);
    button.querySelector('.card-back').hidden = shown;
    button.querySelector('.card-picture').hidden = !shown || card.kind !== 'image';
    button.querySelector('.card-word').hidden = !shown || card.kind !== 'word';
    button.querySelector('.match-mark').hidden = !card.matched;
    button.setAttribute('aria-label', shown ? `${card.kind === 'word' ? 'מילה' : 'תמונה'}: ${card.animal[1]}${card.matched ? ', זוג נמצא' : ''}` : `קלף ${card.index + 1}, סגור`);
    button.setAttribute('aria-pressed', String(shown));
    button.classList.toggle('reveal', shown);
  }
  function flip(card) {
    if (locked || card.matched || opened.includes(card)) return;
    opened.push(card); display(card, true);
    if (opened.length < 2) return;
    moves++;
    const [a, b] = opened;
    if (a.animal[1] === b.animal[1] && a.kind !== b.kind) {
      a.matched = b.matched = true; pairs++; points[current]++;
      [a,b].forEach(c => {
        display(c, true); c.button.dataset.owner = current;
        c.button.classList.add('match-pop'); c.button.setAttribute('aria-disabled', 'true');
      });
      opened = []; notice = 'match'; update();
    } else {
      locked = true; notice = 'miss'; reading.hidden = false;
      reading.replaceChildren(document.createElement('span'));
      update();
      timer = setTimeout(() => {
        display(a, false); display(b, false); opened = []; locked = false; reading.hidden = true;
        current = 1 - current; notice = 'next'; update();
      }, 4000);
    }
  }
  function start() {
    clearTimeout(timer); opened = []; moves = 0; pairs = 0; current = 0; points = [0, 0]; locked = false; notice = 'start'; reading.hidden = true;
    const deck = animals.flatMap(animal => [{animal, kind: 'image'}, {animal, kind: 'word'}]);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    board.replaceChildren();
    deck.forEach((item, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'tile';
      button.innerHTML = '<span class="card-back" aria-hidden="true">?</span><span class="card-picture" aria-hidden="true" hidden></span><span class="card-word" aria-hidden="true" hidden></span><span class="match-mark" aria-hidden="true" hidden>✓</span>';
      button.querySelector('.card-picture').textContent = item.animal[0];
      button.querySelector('.card-word').textContent = item.animal[1];
      const card = {...item, index, button, matched: false}; display(card, false);
      button.addEventListener('click', () => flip(card)); board.append(button);
    });
    update();
  }
  inputs.forEach(input => input.addEventListener('input', update));
  root.querySelector('[data-restart]').addEventListener('click', start);
  start();
})();
