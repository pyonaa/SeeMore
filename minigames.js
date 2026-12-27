// The minigames. Each one is a function that gets three things:
// "box" is the part of the page to draw in, "whenDone" is what to do after Continue,
// and "part" is which part of the minigame to play.
//
// The words come from story.js. The small helpers, like makeText and onPress, are in game.js.

const MINIGAMES = {};


// ---------- The parts that every minigame shares ----------

// Fills the box with a heading, a help line, a play area, a message and a Continue button.
// Continue stays hidden until "solve" is used. The notebook uses these parts too.
function makePanelParts(box, heading, help, whenDone) {
  const parts = {
    heading: makeText("h2", "panel-heading", heading),
    help: makeText("p", "panel-help", help),
    play: makeText("div", "panel-play", ""),
    message: makeText("p", "panel-message", "")
  };
  // Screen readers read these out loud when the words change.
  parts.help.setAttribute("aria-live", "polite");
  parts.message.setAttribute("aria-live", "polite");

  const continueButton = makeText("button", "panel-continue", STORY.shared.continue);
  continueButton.type = "button";
  continueButton.hidden = true;
  onPress(continueButton, whenDone);

  // The message and Continue share the last row.
  const lastRow = makeText("div", "panel-last-row", "");
  lastRow.append(parts.message, continueButton);
  box.replaceChildren(parts.heading, parts.help, parts.play, lastRow);

  // Use this when the player gets it right.
  parts.solve = function (message) {
    parts.message.textContent = message;
    continueButton.hidden = false;
    pauseButtons();
    continueButton.focus({ preventScroll: true });
  };

  return parts;
}


// ---------- Rhythm game ----------

// The time between two beats, in thousandths of a second. A smaller number is faster.
const BEAT = 560;
const SLOW_BEAT = 860;

// These are counted in beats.
const BEATS_BEFORE_FIRST_NOTE = 3;
const BEATS_IN_ONE_TURN = 4;
const BEATS_TO_REACH_ARROW = 2.6;
// How early or late a press can be and still count.
const BEATS_TO_HIT = 0.45;

// When each note plays, counted in beats from the start of a turn. Each line is one round.
const RHYTHMS = {
  1: [
    [0, 1, 2, 3],
    [0, 0.5, 1.5, 2.5]
  ],
  2: [
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
  ]
};

const ARROWS = { 1: "←", 2: "↓", 3: "↑", 4: "→" };
const ARROW_KEYS = { ArrowLeft: 1, ArrowDown: 2, ArrowUp: 3, ArrowRight: 4 };

MINIGAMES.rhythm = function (box, whenDone, part) {
  const words = STORY.minigames.rhythm;
  const tune = words.parts[part];
  const parts = makePanelParts(box, words.heading, tune.help, close);

  const turn = makeText("p", "rhythm-turn", "");
  const score = makeText("p", "rhythm-score", "");
  const lanes = makeText("div", "rhythm-lanes", "");
  const buttons = makeText("div", "rhythm-buttons", "");
  const playButton = makeText("button", "rhythm-button", words.play);
  const slowerButton = makeText("button", "rhythm-button", words.slowerOff);

  let notes = [];
  let hits = 0;
  let beat = BEAT;
  let startTime = 0;
  let isSlower = false;
  let isPlaying = false;

  function showScore() {
    // Only half of the notes are for the player. Mika plays the others.
    const total = RHYTHMS[part].length * tune.notes.length;
    score.textContent = words.score.replace("{hits}", hits).replace("{total}", total);
  }

  // Makes one note and puts it in its lane. "time" is when it should reach the arrow.
  function addNote(number, isMikas, time) {
    // Mika's notes are round with a number. The player's are square with an arrow.
    const element = makeText("span", "rhythm-note", isMikas ? number : ARROWS[number]);
    element.classList.toggle("is-mikas", isMikas);
    element.dataset.note = number;
    element.hidden = true;
    lanes.children[number - 1].append(element);
    notes.push({ number: number, isMikas: isMikas, time: time, element: element, isDone: false });
  }

  function finishNote(note) {
    note.isDone = true;
    note.element.remove();
  }

  // Starts from the first note. This also works in the middle of a tune.
  function start() {
    turnOnSound();
    // A double click must not start twice.
    pauseButtons();

    notes.forEach(finishNote);
    notes = [];
    hits = 0;
    beat = isSlower ? SLOW_BEAT : BEAT;

    // In each round, Mika has a turn, and then the player has the same turn.
    let turnStart = BEATS_BEFORE_FIRST_NOTE;
    RHYTHMS[part].forEach(function (round) {
      [true, false].forEach(function (isMikas) {
        round.forEach(function (when, position) {
          addNote(tune.notes[position], isMikas, (turnStart + when) * beat);
        });
        turnStart = turnStart + BEATS_IN_ONE_TURN;
      });
    });

    showScore();
    parts.message.textContent = "";
    playButton.textContent = words.playAgain;
    startTime = performance.now();
    if (!isPlaying) {
      isPlaying = true;
      requestAnimationFrame(moveNotes);
    }
  }

  // This runs many times each second while the tune plays.
  function moveNotes(now) {
    if (!isPlaying) {
      return;
    }

    // Notes start just below the lane. A short lane gives the same time to get ready.
    const wayUp = lanes.firstChild.clientHeight - 10;

    notes.forEach(function (note) {
      if (note.isDone) {
        return;
      }
      const beatsLeft = (note.time - (now - startTime)) / beat;

      if (note.isMikas && beatsLeft <= 0) {
        finishNote(note);
        playNote(note.number, 0.12);
        lightUp(note.number);
      } else if (beatsLeft < -BEATS_TO_HIT) {
        // The player missed this one. That is fine, and the tune goes on.
        finishNote(note);
      } else if (beatsLeft < BEATS_TO_REACH_ARROW) {
        note.element.hidden = false;
        note.element.style.transform = "translateY(" + (12 + beatsLeft / BEATS_TO_REACH_ARROW * wayUp) + "px)";
      }
    });

    const nextNote = notes.find(function (note) {
      return !note.isDone;
    });
    if (nextNote) {
      turn.textContent = nextNote.isMikas ? words.mikaTurn : words.yourTurn;
      requestAnimationFrame(moveNotes);
    } else {
      isPlaying = false;
      turn.textContent = "";
      parts.solve(tune.done);
    }
  }

  // Shows for a moment which arrow was played.
  function lightUp(number) {
    const lane = lanes.children[number - 1];
    lane.classList.add("is-on");
    setTimeout(function () {
      lane.classList.remove("is-on");
    }, 130);
  }

  // The player pressed an arrow key or tapped a lane.
  function press(number) {
    lightUp(number);
    const time = performance.now() - startTime;

    // The notes are in order, so this finds the earliest one that is close enough.
    const note = notes.find(function (note) {
      return !note.isMikas && !note.isDone && note.number === number &&
        Math.abs(note.time - time) < BEATS_TO_HIT * beat;
    });
    if (note) {
      finishNote(note);
      playNote(number, 0.2);
      hits = hits + 1;
      showScore();
    }
  }

  function pressKey(event) {
    const number = ARROW_KEYS[event.key];

    // Alt and an arrow key is how some browsers go back, so leave that alone.
    if (!number || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    // Without this, the arrow keys would scroll the page.
    event.preventDefault();
    // Holding a key down counts as one press.
    if (!event.repeat) {
      press(number);
    }
  }

  // Continue was pressed. Stop everything, so the arrow keys can walk again.
  function close() {
    isPlaying = false;
    document.removeEventListener("keydown", pressKey);
    whenDone();
  }

  [1, 2, 3, 4].forEach(function (number) {
    const lane = makeText("button", "rhythm-lane", "");
    lane.type = "button";
    lane.append(
      makeText("span", "rhythm-target", ARROWS[number]),
      makeText("span", "rhythm-number", number)
    );
    // "pointerdown" is the moment a finger or the mouse goes down, so a tap counts right away.
    lane.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      press(number);
    });
    // Enter and the space bar also work on a lane. Their clicks have a "detail" of 0.
    lane.addEventListener("click", function (event) {
      if (event.detail === 0) {
        press(number);
      }
    });
    lanes.append(lane);
  });

  playButton.type = "button";
  onPress(playButton, start);
  slowerButton.type = "button";
  onPress(slowerButton, function () {
    // This changes the speed the next time the tune starts.
    isSlower = !isSlower;
    slowerButton.textContent = isSlower ? words.slowerOn : words.slowerOff;
  });
  buttons.append(playButton, slowerButton);

  parts.play.classList.add("rhythm");
  parts.play.append(turn, score, buttons, lanes);
  document.addEventListener("keydown", pressKey);
  showScore();
  playButton.focus({ preventScroll: true });
};
