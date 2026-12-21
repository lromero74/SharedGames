import { cardArt, cardLabel } from './card-art.js';

export function installManual(shell, {name, manual}, pace) {
  const help = shell.querySelector('#how-to');
  const book = shell.querySelector('.manual');
  book.querySelector('h2').textContent = 'How to play ' + name;
  book.querySelector('.goal').textContent = manual.goal;
  const contents = document.createElement('select');
  contents.setAttribute('aria-label','Jump to a topic');
  const prompt = document.createElement('option');
  prompt.textContent = 'Jump to a topic…';
  contents.append(prompt);
  if (manual.steps.length > 4) book.querySelector('article').append(contents);
  contents.onchange = () => {
    const section = book.querySelectorAll('section')[contents.selectedIndex - 1];
    if (!section) return;
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
    contents.selectedIndex = 0;
  };
  for (const [heading, text, example] of manual.steps) {
    const section = document.createElement('section');
    section.tabIndex = -1;
    const option = document.createElement('option');
    option.textContent = heading;
    contents.append(option);
    const title = document.createElement('h3');
    title.textContent = heading;
    const copy = document.createElement('p');
    copy.textContent = text;
    section.append(title, copy);
    if (example) {
      const figure = document.createElement('figure');
      for (const [rank, suit, caption] of example) {
        const card = {rank, suit};
        const item = document.createElement('div');
        item.innerHTML = '<div class="card-surface">' + cardArt(card) + '</div>';
        item.setAttribute('role','img');
        item.setAttribute('aria-label', cardLabel(card) + ' — ' + caption);
        const label = document.createElement('span');
        label.textContent = caption;
        item.append(label);
        figure.append(item);
      }
      section.append(figure);
    }
    book.querySelector('article').append(section);
  }
  help.onclick = () => {
    shell.querySelector('#appearance-panel').hidden = true;
    shell.querySelector('#appearance').setAttribute('aria-expanded','false');
    pace.cancel();
    book.showModal();
    book.scrollTop = 0;
  };
  book.querySelector('button').onclick = () => book.close();
  book.addEventListener('close', () => { help.focus(); pace.update(); });
  return book;
}
