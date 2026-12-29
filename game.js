// This file runs the game. The words it shows come from story.js.
//
// The player walks between places with Remi, talks to people, and follows the goals.
// The order of the story is in the STOPS list in story.js.

// ---------- Numbers that are easy to change ----------

// Where things are in each place. 0 is the left edge, and 100 is the right edge.
// "doors" can be opened. "scenery" is only drawn, until it is the goal.
// The hallway has three parts, joined side by side. Keep its doors in order, from left to right.
const PLACES = {
  hallway: {
    parts: {
      1: { doors: { classroom: 63 } },
      2: { doors: { computer: 56, security: 88 } },
      3: { doors: { faculty: 83 }, scenery: { logbook: 67 } }
    }
  },
  classroom: { doors: { hallway: 6 } },
  computer: { doors: { hallway: 6 } },
  security: { doors: { hallway: 6 } },
  faculty: { doors: { hallway: 6 } }
};

// How far the player can walk to the left and to the right.
const LEFT_END = 6;
const RIGHT_END = 94;

// How far someone walks in one second.
const WALK_SPEED = 26;

// The space between two people who stand next to each other.
const SPACE_BETWEEN = 9;

// Buttons ignore presses for this long after new words appear (in thousandths of a second).
// This way, a double click never skips a line.
const PAUSE_AFTER_NEW_WORDS = 500;

// What is on the evidence scale at each stage.
// "outside" is the "?" token, and "log" is the computer's access log.
const SCALE_STAGES = {
  0: { left: [], right: [], tilt: "level" },
  1: { left: ["bea", "kyla", "trish", "paolo", "jun"], right: [], tilt: "far-left" },
  2: { left: ["outside"], right: [], tilt: "left" },
  3: { left: ["outside"], right: [], tilt: "level", leftIsFaded: true },
  4: { left: ["outside"], right: ["log", "iris", "villanueva", "ocampo", "lim"], tilt: "right", leftIsFaded: true },
  5: { left: ["remi"], right: ["log", "iris", "villanueva", "ocampo", "lim"], tilt: "right" }
};

// How high each note sounds. A bigger number is a higher sound.
const NOTE_SOUNDS = { 1: 262, 2: 294, 3: 330, 4: 392 };

// The player's progress. "stop" is the position in the STOPS list. The first one is 0.
// "part" is the part of the hallway, and it is empty (null) in the other rooms.
// "notes" are the notes saved in the notebook.
const progress = { stop: 0, place: "hallway", part: 1, notes: [], scale: 0 };


// ---------- Small helpers ----------

// A short way to get something from the page by its id.
function find(id) {
  return document.getElementById(id);
}

// Hides every screen, then shows only the one we want.
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(function (screen) {
    screen.hidden = screen.id !== id;
  });

  // Start at the top of the new screen, and move the keyboard there too.
  window.scrollTo(0, 0);
  find(id).focus();
}

// Use this when the button that was just pressed gets locked or hidden.
// It keeps the keyboard on the current screen without moving the page.
function keepKeyboardOn(screenId) {
  find(screenId).focus({ preventScroll: true });
}

// Makes one piece of text for the page, such as a name or a time.
function makeText(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

// The time when buttons start working again.
let buttonsReadyAt = 0;

function pauseButtons() {
  buttonsReadyAt = performance.now() + PAUSE_AFTER_NEW_WORDS;
}

// Runs "whatToDo" when something is clicked or tapped, but not right after new words appear.
// Buttons also do this when the player presses Enter or the space bar.
function onPress(element, whatToDo) {
  element.addEventListener("click", function (event) {
    // "timeStamp" is when the press really happened, even if a slow phone notices it late.
    if (event.timeStamp >= buttonsReadyAt) {
      whatToDo(event);
    }
  });
}

// Holding down Enter counts as one press, so it cannot skip lines either.
document.addEventListener("keydown", function (event) {
  if (event.repeat && event.key === "Enter") {
    event.preventDefault();
  }
});

// The part of the story the player is in now.
function currentStop() {
  return STOPS[progress.stop];
}


// ---------- People in the room ----------

// Makes one person. Until there is art, style rules draw a plain box.
// The player has no name, so no name shows above them.
function makePerson(id) {
  const element = document.createElement("div");
  element.className = "person";
  element.dataset.character = id;
  if (STORY.characters[id]) {
    element.append(makeText("span", "person-name", STORY.characters[id]));
  }
  element.append(makeText("div", "person-picture", ""));
  return element;
}

// The two people who walk. "x" is where they are, from 0 to 100.
// "facing" is 1 for right and -1 for left.
const player = { x: 31, facing: 1, element: makePerson("player") };
const remi = { x: 22, facing: 1, element: makePerson("remi") };

// Where the player is walking to, and what to do on arrival.
// Both are empty (null) when the player is not going anywhere.
let walkTarget = null;
let whenThere = null;

// -1 while the left arrow key is held down, 1 for the right one, and 0 for none.
let arrowDirection = 0;

// True while someone is talking, or a choice or the panel is open. The player cannot walk then.
let talking = false;

// Keeps a position inside the room.
function keepInside(x) {
  return Math.min(RIGHT_END, Math.max(LEFT_END, x));
}

function walkTo(x, whatToDoThere) {
  walkTarget = keepInside(x);
  whenThere = whatToDoThere;
}

// Moves one person toward a spot, without going past it.
function moveToward(person, spot, distance) {
  const wayLeft = spot - person.x;
  if (wayLeft !== 0) {
    person.facing = Math.sign(wayLeft);
    person.x = Math.abs(wayLeft) <= distance ? spot : person.x + person.facing * distance;
  }
}

function movePlayer(distance) {
  if (talking) {
    return;
  }
  if (arrowDirection !== 0) {
    moveToward(player, keepInside(player.x + arrowDirection * distance), distance);
  } else if (walkTarget !== null) {
    moveToward(player, walkTarget, distance);

    if (player.x === walkTarget) {
      const whatToDo = whenThere;
      walkTarget = null;
      whenThere = null;
      if (whatToDo) {
        whatToDo();
      }
    }
  }
  checkEdge();
}

// In the hallway, reaching the left or right edge goes to the next part, if there is one.
// The other rooms have no parts, so nothing happens at their edges.
function checkEdge() {
  const step = { [LEFT_END]: -1, [RIGHT_END]: 1 }[player.x];
  const nextPart = progress.part + step;
  if (!step || progress.place !== "hallway" || !PLACES.hallway.parts[nextPart]) {
    return;
  }

  find("controls").hidden = true;
  enterPlace("hallway", nextPart);

  // Come in at the other edge, facing the same way, with Remi just behind.
  remi.x = step === 1 ? LEFT_END : RIGHT_END;
  player.x = remi.x + step * SPACE_BETWEEN;
  player.facing = step;
  remi.facing = step;
}

// Remi follows a short distance behind the player.
function moveRemi(distance, playerIsWalking) {
  const space = Math.abs(player.x - remi.x);

  if (space > SPACE_BETWEEN) {
    // Too far away, so catch up on the same side.
    moveToward(remi, player.x + Math.sign(remi.x - player.x) * SPACE_BETWEEN, distance);
  } else if (!playerIsWalking && (talking || space < SPACE_BETWEEN - 3)) {
    // The player stopped, so stand behind them. If there is a wall, stand in front.
    const behind = player.x - player.facing * SPACE_BETWEEN;
    const isInside = behind === keepInside(behind);
    moveToward(remi, isInside ? behind : player.x + player.facing * SPACE_BETWEEN, distance);
  }
}

// Shows a person at their new spot.
// style.css can use "is-walking" and "faces-left" to change the picture.
function drawWalker(person, isWalking) {
  person.element.style.left = person.x + "%";
  person.element.classList.toggle("is-walking", isWalking);
  person.element.classList.toggle("faces-left", person.facing === -1);
}

let lastTime = 0;

// This runs many times each second, just before the screen is drawn again.
// It measures the time that passed, so walking is the same speed on every device.
function everyFrame(time) {
  const seconds = Math.min((time - lastTime) / 1000, 0.1);
  const distance = WALK_SPEED * seconds;
  lastTime = time;

  const playerWasAt = player.x;
  movePlayer(distance);
  const playerIsWalking = player.x !== playerWasAt;

  const remiWasAt = remi.x;
  moveRemi(distance, playerIsWalking);

  drawWalker(player, playerIsWalking);
  drawWalker(remi, remi.x !== remiWasAt);
  requestAnimationFrame(everyFrame);
}

// Clicking or tapping the room walks there.
onPress(find("room"), function (event) {
  if (!talking) {
    const area = find("room").getBoundingClientRect();
    walkTo((event.clientX - area.left) / area.width * 100, null);
  }
});

document.addEventListener("keydown", function (event) {
  const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

  // Alt and an arrow key is how some browsers go back, so leave that alone.
  if (!direction || event.altKey || event.ctrlKey || event.metaKey || find("screen-game").hidden || talking) {
    return;
  }
  event.preventDefault();
  arrowDirection = direction;

  // The arrow keys take over from a click.
  walkTarget = null;
  whenThere = null;
});

document.addEventListener("keyup", function (event) {
  if (event.key === (arrowDirection === -1 ? "ArrowLeft" : "ArrowRight")) {
    arrowDirection = 0;
  }
});

// Stop walking if the player switches to another window while holding a key.
window.addEventListener("blur", function () {
  arrowDirection = 0;
});


// ---------- Places, doors and action buttons ----------

// True after "onEnter" has happened for the current stop.
let hasEntered = false;

// Adds one thing to the room, at its spot.
function addToRoom(element, x) {
  element.style.left = x + "%";
  find("room").append(element);
}

// Adds an action button for a person, a thing or a door. Tapping the picture does the same thing.
function addAction(label, picture, whatToDo) {
  const button = makeText("button", "action-button", label);
  button.type = "button";
  onPress(button, whatToDo);
  find("action-buttons").append(button);

  onPress(picture, function (event) {
    // Without this, the room would also notice the tap and walk to that spot.
    event.stopPropagation();
    if (!talking) {
      whatToDo();
    }
  });
}

// "people" says where everyone in this place stands.
function addPerson(id, people) {
  const x = people[id];
  const person = makePerson(id);
  addToRoom(person, x);

  addAction(STORY.shared.talkTo.replace("{name}", STORY.characters[id]), person, function () {
    // Stand on the side the player is already on, then turn to the person.
    // If someone else is standing there, use the other side.
    let side = player.x < x ? -1 : 1;
    const isTaken = Object.values(people).some(function (other) {
      return Math.abs(other - (x + side * SPACE_BETWEEN)) < SPACE_BETWEEN;
    });
    if (isTaken) {
      side = -side;
    }
    walkTo(x + side * SPACE_BETWEEN, function () {
      player.facing = -side;
      talkTo(id);
    });
  });
}

// Adds a thing that the player can look at. The player stands to the left of it.
function addThing(element, x) {
  element.classList.add("is-usable");
  addAction(STORY.shared.lookAt, element, function () {
    walkTo(x - SPACE_BETWEEN, function () {
      player.facing = 1;
      playBeats(currentStop().beats, finishStop);
    });
  });
}

function addDoor(id, x) {
  const door = makeText("div", "door", "");
  door.dataset.door = id;
  door.append(makeText("span", "door-name", STORY.places[id]));
  addToRoom(door, x);

  addAction(STORY.places[id], door, function () {
    walkTo(x, function () {
      openDoor(id);
    });
  });
}

// Adds a button and a small arrow for one way out of this part of the hallway.
// "step" is -1 for left and 1 for right.
function addEdge(step) {
  // The names of all the rooms that way, from left to right.
  const parts = PLACES.hallway.parts;
  const rooms = [];
  Object.keys(parts).forEach(function (part) {
    if (Math.sign(part - progress.part) === step) {
      Object.keys(parts[part].doors).forEach(function (door) {
        rooms.push(STORY.places[door]);
      });
    }
  });
  if (rooms.length === 0) {
    return;
  }

  const names = rooms.join(", ");
  const arrow = step === -1 ? STORY.shared.arrowLeft : STORY.shared.arrowRight;
  const edge = makeText("div", "edge", arrow);
  edge.dataset.side = step === -1 ? "left" : "right";
  // Screen readers use the button.
  edge.setAttribute("aria-hidden", "true");
  find("room").append(edge);

  addAction(step === -1 ? arrow + " " + names : names + " " + arrow, edge, function () {
    walkTo(step === -1 ? LEFT_END : RIGHT_END, null);
  });
}

// The doors and scenery of one place. "part" is only for the hallway.
function getPlace(id, part) {
  return part ? PLACES[id].parts[part] : PLACES[id];
}

// Draws a place, with its doors, scenery and people.
function enterPlace(id, part) {
  const place = getPlace(id, part);
  const stop = currentStop();
  const isStopHere = stop.place === id && (!part || stop.part === part);
  progress.place = id;
  progress.part = part || null;

  // Forget where the player was walking to, because that was in the last place.
  walkTarget = null;
  whenThere = null;

  find("room").replaceChildren();
  find("action-buttons").replaceChildren();
  find("room").dataset.place = id;
  if (part) {
    find("room").dataset.part = part;
  } else {
    delete find("room").dataset.part;
  }
  find("room").setAttribute("aria-label", STORY.places[id]);

  // People first, so their buttons come before the others.
  if (isStopHere && stop.people) {
    Object.keys(stop.people).forEach(function (person) {
      addPerson(person, stop.people);
    });
  }
  Object.keys(place.scenery || {}).forEach(function (thing) {
    const element = makeText("div", "scenery", "");
    element.dataset.thing = thing;
    addToRoom(element, place.scenery[thing]);
    // The player can only use it when it is the goal.
    if (isStopHere && stop.startWith === thing) {
      addThing(element, place.scenery[thing]);
    }
  });
  Object.keys(place.doors).forEach(function (door) {
    addDoor(door, place.doors[door]);
  });
  if (part) {
    addEdge(-1);
    addEdge(1);
  }
  find("room").append(remi.element, player.element);

  pauseButtons();
  keepKeyboardOn("screen-game");

  if (isStopHere && !hasEntered) {
    hasEntered = true;
    (stop.onEnter || []).forEach(function (beat) {
      showNotes(beat.hum);
    });
    if (stop.beats && !stop.startWith) {
      playBeats(stop.beats, finishStop);
    }
  }
}

// The hallway door always opens. Other doors open only when the goal is behind them.
function openDoor(id) {
  if (id !== "hallway" && id !== currentStop().place) {
    playBeats([{ who: "remi", say: STORY.shared.notYet }], null);
    return;
  }

  const cameFrom = progress.place;
  find("controls").hidden = true;
  if (id === "hallway") {
    // Go to the part with this room's door.
    const part = Object.keys(PLACES.hallway.parts).find(function (number) {
      return cameFrom in PLACES.hallway.parts[number].doors;
    });
    enterPlace(id, Number(part));
  } else {
    enterPlace(id);
  }

  // Come out of the door on the other side, with Remi just behind.
  const doorSpot = getPlace(id, progress.part).doors[cameFrom];
  remi.x = doorSpot;
  player.facing = doorSpot < 50 ? 1 : -1;
  remi.facing = player.facing;
  player.x = doorSpot + player.facing * SPACE_BETWEEN;
}

function talkTo(id) {
  if (currentStop().startWith === id) {
    playBeats(currentStop().beats, finishStop);
  } else {
    // Not the person in the goal. They may still have something to say.
    const chat = (currentStop().chats || {})[id];
    // A chat is only words, or words with a "mood".
    const line = typeof chat === "string" ? { say: chat } : chat;
    playBeats([line ? { who: id, say: line.say, mood: line.mood } : { who: "remi", say: STORY.shared.busy }], null);
  }
}

function showGoal() {
  // Some stops have no goal, so nothing shows then.
  const goal = currentStop().goal;
  find("goal").textContent = goal ? STORY.shared.goal + " " + goal : "";
}

// Moves the story to the next stop. If it is in the same place, the people and buttons change now.
// If not, people stay in the room until the player leaves.
function finishStop() {
  progress.stop = progress.stop + 1;
  hasEntered = false;
  showGoal();
  if (currentStop().place === progress.place) {
    enterPlace(progress.place, progress.part);
  }
}


// ---------- Dialogue and choices ----------

// The beats that have not happened yet, and what to do after the last one.
let beatsLeft = [];
let afterBeats = null;

function playBeats(beats, whatComesNext) {
  beatsLeft = beats.slice();
  afterBeats = whatComesNext;

  talking = true;
  arrowDirection = 0;
  find("actions").hidden = true;
  find("talk").hidden = false;
  nextBeat();
}

function nextBeat() {
  if (beatsLeft.length === 0) {
    stopTalking();
    return;
  }

  const beat = beatsLeft.shift();
  if (beat.cards) {
    // Each card is a line that nobody says.
    const cards = beat.cards.map(function (text) {
      return { say: text };
    });
    beatsLeft = cards.concat(beatsLeft);
    nextBeat();
  } else if (beat.choice) {
    showChoice(beat.choice);
  } else if (beat.scale === 0) {
    setScale(0);
    nextBeat();
  } else if (beat.scale) {
    openPanel();
    showScale(beat.scale);
  } else if (beat.slip) {
    openPanel();
    showSlip();
  } else if (beat.hum) {
    // The last line stays, and the next beat starts by itself.
    find("talk-next").hidden = true;
    keepKeyboardOn("screen-game");
    showNotes(beat.hum, nextBeat);
  } else if (beat.logbook) {
    openPanel();
    showLogbook();
  } else if (beat.post) {
    openPanel();
    showPost();
  } else if (beat.clues) {
    openPanel();
    MINIGAMES.clues(find("panel"), closePanel);
  } else if (beat.questions) {
    openPanel();
    MINIGAMES.questions(find("panel"), closePanel);
  } else if (beat.final) {
    showFinal();
  } else if (beat.minigame) {
    openPanel();
    MINIGAMES[beat.minigame](find("panel"), closePanel, beat.part);
  } else if (beat.notebook) {
    openPanel();
    showNotebook(beat.notebook);
  } else {
    showLine(beat);
  }
}

function showLine(beat) {
  // From this line on, Remi has a different picture. index.html and style.css pick the picture.
  if (beat.look) {
    find("screen-game").dataset.remiLook = beat.look;
  }
  find("talk").classList.toggle("is-card", !beat.who);
  find("talk-picture").dataset.character = beat.who || "";
  // A mood is only for this one line. style.css picks the picture.
  find("talk-picture").dataset.mood = beat.mood || "";
  find("talk-name").textContent = STORY.characters[beat.who] || "";
  find("talk-line").textContent = beat.say;

  find("talk-choices").replaceChildren();
  find("talk-next").hidden = false;
  pauseButtons();
  find("talk-next").focus({ preventScroll: true });

  if (beat.weigh) {
    addToScale(beat.weigh);
  }
}

// Shows the choices under the last line, in place of "Next".
function showChoice(choices) {
  find("talk-next").hidden = true;
  choices.forEach(function (choice) {
    const button = makeText("button", "talk-choice", choice);
    button.type = "button";
    onPress(button, nextBeat);
    find("talk-choices").append(button);
  });
  pauseButtons();
  find("talk-choices").firstChild.focus({ preventScroll: true });
}

function stopTalking() {
  talking = false;
  find("talk").hidden = true;
  find("actions").hidden = false;
  pauseButtons();
  keepKeyboardOn("screen-game");

  if (afterBeats) {
    afterBeats();
  }
}

onPress(find("talk-next"), nextBeat);


// ---------- The panel, for minigames and everything else that covers the room ----------

// The panel covers the room and the dialogue. It only opens in the middle of a talk,
// so the player already cannot walk.
function openPanel() {
  find("talk").hidden = true;
  find("panel").hidden = false;
  pauseButtons();
  keepKeyboardOn("panel");
}

// Closes the panel and goes on with the talk.
function closePanel() {
  find("panel").hidden = true;
  find("panel").replaceChildren();
  find("talk").hidden = false;
  nextBeat();
}

// Shows someone's idea and the choices. "words" is the "notebook" part of a beat in story.js.
function showNotebook(words) {
  const parts = makePanelParts(find("panel"), STORY.shared.notebook, "", closePanel);

  // The idea goes above the heading, with a picture and a name like in a talk.
  const picture = makeText("div", "talk-picture", "");
  picture.dataset.character = words.who;
  picture.setAttribute("aria-hidden", "true");
  const idea = makeText("div", "notebook-idea", "");
  const ideaWords = makeText("div", "talk-words", "");
  ideaWords.append(
    makeText("p", "talk-name", STORY.characters[words.who]),
    makeText("p", "", words.say)
  );
  idea.append(picture, ideaWords);
  parts.heading.before(idea);

  parts.play.classList.add("notebook");
  words.choices.forEach(function (choice) {
    const button = makeText("button", "notebook-choice", choice.text);
    button.type = "button";
    onPress(button, function () {
      if (!choice.right) {
        parts.message.textContent = words.ifWrong;
        return;
      }
      // The saved note takes the place of the choices.
      progress.notes.push(words.note);
      parts.play.replaceChildren(makeText("p", "notebook-note", words.note));
      parts.solve(STORY.shared.saved);
    });
    parts.play.append(button);
  });

  // From now on, screen readers read what is new here. That will be the saved note.
  parts.play.setAttribute("aria-live", "polite");
}

// Shows the permission slip as a piece of paper.
function showSlip() {
  const parts = makePanelParts(find("panel"), "", "", closePanel);
  const paper = makeText("div", "slip", "");
  paper.append(makeText("h2", "slip-title", STORY.slip.title));
  STORY.slip.lines.forEach(function (line) {
    paper.append(makeText("p", "", line));
  });
  parts.play.classList.add("slip-play");
  parts.play.append(paper);
  parts.solve("");
}

// Makes the logbook table. "td" is a normal box in a table, and "th" is a heading.
function makeLogbook() {
  const headingRow = document.createElement("tr");
  STORY.logbook.headings.forEach(function (heading) {
    const cell = makeText("th", "", heading);
    cell.scope = "col";
    headingRow.append(cell);
  });

  const head = document.createElement("thead");
  head.append(headingRow);

  const body = document.createElement("tbody");
  STORY.logbook.rows.forEach(function (row) {
    const nameCell = document.createElement("td");
    nameCell.append(row.smudged ? makeText("span", "logbook-smudge", row.name) : row.name);

    const line = document.createElement("tr");
    line.append(makeText("td", "", row.timeIn), makeText("td", "", row.timeOut), nameCell, makeText("td", "", row.reason));
    body.append(line);
  });

  const table = document.createElement("table");
  table.id = "logbook-table";
  table.append(head, body);
  return table;
}

function showLogbook() {
  // There are no more goals after this.
  find("goal").textContent = "";

  const parts = makePanelParts(find("panel"), "", "", closePanel);
  const title = makeText("h2", "", STORY.logbook.title);
  title.id = "logbook-title";
  parts.play.classList.add("logbook-play");
  parts.play.append(title, makeLogbook());
  parts.solve("");
}

// Shows the second post, on a phone like Kyla's.
function showPost() {
  const parts = makePanelParts(find("panel"), "", "", closePanel);
  const post = makeText("div", "phone-post", "");
  STORY.post.lines.forEach(function (line) {
    post.append(makeText("p", "", line));
  });
  post.append(makeText("p", "phone-signature", STORY.post.signedBy));

  const screen = makeText("div", "phone", "");
  screen.append(post);
  parts.play.classList.add("phone-play");
  parts.play.append(screen);
  parts.solve("");
}


// ---------- Notes ----------

// The browser's own sound tool. It stays empty (null) if the browser does not have one.
let sound = null;

// Browsers only allow sound after a press, so use this when a button is pressed.
function turnOnSound() {
  if (!sound && window.AudioContext) {
    sound = new AudioContext();
  }
}

// Plays one note that fades away. A bigger "loudness" is louder.
function playNote(number, loudness) {
  if (!sound) {
    return;
  }
  const note = sound.createOscillator();
  const volume = sound.createGain();
  note.type = "triangle";
  note.frequency.value = NOTE_SOUNDS[number];
  volume.gain.setValueAtTime(loudness, sound.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, sound.currentTime + 0.4);
  note.connect(volume).connect(sound.destination);
  note.start();
  note.stop(sound.currentTime + 0.45);
}

// Notes float above Remi, one at a time. The player can keep walking.
// "whenGone" is what to do after the last one is gone. It can be left out.
function showNotes(numbers, whenGone) {
  numbers.forEach(function (number, position) {
    setTimeout(function () {
      const note = makeText("span", "note", "");
      note.dataset.note = number;
      note.append(makeText("span", "note-shape", number));
      remi.element.append(note);
      playNote(number, 0.08);

      // The note is gone after 1.8 seconds.
      setTimeout(function () {
        note.remove();
        if (whenGone && position === numbers.length - 1) {
          whenGone();
        }
      }, 1800);
    }, 500 + position * 700);
  });
}


// ---------- Evidence scale ----------

// Makes one round token for the scale.
function makeToken(id) {
  const token = makeText("span", "portrait scale-token", "");
  token.dataset.character = id;
  token.setAttribute("role", "img");
  token.setAttribute("aria-label", STORY.characters[id]);
  if (id === "outside") {
    token.append(makeText("span", "token-mark", STORY.shared.unknownMark));
  }
  return token;
}

// Puts the tokens of one stage on a scale. The final screen has its own scale.
// "id" is where: "scale" for the small one, or "final-scale".
function fillScale(id, stage) {
  find(id).dataset.tilt = SCALE_STAGES[stage].tilt;
  ["left", "right"].forEach(function (side) {
    find(id + "-" + side).replaceChildren();
    SCALE_STAGES[stage][side].forEach(function (person) {
      find(id + "-" + side).append(makeToken(person));
    });
  });
}

// Draws the whole scale again for one stage.
function setScale(stage) {
  progress.scale = stage;
  find("scale").hidden = false;
  fillScale("scale", stage);
  if (SCALE_STAGES[stage].leftIsFaded) {
    find("scale-left").firstChild.classList.add("is-faded");
  }
}

// One person's word lands on the left side of the small scale.
function addToScale(person) {
  const token = makeToken(person);
  token.classList.add("is-landing");
  find("scale-left").append(token);
  // The more people say it, the lower that side goes.
  find("scale").dataset.tilt = find("scale-left").children.length < 3 ? "left" : "far-left";
}

// Shows one stage, from 1 to 5, in the panel. The small scale changes at the same moment.
function showScale(stage) {
  const words = STORY.scale[stage];
  const parts = makePanelParts(find("panel"), "", words.help, closePanel);
  parts.play.classList.add("scale-play");

  // Shows the token from the left side by itself.
  function showOneToken() {
    const token = makeToken(SCALE_STAGES[stage].left[0]);
    token.classList.toggle("is-faded", stage === 3);
    parts.play.replaceChildren(token);
    setScale(stage);
    parts.solve(words.result);
  }

  if (stage === 1) {
    // The five people are only pictures here, not buttons.
    SCALE_STAGES[1].left.forEach(function (person) {
      const token = makeToken(person);
      // "scale-piece" is the smaller size, so all five fit on a phone.
      token.classList.replace("scale-token", "scale-piece");
      parts.play.append(token);
    });
    setScale(1);
    parts.solve(words.result);
    return;
  }

  if (stage === 3) {
    showOneToken();
    return;
  }

  if (stage === 5) {
    // The "?" token shows for a moment, then turns over.
    const token = makeToken("outside");
    token.classList.add("is-faded", "is-turning");
    parts.play.append(token);
    setTimeout(showOneToken, 1000);
    return;
  }

  // Stage 2 starts with the five people, and stage 4 with the five records.
  // The player taps them in any order.
  const five = stage === 2 ? SCALE_STAGES[1].left : SCALE_STAGES[4].right;
  let tapsLeft = five.length;
  five.forEach(function (person) {
    const button = makeText("button", "portrait scale-piece", "");
    button.type = "button";
    button.dataset.character = person;
    button.setAttribute("aria-label", STORY.characters[person]);
    button.setAttribute("aria-pressed", "false");
    onPress(button, function () {
      // Each token counts only once.
      if (button.getAttribute("aria-pressed") === "true") {
        return;
      }
      button.setAttribute("aria-pressed", "true");
      tapsLeft = tapsLeft - 1;
      if (tapsLeft === 0 && stage === 2) {
        // The tokens slide together for a moment, then turn into one.
        parts.play.classList.add("is-together");
        setTimeout(showOneToken, 300);
      } else if (tapsLeft === 0) {
        // The tokens slide together, but they bounce apart and stay five.
        parts.play.classList.add("is-bouncing");
        setTimeout(function () {
          setScale(4);
          parts.solve(words.result);
        }, 700);
      }
    });
    parts.play.append(button);
  });
}


// ---------- The final screen ----------

function showFinal() {
  fillScale("final-scale", 5);
  pauseButtons();
  showScreen("screen-final");
}

// Loads the page again, so nothing from this game is left over.
onPress(find("final-again"), function () {
  window.location.replace(window.location.pathname);
});


// ---------- Start the game ----------

// Fill in the words that never change while playing.
find("game-title").textContent = STORY.title;
find("title-line").textContent = STORY.titleLine;
find("title-start").textContent = STORY.startButton;
find("talk-next").textContent = STORY.shared.next;
find("controls").textContent = STORY.shared.controls;
find("scale-left-label").textContent = STORY.shared.scaleLeft;
find("scale-right-label").textContent = STORY.shared.scaleRight;
find("final-scale-left-label").textContent = STORY.final.scaleLeft;
find("final-scale-right-label").textContent = STORY.final.scaleRight;
find("final-note").textContent = STORY.final.note;
find("final-lesson").textContent = STORY.final.lesson;
find("final-again").textContent = STORY.final.playAgain;

onPress(find("title-start"), function () {
  turnOnSound();
  showScreen("screen-game");
  enterPlace("hallway", 1);
  requestAnimationFrame(everyFrame);
});
