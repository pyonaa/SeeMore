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

// The second click of a double click does not count. So if the player presses the same thing
// twice in a row, the second press only counts after a short time.
let lastPressed = null;
let readyAt = 0;
function rest(element) {
  lastPressed = element;
  readyAt = performance.now() + PAUSE_AFTER_NEW_WORDS;
}
function onTap(element, whatToDo) {
  onPress(element, function (event) {
    if (element !== lastPressed || event.timeStamp >= readyAt) {
      rest(element);
      whatToDo();
    }
  });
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
  // True after the player hits every note once. Then Continue stays, even if they play again.
  let hasWon = false;

  // Only half of the notes are for the player. Mika plays the others.
  const total = RHYTHMS[part].length * tune.notes.length;

  function showScore() {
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
        // The player missed this one. The tune goes on, and they can play it again after.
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
      hasWon = hasWon || hits === total;
      if (hasWon) {
        parts.solve(tune.done);
      } else {
        // Some notes were missed, so the player plays the tune again.
        parts.message.textContent = words.missed.replace("{total}", total);
        playButton.focus({ preventScroll: true });
      }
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

  // The camera screen: its name and the time, the picture, then the buttons.
  const time = makeText("span", "footage-time", "");
  const count = makeText("span", "footage-count", "");
  count.setAttribute("aria-live", "polite");

  const picture = makeText("div", "footage-picture", "");
  const view = makeText("div", "footage-view", "");
  view.append(picture);

  const earlier = makeText("button", "footage-button is-earlier", words.earlier);
  const later = makeText("button", "footage-button is-later", words.later);

  // The small picture in the list of cameras. It is only for looks.
  const small = makeText("div", "footage-small", "");

  // The question, the help line, the message and Continue share one box.
  const objective = makeText("div", "footage-objective", "");
  objective.append(question, parts.help, parts.message.parentElement);

  // Puts a person's button on top of that person in the picture. style.css uses these numbers.
  function moveTo(element, spot) {
    element.style.setProperty("--x", spot.x);
    element.style.setProperty("--y", spot.y);
    element.style.setProperty("--w", spot.w);
    element.style.setProperty("--h", spot.h);
  }

  // The people are drawn in the picture. These are see-through buttons on top of them.
  const people = {};
  Object.keys(words.spots).forEach(function (id) {
    const person = makeText("button", "footage-person", "");
    person.type = "button";
    person.dataset.character = id;
    person.append(
      makeText("span", "footage-mark", words.mark),
      makeText("span", "footage-name", names[id])
    );
    onPress(person, function () {
      tapPerson(id);
    });
    people[id] = person;
    picture.append(person);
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
    // style.css shows the picture with this number.
    picture.dataset.picture = shown + 1;
    small.dataset.picture = shown + 1;

    Object.keys(people).forEach(function (id) {
      const person = people[id];
      const moved = still.moved ? still.moved[id] : undefined;
      const hasIt = shown >= whenGets(id);
      const getsIt = still.gets === id;

      moveTo(person, moved || words.spots[id]);
      person.dataset.nextTo = moved && moved.nextTo ? moved.nextTo : "";
      person.classList.toggle("gets-screenshot", getsIt);

      // Tells screen readers the same things that the picture shows.
      const label = [names[id], getsIt ? words.labels.gets : hasIt ? words.labels.has : words.labels.none];
      if (moved) {
        label.push(moved.nextTo ? words.labels.nextTo.replace("{name}", names[moved.nextTo]) : words.labels.walking);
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

  // After the first press, the messages take the place of the help line.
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

    showPath();
  }

  // Shows each line of the path in its own box: a round picture and a name for each person.
  function showPath() {
    path.replaceChildren();
    pathLines.forEach(function (line) {
      const row = makeText("p", "footage-line", "");
      line.forEach(function (id, position) {
        if (position > 0) {
          row.append(makeText("span", "footage-arrow", words.arrow));
        }
        const person = makeText("span", "footage-step", "");
        const token = makeToken(id);
        // The name is right below, so screen readers can skip the picture.
        token.setAttribute("aria-hidden", "true");
        person.append(token, makeText("span", "", names[id]));
        row.append(person);
      });
      path.append(row);
    });

    // There are always two boxes. They wait empty until the player finds something.
    while (path.children.length < 2) {
      path.append(makeText("p", "footage-line", ""));
    }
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
  parts.play.append(
    parts.heading, makeText("span", "footage-camera", words.camera), time,
    objective, small, view, earlier, count, later, path
  );
  document.addEventListener("keydown", pressKey);
  showPicture();
  showQuestion();
  showPath();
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


// ---------- Drawings for the storyboard ----------

// These are simple shapes for now. To use real pictures later, change them here.
// "INK" is the dark outline that most shapes have.
const INK = 'stroke="#3a1826" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

const DRAWINGS = {
  // The places are 160 wide and 120 high.
  places: {
    faculty: `<path d="M0 0h160v88h-160z" fill="#f2c59a"/><path d="M0 88h160v32h-160z" fill="#c98a6a"/>
      <path d="M112 22h36v66h-36z" fill="#a8623f" ${INK}/><path d="M14 16h50v26h-50z" fill="#fff" ${INK}/>
      <path d="M22 25h32M22 33h22" stroke="#3a1826" stroke-width="2"/><path d="M72 74h34v14h-34z" fill="#8a4b3a" ${INK}/>`,
    library: `<path d="M0 0h160v120h-160z" fill="#ffe08a"/><path d="M8 8h144v36h-144z" fill="#8a4b3a" ${INK}/>
      <path d="M15 13h10v29h-10zM100 16h10v26h-10z" fill="#f2807a" ${INK}/><path d="M32 16h10v26h-10zM117 13h10v29h-10z" fill="#7db4f5" ${INK}/>
      <path d="M49 19h10v23h-10zM134 16h10v26h-10z" fill="#ffd95a" ${INK}/><path d="M66 13h10v29h-10z" fill="#7ed493" ${INK}/>
      <path d="M83 19h10v23h-10z" fill="#c0ecdf" ${INK}/><path d="M18 104h124v10h-124z" fill="#a8623f" ${INK}/>`,
    computer: `<path d="M0 0h160v120h-160z" fill="#b9b3e0"/><path d="M26 10h108v82h-108zM66 92h28v10h-28zM50 104h60" fill="#fff" ${INK}/>
      <path d="M26 10h108v11h-108z" fill="#7db4f5" ${INK}/>`,
    homes: `<path d="M0 0h54v120h-54z" fill="#ffd0dc"/><path d="M54 0h53v120h-53z" fill="#c0ecdf"/>
      <path d="M107 0h53v120h-53z" fill="#c2dcff"/><path d="M54 0v120M107 0v120" ${INK}/>`,
    shop: `<path d="M0 0h160v120h-160z" fill="#c0ecdf"/><path d="M0 96h160v24h-160z" fill="#5dcaa5"/>
      <path d="M20 8h70v17h-70z" fill="#fff" ${INK}/><path d="M28 17h54" stroke="#3a1826" stroke-width="4" stroke-dasharray="7 4"/>
      <path d="M88 58h64v38h-64z" fill="#d1d1d1" ${INK}/><path d="M98 40h44v18h-44z" fill="#fff" ${INK}/>
      <circle cx="142" cy="68" r="3" fill="#7ed493" ${INK}/>`
  },

  // Extra things that show when a picture is finished.
  finished: {
    shop: `<g fill="#fff" ${INK}><path d="M94 88l20 4-5 22-20-4zM116 90h20v23h-20zM136 88l18-5 6 21-18 5z"/></g>`
  },

  // The things that move are 48 wide and 76 high.
  things: {
    answers: `<g fill="#fff" ${INK}><path d="M-14-6h28v38h-28z"/><path d="M-7 4h14M-7 12h14M-7 20h9" stroke-width="2.5"/></g>`,
    library: `<g fill="#fff" ${INK}><path d="M-18 2l24-8 10 34-24 8z"/><path d="M-14-6h28v38h-28z"/><path d="M-7 4h14M-7 12h14M-7 20h9" stroke-width="2.5"/></g>`,
    log: `<path d="M-20 0h14l5 6h21v28h-40z" fill="#ffc23d" ${INK}/><path d="M-7 16h14v12h-14zM-4 16v-5q4-6 8 0v5" fill="#fff" ${INK}/>`,
    // The same folder with its lock open.
    logOpen: `<path d="M-20 0h14l5 6h21v28h-40z" fill="#ffc23d" ${INK}/><path d="M-7 16h14v12h-14zM-4 16v-7q5-8 11-3" fill="#fff" ${INK}/>`,
    // A phone that shows the folder.
    phone: `<path d="M9 22h12v19h-12z" fill="#fff" ${INK}/><path d="M12 29h6v5h-6z" fill="#ffc23d"/>`,
    // The mask and the smile fit on Mika's token, which is 44 wide and 44 high.
    sneaky: `<path d="M7 18h30v11h-30z" fill="#3a1826"/><path d="M12 24l7 1M32 24l-7 1" stroke="#fff" stroke-width="3"/>
      <path d="M14 30h17v5h-17z" fill="#ffd0a5"/><path d="M15 31q8 5 15-2" fill="none" stroke="#3a1826" stroke-width="2.5"/>`
  },

  // The color of each person's clothes. Their heads are the round tokens.
  // The classmate has no picture, so that one gets a plain gray face.
  people: {
    mika: "#c0ecdf",
    iris: "#ffd0dc",
    villanueva: "#cecbf6",
    lim: "#c2dcff",
    ocampo: "#c0dd97",
    copy: "#fac775"
  },

  // Where things stand in a place, from 0 on the left to 100 on the right. If not here, it is 50.
  spots: {
    homes: [17, 50, 83],
    shop: [26]
  }
};

// Puts one drawing on the page. Screen readers skip it, because the words say the same.
function makeDrawing(className, area, shapes) {
  const element = makeText("span", className, "");
  element.setAttribute("aria-hidden", "true");
  element.innerHTML = `<svg viewBox="${area}" preserveAspectRatio="xMidYMax slice">${shapes}</svg>`;
  return element;
}

// Draws a person or a thing. "look" can be "sneaky", "phone" or "open".
function drawThing(id, look) {
  const clothes = DRAWINGS.people[id];
  let shapes = DRAWINGS.things[look === "open" ? id + "Open" : id];
  if (clothes) {
    const head = id === "copy"
      ? `<circle cx="22" cy="22" r="20" fill="#b9b4b6" ${INK}/>`
      : `<image href="images/${id}-chat.png" width="44" height="44"/>`;
    shapes = `<path d="M-14 48v-26q14-11 28 0v26z" fill="${clothes}" ${INK}/>
      <g transform="translate(-20 -25) scale(0.91)">${head}${look === "sneaky" ? DRAWINGS.things.sneaky : ""}</g>
      ${look === "phone" ? DRAWINGS.things.phone : ""}`;
  }
  return makeDrawing("story-drawing", "-24 -26 48 76", shapes);
}


// ---------- Storyboard ----------

// How far a finger or the mouse moves before a press becomes a drag.
const DRAG_DISTANCE = 8;

// Both parts use this board. It has the pictures, the pieces, and all the ways to move them.
// "onDrop" runs when a piece is put in a picture. It gets the piece, the picture,
// and the picture it came from. That last one is empty for a piece from the tray.
function makeStoryboard(parts, words, onDrop) {
  const labels = STORY.minigames.storyboard.labels;
  const board = {
    area: makeText("div", "story-pictures", ""),
    tray: makeText("div", "story-tray", ""),
    pieces: {},
    // Which pieces are in each picture.
    inside: [],
    picked: null,
    // Part 1 and part 2 can change these.
    onPick: function () {},
    onTakeOut: null,
    onTapPicture: null
  };
  const pictures = [];

  function nameOf(id) {
    return words.pieces.find(function (piece) {
      return piece.id === id;
    }).name;
  }

  // Picks up a piece. With null, the player puts down what they were holding.
  board.pick = function (id) {
    board.picked = id;
    Object.keys(board.pieces).forEach(function (other) {
      board.pieces[other].setAttribute("aria-pressed", String(other === id));
    });
    board.area.classList.toggle("is-ready", id !== null);
    board.onPick(id);
  };

  // Draws one picture again. "view" says what it looks like now:
  // "caption" is the words under it, "looks" says how a piece looks in it,
  // and "isSketch" and "isFinished" are for part 2.
  board.draw = function (number, view) {
    const picture = pictures[number];
    const place = words.pictures[number].place;
    const ids = board.inside[number];

    picture.scene.replaceChildren(makeDrawing("story-place", "0 0 160 120",
      DRAWINGS.places[place] + (view.isFinished && DRAWINGS.finished[place] || "")));
    picture.element.classList.toggle("is-sketch", Boolean(view.isSketch));
    if (picture.caption.textContent !== view.caption) {
      picture.caption.textContent = view.caption;
    }

    ids.forEach(function (id, position) {
      // In part 1, a piece inside a picture is a button that takes it out again.
      const thing = makeText(board.onTakeOut ? "button" : "span", "story-thing", "");
      const spots = view.spots || DRAWINGS.spots[place] || [50];
      thing.style.left = spots[position] + "%";
      thing.classList.toggle("is-new", id === view.newPiece);
      thing.append(drawThing(id, view.looks && view.looks[id]));
      if (board.onTakeOut) {
        thing.type = "button";
        thing.setAttribute("aria-label", labels.inPicture.replace("{name}", nameOf(id)).replace("{number}", number + 1));
        // The second click of a double click can land here. It must not take the piece out.
        const canTakeOutAt = performance.now() + PAUSE_AFTER_NEW_WORDS;
        onTap(thing, function () {
          if (board.picked) {
            onDrop(board.picked, number);
          } else if (performance.now() >= canTakeOutAt) {
            // The piece is about to go away, so the keyboard moves to its picture.
            picture.spot.focus({ preventScroll: true });
            board.onTakeOut(id, number);
          }
        });
        allowDragging(thing, id, number);
      }
      picture.scene.append(thing);
    });

    // Screen readers say the number, the caption, and who is in the picture.
    const label = [labels.picture.replace("{number}", number + 1), view.caption.replace(/\.$/, "") || labels.empty];
    picture.spot.setAttribute("aria-label", label.concat(ids.map(nameOf)).join(". "));
  };

  // A small shake says no. With "reduce motion" on, only the message shows.
  board.shake = function (number) {
    const element = pictures[number].element;
    element.classList.remove("is-wrong");
    // Asking for the width makes the browser notice the change, so the shake can start again.
    void element.offsetWidth;
    element.classList.add("is-wrong");
  };

  // The picture falls off the page. Only its empty space stays.
  board.dropPicture = function (number) {
    pictures[number].element.classList.add("is-falling");
    pictures[number].spot.disabled = true;
    pictures[number].element.parentNode.classList.add("is-empty");
  };

  board.focusPicture = function (number) {
    pictures[number].spot.focus({ preventScroll: true });
  };

  // Finds the picture under the finger or the mouse. Gives -1 if there is none.
  function pictureUnder(event) {
    const under = document.elementFromPoint(event.clientX, event.clientY);
    return pictures.findIndex(function (picture) {
      return picture.element.contains(under);
    });
  }

  function lightUp(number) {
    pictures.forEach(function (picture, position) {
      picture.element.classList.toggle("is-over", position === number);
    });
  }

  // Lets the player drag a piece. A short press does nothing here, so it still works as a tap.
  function allowDragging(element, id, from) {
    let isDown = false;
    let startX = 0;
    let startY = 0;
    // The copy of the piece that follows the finger. It is empty (null) until the drag starts.
    let copy = null;

    element.addEventListener("pointerdown", function (event) {
      if (event.isPrimary && event.button === 0) {
        isDown = true;
        startX = event.clientX;
        startY = event.clientY;
        // Keeps following the finger, even outside the piece.
        element.setPointerCapture(event.pointerId);
      }
    });

    element.addEventListener("pointermove", function (event) {
      if (!isDown || !event.isPrimary) {
        return;
      }
      if (!copy) {
        if (Math.hypot(event.clientX - startX, event.clientY - startY) < DRAG_DISTANCE) {
          return;
        }
        copy = drawThing(id);
        copy.classList.add("story-copy");
        parts.play.append(copy);
        element.classList.add("is-lifted");
        board.pick(id);
      }
      copy.style.left = event.clientX + "px";
      copy.style.top = event.clientY + "px";
      lightUp(pictureUnder(event));
    });

    // Tells the browser that a drag is not a scroll. Without this, a fast drag with a finger
    // makes some browsers ignore the next tap.
    element.addEventListener("touchmove", function (event) {
      if (copy) {
        event.preventDefault();
      }
    }, { passive: false });

    function finish(event) {
      if (!event.isPrimary) {
        return;
      }
      isDown = false;
      if (!copy) {
        return;
      }
      copy.remove();
      copy = null;
      element.classList.remove("is-lifted");
      lightUp(-1);
      // The browser also counts the end of a drag as a click. This makes the piece ignore it.
      rest(element);

      const number = event.type === "pointerup" ? pictureUnder(event) : -1;
      if (number === -1) {
        board.pick(null);
      } else {
        onDrop(id, number, from);
      }
    }
    element.addEventListener("pointerup", finish);
    element.addEventListener("pointercancel", finish);
  }

  words.pictures.forEach(function (picture, number) {
    // The spot is a button as big as the picture. Everything else is drawn on top of it.
    const spot = makeText("button", "story-spot", "");
    spot.type = "button";
    onTap(spot, function () {
      if (board.picked) {
        onDrop(board.picked, number);
      } else if (board.onTapPicture) {
        board.onTapPicture(number);
      }
    });
    const scene = makeText("div", "story-scene", "");
    const caption = makeText("p", "story-caption", "");
    caption.setAttribute("aria-live", "polite");

    const element = makeText("div", "story-picture", "");
    element.append(spot, scene, caption);
    const space = makeText("div", "story-space", "");
    space.append(element);
    board.area.append(space);
    board.inside.push([]);
    pictures.push({ element: element, spot: spot, scene: scene, caption: caption });
  });

  words.pieces.forEach(function (piece) {
    const button = makeText("button", "story-piece", "");
    button.type = "button";
    button.dataset.piece = piece.id;
    button.setAttribute("aria-pressed", "false");
    button.append(drawThing(piece.id), makeText("span", "story-name", piece.name));
    onTap(button, function () {
      board.pick(board.picked === piece.id ? null : piece.id);
    });
    allowDragging(button, piece.id);
    board.pieces[piece.id] = button;
    board.tray.append(button);
  });

  parts.play.classList.add("story");
  parts.play.append(board.area, board.tray);
  return board;
}

MINIGAMES.storyboard = function (box, whenDone, part) {
  const words = STORY.minigames.storyboard.parts[part];
  if (part === 1) {
    buildRumor(box, whenDone, words);
  } else {
    buildTruth(box, whenDone, words);
  }
};

// Part 1: the player builds the story everyone believes, then finds the picture with no proof.
function buildRumor(box, whenDone, words) {
  const parts = makePanelParts(box, words.heading, words.help, findNoProof);
  const board = makeStoryboard(parts, words, drop);
  parts.play.classList.add("is-rumor");

  // What is in a picture: "mika", "answers", "both", or nothing.
  function whatIsIn(number) {
    const ids = board.inside[number];
    return ids.length === 2 ? "both" : ids[0];
  }

  function draw(number, newPiece) {
    const inside = whatIsIn(number);
    const isThief = inside === "both" && words.pictures[number].place === "faculty";
    board.draw(number, {
      caption: words.pictures[number].captions[inside] || "",
      spots: inside === "both" ? [27, 73] : [50],
      looks: isThief ? { mika: "sneaky" } : {},
      newPiece: newPiece
    });
  }

  function takeOut(id, number) {
    board.inside[number] = board.inside[number].filter(function (other) {
      return other !== id;
    });
    draw(number);
  }

  function drop(id, number, from) {
    // A piece from another picture moves. A piece from the tray can be used again.
    if (from !== undefined && from !== number) {
      takeOut(id, from);
    }
    board.pick(null);
    if (!board.inside[number].includes(id)) {
      board.inside[number].push(id);
      // Mika always stands on the left.
      board.inside[number].sort().reverse();
      draw(number, id);
    }
    board.focusPicture(number);
    checkStory();
  }

  function checkStory() {
    const isFull = words.pictures.every(function (picture, number) {
      return whatIsIn(number);
    });
    const isRight = words.pictures.every(function (picture, number) {
      return whatIsIn(number) === picture.right;
    });
    if (isRight) {
      lockPictures();
      parts.solve(words.right);
    } else {
      parts.message.textContent = isFull ? words.wrong : "";
    }
  }

  // The story is done, so nothing can move any more.
  function lockPictures() {
    board.onTakeOut = null;
    board.tray.hidden = true;
    words.pictures.forEach(function (picture, number) {
      draw(number);
    });
  }

  // The same pictures stay, with a new heading and a new question.
  function findNoProof() {
    const find = words.find;
    const findParts = makePanelParts(box, find.heading, find.help, whenDone);
    findParts.play.classList.add("story", "is-rumor");
    findParts.play.append(board.area);
    pauseButtons();
    box.focus({ preventScroll: true });

    board.onTapPicture = function (number) {
      if (number !== find.answer - 1) {
        findParts.message.textContent = find.wrong;
        board.shake(number);
        return;
      }
      board.onTapPicture = null;
      board.dropPicture(number);
      findParts.solve(find.right);
    };
  }

  board.onTakeOut = function (id, number) {
    takeOut(id, number);
    checkStory();
  };
  board.onPick = function (id) {
    if (id) {
      parts.message.textContent = "";
    }
  };
  words.pictures.forEach(function (picture, number) {
    draw(number);
  });
}

// Part 2: the player moves people and things to where their records put them.
function buildTruth(box, whenDone, words) {
  // The first Continue shows one more message. The second one closes the game.
  let afterContinue = showLastMessage;
  const parts = makePanelParts(box, words.heading, words.help, function () {
    afterContinue();
  });
  const board = makeStoryboard(parts, words, drop);
  parts.play.classList.add("is-truth");

  const record = makeText("p", "story-record", words.pickUp);
  record.setAttribute("aria-live", "polite");
  parts.message.before(record);
  parts.message.parentNode.classList.add("has-record");

  function findPiece(id) {
    return words.pieces.find(function (piece) {
      return piece.id === id;
    });
  }

  function isFinished(number) {
    return board.inside[number].length === words.pictures[number].needs.length;
  }

  function draw(number, newPiece) {
    const picture = words.pictures[number];
    const looks = { log: "open" };
    if (picture.place === "homes") {
      picture.needs.forEach(function (id) {
        looks[id] = "phone";
      });
    }
    board.draw(number, {
      caption: isFinished(number) ? picture.done : picture.start,
      isSketch: !isFinished(number),
      isFinished: isFinished(number),
      looks: looks,
      newPiece: newPiece
    });
  }

  function drop(id, number) {
    const piece = findPiece(id);
    if (!words.pictures[number].needs.includes(id)) {
      // The piece goes back, but the player still holds it and can try another picture.
      parts.message.textContent = piece.wrong || words.wrong;
      board.shake(number);
      return;
    }

    board.inside[number].push(id);
    board.pick(null);
    board.pieces[id].hidden = true;
    draw(number, id);
    board.focusPicture(number);

    const isAllDone = words.pictures.every(function (picture, position) {
      return isFinished(position);
    });
    if (isAllDone) {
      board.tray.hidden = true;
      record.hidden = true;
      parts.solve(words.oneLeft);
    }
  }

  function showLastMessage() {
    afterContinue = whenDone;
    parts.solve(words.right);
  }

  board.onPick = function (id) {
    // On a small screen, the help line makes room after the first press.
    parts.help.classList.add("is-used");
    parts.message.textContent = "";
    if (id) {
      const piece = findPiece(id);
      record.textContent = [piece.madeBy, piece.time, piece.record].filter(Boolean).join(". ");
    }
  };
  words.pictures.forEach(function (picture, number) {
    draw(number);
  });
}


// ---------- Who wrote the post? ----------

MINIGAMES.clues = function (box, whenDone) {
  const words = STORY.minigames.clues;
  const parts = makePanelParts(box, words.heading, words.help, whenDone);
  let failedTries = 0;

  function makeButton(text, whatToDo) {
    const button = makeText("button", "clue-button", text);
    button.type = "button";
    onPress(button, whatToDo);
    return button;
  }
  const checkButton = makeButton(words.checkButton, checkClues);
  const hintButton = makeButton(words.hintButton, function () {
    parts.message.textContent = words.hint;
  });
  const skipButton = makeButton(words.skipButton, function () {
    finish(words.skipped);
  });
  checkButton.disabled = true;
  hintButton.hidden = true;
  skipButton.hidden = true;

  // Each press switches a clue on or off.
  const clues = words.list.map(function (clue) {
    const button = makeText("button", "clue", clue.text);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    onTap(button, function () {
      button.setAttribute("aria-pressed", String(!isOn(button)));
      updateButtons();
    });
    return button;
  });

  function isOn(button) {
    return button.getAttribute("aria-pressed") === "true";
  }

  // With three clues on, the others lock and the check button unlocks.
  function updateButtons() {
    const threeAreOn = clues.filter(isOn).length === 3;
    clues.forEach(function (button) {
      button.disabled = threeAreOn && !isOn(button);
    });
    checkButton.disabled = !threeAreOn;
  }

  function checkClues() {
    // Count the clues that are on and right. Only right clues have a "why".
    const rightCount = clues.filter(function (button, position) {
      return isOn(button) && words.list[position].why;
    }).length;

    if (rightCount === 3) {
      finish(words.solved);
      return;
    }
    parts.message.textContent = rightCount === 2 ? words.close : words.notClose;
    parts.help.classList.add("is-used");

    // The check button stays locked until a clue changes.
    checkButton.disabled = true;
    failedTries = failedTries + 1;
    if (failedTries === 2) {
      hintButton.hidden = false;
      skipButton.hidden = false;
    }
    // New buttons can move under the mouse, so a double click must not press them.
    pauseButtons();
    box.focus({ preventScroll: true });
  }

  // Leaves only the three right clues, each with its explanation.
  function finish(message) {
    parts.help.textContent = "";
    parts.play.replaceChildren();
    parts.play.scrollTop = 0;
    words.list.forEach(function (clue) {
      if (clue.why) {
        const card = makeText("div", "clue-answer", "");
        card.append(makeText("p", "clue-text", clue.text), makeText("p", "", clue.why));
        parts.play.append(card);
      }
    });
    buttons.remove();
    parts.solve(message);
  }

  const buttons = makeText("div", "clue-buttons", "");
  buttons.append(hintButton, skipButton, checkButton);
  parts.message.after(buttons);
  parts.message.parentNode.classList.add("has-clue-buttons");
  parts.play.classList.add("clues");
  parts.play.append(...clues);
};


// ---------- The two last questions ----------

MINIGAMES.questions = function (box, whenDone) {
  const words = STORY.minigames.questions;
  const parts = makePanelParts(box, "", "", whenDone);
  parts.play.classList.add("notebook");
  // Screen readers read the new question and the last line.
  parts.heading.setAttribute("aria-live", "polite");
  parts.play.setAttribute("aria-live", "polite");

  function showQuestion(number) {
    const question = words.list[number];
    parts.heading.textContent = question.ask;
    parts.message.textContent = "";
    parts.play.replaceChildren();

    question.choices.forEach(function (choice) {
      const button = makeText("button", "notebook-choice", choice.text);
      button.type = "button";
      onPress(button, function () {
        if (!choice.right) {
          parts.message.textContent = question.ifWrong;
        } else if (number + 1 < words.list.length) {
          showQuestion(number + 1);
          pauseButtons();
          box.focus({ preventScroll: true });
        } else {
          parts.heading.textContent = "";
          parts.play.replaceChildren(makeText("p", "notebook-note", words.after));
          parts.solve("");
        }
      });
      parts.play.append(button);
    });
  }

  showQuestion(0);
};
