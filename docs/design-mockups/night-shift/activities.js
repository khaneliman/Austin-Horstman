function mountCoop(container) {
  container.innerHTML = `
    <p class="game-status" role="status"></p>
    <div class="game-board" role="group" aria-label="Two-player tic-tac-toe"></div>
    <button type="button" class="play-again">Play again</button>`;
  const status = container.querySelector('.game-status');
  const board = container.querySelector('.game-board');
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  const cells = Array.from({ length: 9 }, (_, index) => {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'game-cell';
    cell.addEventListener('click', () => play(index));
    board.append(cell);
    return cell;
  });
  let player;

  function label(index, marker) {
    const row = Math.floor(index / 3) + 1;
    cells[index].setAttribute('aria-label', `Row ${row}, column ${(index % 3) + 1}: ${marker}`);
  }

  function reset() {
    player = 'Paw';
    status.textContent = "Paw's turn";
    cells.forEach((cell, index) => {
      cell.replaceChildren();
      cell.classList.remove('winning');
      cell.removeAttribute('aria-disabled');
      delete cell.dataset.marker;
      label(index, 'empty');
    });
  }

  function play(index) {
    const cell = cells[index];
    if (cell.hasAttribute('aria-disabled')) return;

    const marker = player.toLowerCase();
    cell.dataset.marker = marker;
    cell.innerHTML = `<svg aria-hidden="true"><use href="#${marker}"/></svg>`;
    cell.setAttribute('aria-disabled', 'true');
    label(index, player);

    const win = lines.find((line) => line.every((i) => cells[i].dataset.marker === marker));
    if (win || cells.every((square) => square.dataset.marker)) {
      win?.forEach((i) => cells[i].classList.add('winning'));
      status.textContent = win ? `${player} wins!` : "It's a draw!";
      cells.forEach((square) => square.setAttribute('aria-disabled', 'true'));
      return;
    }
    player = player === 'Paw' ? 'Heart' : 'Paw';
    status.textContent = `${player}'s turn`;
  }

  container.querySelector('.play-again').addEventListener('click', () => {
    reset();
    cells[0].focus();
  });
  reset();
}

function mountRest(container) {
  container.innerHTML = `
    <div class="timer-options" role="group" aria-label="Rest duration in seconds">
      ${[30, 60, 90].map((seconds) => `<button type="button" value="${seconds}">${seconds} sec</button>`).join('')}
    </div>
    <div class="timer-display" role="timer" aria-label="Time remaining"></div>
    <p class="timer-status" role="status"></p>
    <div class="timer-actions">
      <button type="button" class="timer-toggle"></button>
      <button type="button" class="timer-reset">Reset</button>
    </div>`;
  const options = container.querySelectorAll('.timer-options button');
  const display = container.querySelector('.timer-display');
  const status = container.querySelector('.timer-status');
  const toggle = container.querySelector('.timer-toggle');
  let duration = 60;
  let remaining;
  let deadline;
  let timer;

  function stop() {
    clearTimeout(timer);
    timer = undefined;
  }

  function render() {
    const seconds = Math.ceil(remaining / 1000);
    display.textContent = [Math.floor(seconds / 60), seconds % 60]
      .map((value) => String(value).padStart(2, '0'))
      .join(':');
  }

  function reset() {
    stop();
    remaining = duration * 1000;
    options.forEach((option) => option.setAttribute('aria-pressed', Number(option.value) === duration));
    status.textContent = 'Ready';
    toggle.textContent = 'Start';
    render();
  }

  function tick() {
    remaining = Math.max(0, deadline - performance.now());
    render();
    if (remaining === 0) {
      timer = undefined;
      status.textContent = 'Rest complete!';
      toggle.textContent = 'Start';
    } else {
      timer = setTimeout(tick, remaining % 1000 || 1000);
    }
  }

  toggle.addEventListener('click', () => {
    if (timer !== undefined) {
      stop();
      remaining = Math.max(0, deadline - performance.now());
      render();
      status.textContent = remaining ? 'Paused' : 'Rest complete!';
      toggle.textContent = remaining ? 'Resume' : 'Start';
      return;
    }
    deadline = performance.now() + (remaining || duration * 1000);
    status.textContent = 'Resting';
    toggle.textContent = 'Pause';
    tick();
  });
  options.forEach((option) =>
    option.addEventListener('click', () => {
      duration = Number(option.value);
      reset();
    }),
  );
  container.querySelector('.timer-reset').addEventListener('click', reset);
  reset();
  return stop;
}
