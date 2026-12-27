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


// ---------- Camera footage ----------

MINIGAMES.footage = function (box, whenDone) {
  const words = STORY.minigames.footage;
  const pictures = words.pictures;
  const names = STORY.characters;
  const parts = makePanelParts(box, words.heading, words.help, close);

  // Which picture shows now, and which question the player is on. The first one is 0.
  let shown = pictures.length - 1;
  let step = 0;
  // Each line of the path is a list of people, such as Paolo, Jun, Trish.
  const pathLines = [];

  const path = makeText("div", "footage-path", "");
  const question = makeText("p", "footage-question", "");
  question.setAttribute("aria-live", "polite");

  // The camera screen: the time on top, the picture, then the buttons.
  const time = makeText("span", "", "");
  const count = makeText("span", "", "");
  count.setAttribute("aria-live", "polite");
  const topRow = makeText("div", "footage-row", "");
  topRow.append(makeText("span", "", words.camera), time);

  const picture = makeText("div", "footage-picture", "");
  const view = makeText("div", "footage-view", "");
  view.append(picture);

  const earlier = makeText("button", "footage-button", words.earlier);
  const later = makeText("button", "footage-button", words.later);
  const bottomRow = makeText("div", "footage-row", "");
  bottomRow.append(earlier, count, later);

  const camera = makeText("div", "footage-camera", "");
  camera.append(topRow, view, bottomRow);

  // Puts something in the picture. style.css and index.html use --x and --y to place it.
  function moveTo(element, spot) {
    element.style.setProperty("--x", spot.x);
    element.style.setProperty("--y", spot.y);
  }

  // The desks never move. The people do, so keep a list of them.
  const people = {};
  Object.keys(words.desks).forEach(function (id) {
    const person = makeText("button", "footage-person", "");
    person.type = "button";
    person.dataset.character = id;
    person.append(
      makeText("span", "footage-face", ""),
      makeText("span", "footage-pencil", ""),
      makeText("span", "footage-phone", ""),
      makeText("span", "footage-mark", words.mark),
      makeText("span", "footage-name", names[id])
    );
    onPress(person, function () {
      tapPerson(id);
    });
    people[id] = person;

    const desk = makeText("div", "footage-desk", "");
    moveTo(desk, words.desks[id]);
    picture.append(person, desk);
  });

  // The number of the picture where this person gets the screenshot.
  function whenGets(id) {
    return pictures.findIndex(function (still) {
      return still.gets === id;
    });
  }

  function showPicture() {
    const still = pictures[shown];
    time.textContent = still.time;
    count.textContent = words.count.replace("{number}", shown + 1);

    Object.keys(people).forEach(function (id) {
      const person = people[id];
      const isVisitor = still.visitor === id;
      const isAsleep = still.asleep === id;
      const hasIt = shown >= whenGets(id);
      const getsIt = still.gets === id;

      moveTo(person, isVisitor ? still : words.desks[id]);
      person.classList.toggle("is-visitor", isVisitor);
      person.classList.toggle("is-asleep", isAsleep);
      person.classList.toggle("has-screenshot", hasIt);
      person.classList.toggle("gets-screenshot", getsIt);

      // Tells screen readers the same things that the picture shows.
      const label = [names[id], getsIt ? words.labels.gets : hasIt ? words.labels.has : words.labels.none];
      if (isVisitor) {
        label.push(words.labels.nextTo.replace("{name}", names[still.nextTo]));
      }
      if (isAsleep) {
        label.push(words.labels.asleep);
      }
      person.setAttribute("aria-label", label.join(", "));
    });
  }

  // After the last question there is nothing to ask.
  function showQuestion() {
    question.textContent = step < words.questions.length ? words.questions[step].ask : "";
  }

  // The last message stays in sight, even if the player keeps looking at pictures.
  function showMessage(text) {
    if (step < words.questions.length) {
      parts.message.textContent = text;
    }
  }

  // On a small screen, the path takes the place of the help line after the first press.
  function hideHelp() {
    parts.help.classList.add("is-used");
  }

  // -1 goes to an earlier picture, and 1 goes to a later one.
  function changePicture(direction) {
    hideHelp();
    const next = shown + direction;
    if (!pictures[next]) {
      showMessage(direction === -1 ? words.firstPicture : words.lastPicture);
      return;
    }
    shown = next;
    showMessage("");
    showPicture();

    // Starts the short cut again. Asking for the width makes the browser notice the change.
    picture.classList.remove("is-cut");
    void picture.offsetWidth;
    picture.classList.add("is-cut");
  }

  function tapPerson(id) {
    hideHelp();
    const now = words.questions[step];
    if (!now) {
      return;
    }

    // The last question is about the first person who had it.
    const rightPicture = whenGets(now.about || now.answer);
    let reply = "right";
    if (shown > rightPicture) {
      reply = "tooLate";
    } else if (shown < rightPicture) {
      reply = "tooEarly";
    } else if (id !== now.answer) {
      reply = "wrongPerson";
    }

    const text = (now[reply] || words[reply])
      .replace("{name}", names[now.about])
      .replace("{giver}", names[now.answer]);
    if (reply !== "right") {
      showMessage(text);
      return;
    }

    if (now.about) {
      addToPath(now.about, now.answer);
    }
    step = step + 1;
    showQuestion();
    if (step === words.questions.length) {
      parts.solve(text);
    } else {
      showMessage(text);
      // A double click must not answer the next question too.
      pauseButtons();
    }
  }

  // Makes the last line longer if it ends with "about". If not, starts a new line.
  function addToPath(about, giver) {
    const lastLine = pathLines[pathLines.length - 1];
    if (lastLine && lastLine[lastLine.length - 1] === about) {
      lastLine.push(giver);
    } else {
      pathLines.push([about, giver]);
    }

    path.replaceChildren();
    pathLines.forEach(function (line) {
      const lineNames = line.map(function (id) {
        return names[id];
      });
      path.append(makeText("p", "", lineNames.join(words.arrow)));
    });
  }

  function pressKey(event) {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

    // Alt and an arrow key is how some browsers go back, so leave that alone.
    if (direction && !event.altKey && !event.ctrlKey && !event.metaKey) {
      // Without this, the arrow keys could scroll the page.
      event.preventDefault();
      changePicture(direction);
    }
  }

  // Continue was pressed. Stop listening, so the arrow keys can walk again.
  function close() {
    document.removeEventListener("keydown", pressKey);
    whenDone();
  }

  earlier.type = "button";
  later.type = "button";
  onPress(earlier, function () {
    changePicture(-1);
  });
  onPress(later, function () {
    changePicture(1);
  });

  parts.play.classList.add("footage");
  parts.play.append(path, question, camera);
  document.addEventListener("keydown", pressKey);
  showPicture();
  showQuestion();
};


// ---------- Kyla's phone ----------

MINIGAMES.phone = function (box, whenDone) {
  const words = STORY.minigames.phone;
  const parts = makePanelParts(box, words.heading, words.help, whenDone);

  // Kyla's screenshot of the post.
  const seeMore = makeText("button", "phone-see-more", words.seeMore);
  seeMore.type = "button";
  onPress(seeMore, function () {
    parts.message.textContent = words.onlyPicture;
  });
  const start = makeText("p", "", words.postStart + " ");
  start.append(seeMore);
  const post = makeText("div", "phone-post", "");
  post.append(
    makeText("p", "phone-board", words.board),
    makeText("p", "", words.postedBy),
    start
  );

  // The notifications cover the screenshot while they are open.
  const list = makeText("div", "phone-list", "");
  list.hidden = true;
  words.notifications.forEach(function (notification) {
    const button = makeText("button", "phone-notification", "");
    button.type = "button";
    // The spaces keep the words apart when read aloud.
    button.append(
      makeText("span", "phone-app", notification.app), " ",
      makeText("span", "phone-time", notification.time), " ",
      makeText("span", "phone-text", notification.text)
    );
    onPress(button, function () {
      if (notification.right) {
        showFullPost();
      } else {
        parts.message.textContent = words.wrong;
      }
    });
    list.append(button);
  });

  const listButton = makeText("button", "phone-list-button", words.listButton);
  listButton.type = "button";
  listButton.setAttribute("aria-expanded", "false");
  onPress(listButton, function () {
    list.hidden = !list.hidden;
    post.hidden = !list.hidden;
    listButton.setAttribute("aria-expanded", String(!list.hidden));
    parts.message.textContent = "";
    // A double click must not open the list and close it again.
    pauseButtons();
  });

  function showFullPost() {
    list.hidden = true;
    listButton.hidden = true;
    post.replaceChildren(
      makeText("p", "", words.fullPost),
      makeText("p", "phone-rest", words.fullPostRest)
    );
    post.hidden = false;
    parts.solve(words.result);
  }

  // Screen readers read the whole post when it opens.
  const screen = makeText("div", "phone", "");
  screen.setAttribute("aria-live", "polite");
  screen.append(listButton, post, list);
  parts.play.classList.add("phone-play");
  parts.play.append(screen);
};
