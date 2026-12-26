// This file runs the game. The words it shows come from story.js.
//
// Part 1: opening, slider, group chat, connecting screen, map,
// slider again, the narrator's closing line.
// Part 2: the narrator, interviews, connecting screen again (with proofs),
// slider about the folder, the narrator again.
// Finale: logbook, the narrator, verdict, the narrator, look back,
// the narrator, how it spread, final screen.

// The player's slider answers. They stay empty (null) until answered.
const ratings = {
  beforeChat: null,
  afterChat: null,
  folder: null
};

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


// ---------- Narrator ----------

let narratorLines = [];
let narratorPosition = 0;
let afterNarrator = null;

// Shows the narrator saying a list of lines, one at a time.
// "whatComesNext" is a function that runs after the last line.
function playNarrator(lines, whatComesNext) {
  narratorLines = lines;
  narratorPosition = 0;
  afterNarrator = whatComesNext;

  showScreen("screen-opening");
  showNarratorLine();
}

function showNarratorLine() {
  find("narrator-line").textContent = narratorLines[narratorPosition];
}

find("opening-next").addEventListener("click", function () {
  narratorPosition = narratorPosition + 1;

  if (narratorPosition < narratorLines.length) {
    showNarratorLine();
  } else {
    afterNarrator();
  }
});


// ---------- Slider ----------

// Remembers which answer we are asking for, and what to do after it.
let currentRating = "";
let afterRating = null;

// "whichRating" is the name the answer is saved under in "ratings".
// "whatComesNext" is a function that runs after the player answers.
function startRating(whichRating, question, whatComesNext) {
  currentRating = whichRating;
  afterRating = whatComesNext;
  find("rating-question").textContent = question;

  // Put the slider back in the middle and lock the button.
  find("rating-slider").value = 50;
  find("rating-number").textContent = STORY.rating.notAnsweredYet;
  find("rating-next").disabled = true;

  showScreen("screen-rating");
}

// Shows the chosen number and unlocks the button.
function updateRating() {
  find("rating-number").textContent = find("rating-slider").value;
  find("rating-next").disabled = false;
}

// "input" happens when the slider moves.
// "click" also lets the player choose exactly 50 without moving it.
find("rating-slider").addEventListener("input", updateRating);
find("rating-slider").addEventListener("click", updateRating);

find("rating-next").addEventListener("click", function () {
  ratings[currentRating] = Number(find("rating-slider").value);
  afterRating();
});


// ---------- Group chat ----------

let messagesShown = 0;

// Makes one piece of text for the page, such as a name or a time.
function makeText(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

// Builds one chat message: picture spot, name, time and text.
function makeMessage(message) {
  const box = document.createElement("article");
  box.className = "message";
  box.dataset.character = message.who;

  // An empty spot for the character's picture.
  const portrait = document.createElement("div");
  portrait.className = "portrait";
  portrait.dataset.character = message.who;
  portrait.setAttribute("aria-hidden", "true");
  box.append(portrait);

  // Only the pinned message has a label and a role.
  if (message.label) {
    box.append(makeText("p", "message-label", message.label));
  }

  const header = document.createElement("p");
  header.className = "message-header";
  header.append(makeText("span", "message-name", STORY.characters[message.who]));
  if (message.role) {
    header.append(", ", makeText("span", "message-role", message.role));
  }
  header.append(", ", makeText("span", "message-time", message.time));
  box.append(header);

  box.append(makeText("p", "message-text", message.text));

  if (message.screenshot) {
    box.append(makeText("blockquote", "message-screenshot", message.screenshot));
  }

  return box;
}

function startChat() {
  showScreen("screen-chat");
  showNextMessage();
}

function showNextMessage() {
  const newMessage = makeMessage(STORY.chat.messages[messagesShown]);
  find("chat-messages").append(newMessage);
  messagesShown = messagesShown + 1;

  // After the last message, the button leads out of the chat.
  if (messagesShown === STORY.chat.messages.length) {
    find("chat-next").textContent = STORY.chat.doneButton;
  }

  // Scroll down so the button and the newest message stay in view.
  if (messagesShown > 1) {
    find("chat-next").scrollIntoView({ block: "end" });
  }
}

find("chat-next").addEventListener("click", function () {
  if (messagesShown < STORY.chat.messages.length) {
    showNextMessage();
  } else {
    // From now on, the chat is only opened to read it again,
    // so its button always leads back to the lines.
    find("chat-next").textContent = STORY.connect.backButton;
    showScreen("screen-connect");
  }
});


// ---------- Connecting screen ----------

// This screen is used for two puzzles. Each puzzle has:
// "words": its part of story.js, with the question, the people and the answers
// "sources": the choices on the right, from top to bottom
// "canReread": true if the player can go back to the chat
// "whatComesNext": a function that runs after "Continue"
const chatPuzzle = {
  words: STORY.connect,
  sources: STORY.connect.people.concat(["eyes", "outside"]),
  canReread: true,
  whatComesNext: function () {
    showScreen("screen-map");
  }
};

const proofPuzzle = {
  words: STORY.proofs,
  sources: Object.keys(STORY.proofs.proofs),
  canReread: false,
  whatComesNext: function () {
    startRating("folder", STORY.rating.questionFolder, function () {
      playNarrator(STORY.interviews.endingLines, function () {
        showScreen("screen-logbook");
      });
    });
  }
};

// The puzzle being played now.
let puzzle = chatPuzzle;

// The source chosen for each person, such as { paolo: "bea" }.
let choices = {};

// The person picked on the left, or null when nobody is picked.
let pickedPerson = null;

let failedChecks = 0;

// Turns a source into words. It is a proof, a person, or one of the two extra choices.
function sourceName(source) {
  const proof = STORY.proofs.proofs[source];
  return proof ? proof.title : STORY.characters[source] || STORY.connect[source];
}

// Makes one button for a person. Both columns use this.
function makePersonButton(person, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.dataset.character = person;

  // An empty spot for the character's picture.
  const portrait = document.createElement("span");
  portrait.className = "portrait";
  portrait.dataset.character = person;
  portrait.setAttribute("aria-hidden", "true");

  button.append(portrait, makeText("span", "connect-name", STORY.characters[person]));
  return button;
}

// Gets the connecting screen ready for a puzzle.
// Everything goes back to the start, so nothing is left from the last puzzle.
function setUpPuzzle(newPuzzle) {
  puzzle = newPuzzle;
  choices = {};
  pickedPerson = null;
  failedChecks = 0;

  find("connect-question").textContent = puzzle.words.question;
  find("connect-help").textContent = puzzle.words.help;
  find("connect-message").textContent = "";
  find("connect-hint").textContent = "";

  find("connect-check").disabled = true;
  find("connect-check").hidden = false;
  find("connect-reread").hidden = !puzzle.canReread;
  find("connect-hint").hidden = true;
  find("connect-show-hint").hidden = true;
  find("connect-skip").hidden = true;
  find("connect-next").hidden = true;

  makeConnectButtons();
  updateConnectButtons();
  drawLines();
}

function makeConnectButtons() {
  // Take away the buttons from the last puzzle.
  find("connect-people").replaceChildren();
  find("connect-sources").replaceChildren();

  puzzle.words.people.forEach(function (person) {
    const personButton = makePersonButton(person, "connect-person");
    // The space keeps the name and the choice apart when read aloud.
    personButton.append(" ", makeText("span", "connect-choice", ""));
    personButton.addEventListener("click", function () {
      pickedPerson = person;
      updateConnectButtons();
    });
    find("connect-people").append(personButton);
  });

  puzzle.sources.forEach(addSourceButton);
}

function addSourceButton(source) {
  const proof = STORY.proofs.proofs[source];
  let button;

  if (proof) {
    button = makeText("button", "connect-source", "");
    button.append(makeText("span", "connect-name", proof.title), " ", makeText("span", "connect-detail", proof.details));
  } else if (STORY.characters[source]) {
    button = makePersonButton(source, "connect-source");
  } else {
    button = makeText("button", "connect-source", sourceName(source));
  }

  button.type = "button";
  button.value = source;
  button.addEventListener("click", function () {
    chooseSource(source);
  });
  find("connect-sources").append(button);
}

// Finds a person's button on the left.
function findPersonButton(person) {
  return document.querySelector('.connect-person[data-character="' + person + '"]');
}

// Marks the picked person, shows each choice in words,
// and unlocks only the sources that can be chosen now.
function updateConnectButtons() {
  document.querySelectorAll(".connect-person").forEach(function (button) {
    const person = button.dataset.character;
    button.setAttribute("aria-pressed", String(person === pickedPerson));
    button.querySelector(".connect-choice").textContent = choices[person] ? sourceName(choices[person]) : "";
  });

  document.querySelectorAll(".connect-source").forEach(function (button) {
    // A person can never be their own source.
    button.disabled = pickedPerson === null || button.value === pickedPerson;
  });

  // Shows what the picked person said in their interview.
  // Nobody in the Part 1 puzzle has an interview, so this stays hidden there.
  const interview = STORY.interviews.people.find(function (person) {
    return person.who === pickedPerson;
  });
  find("connect-quote").hidden = !interview;
  find("connect-quote").textContent = interview ? interview.how : "";
}

// Makes one shape for a drawing (SVG). These need a longer command than normal page parts.
// "person" can be left empty (null). "settings" has the places and sizes.
function makeShape(tag, className, person, settings) {
  const shape = document.createElementNS("http://www.w3.org/2000/svg", tag);
  shape.setAttribute("class", className);
  if (person) {
    shape.dataset.character = person;
  }
  Object.keys(settings).forEach(function (name) {
    shape.setAttribute(name, settings[name]);
  });
  return shape;
}

// Erases all the lines, then draws one for each choice.
function drawLines() {
  const drawing = find("connect-lines");
  const area = drawing.getBoundingClientRect();
  drawing.replaceChildren();

  Object.keys(choices).forEach(function (person) {
    const start = findPersonButton(person).getBoundingClientRect();
    const end = document.querySelector('.connect-source[value="' + choices[person] + '"]').getBoundingClientRect();

    // From the middle of one button's right edge to the middle of the other's left edge.
    drawing.append(makeShape("line", "connect-line", person, {
      x1: start.right - area.left,
      y1: start.top + start.height / 2 - area.top,
      x2: end.left - area.left,
      y2: end.top + end.height / 2 - area.top
    }));
  });
}

function chooseSource(source) {
  const person = pickedPerson;

  // Choosing the same source again changes nothing.
  if (choices[person] !== source) {
    choices[person] = source;
    find("connect-message").textContent = "";
    find("connect-check").disabled = Object.keys(choices).length < puzzle.words.people.length;
  }

  pickedPerson = null;
  updateConnectButtons();
  drawLines();

  // The source button is locked now, so move the keyboard back to the person.
  findPersonButton(person).focus();
}

find("connect-check").addEventListener("click", function () {
  const wrongPeople = puzzle.words.people.filter(function (person) {
    return choices[person] !== puzzle.words.answers[person];
  });

  if (wrongPeople.length === 0) {
    finishConnect(puzzle.words.solved);
    return;
  }

  failedChecks = failedChecks + 1;
  find("connect-message").textContent = wrongPeople.length <= 2 ? STORY.connect.close : puzzle.words.notClose;

  // Stays locked until a line changes, so a double click cannot use up a try.
  find("connect-check").disabled = true;

  if (failedChecks === 2) {
    find("connect-show-hint").hidden = false;
    find("connect-skip").hidden = false;
  }
  keepKeyboardOn("screen-connect");
});

find("connect-show-hint").addEventListener("click", function () {
  find("connect-hint").hidden = false;
  find("connect-hint").textContent = puzzle.words.hint;
  find("connect-show-hint").hidden = true;
  keepKeyboardOn("screen-connect");
});

find("connect-skip").addEventListener("click", function () {
  // Copy the correct answers into the player's choices.
  choices = Object.assign({}, puzzle.words.answers);
  finishConnect(STORY.connect.skipped);
});

// Runs when the puzzle is solved or skipped. The lines can no longer change.
function finishConnect(message) {
  pickedPerson = null;
  updateConnectButtons();
  document.querySelectorAll(".connect-person").forEach(function (button) {
    button.disabled = true;
  });
  drawLines();

  find("connect-message").textContent = message;
  find("connect-check").hidden = true;
  find("connect-show-hint").hidden = true;
  find("connect-skip").hidden = true;
  find("connect-hint").hidden = true;
  find("connect-next").hidden = false;
  keepKeyboardOn("screen-connect");
}

find("connect-reread").addEventListener("click", function () {
  showScreen("screen-chat");
});

find("connect-next").addEventListener("click", function () {
  puzzle.whatComesNext();
});

// Draws the lines again when the board first appears or changes size.
new ResizeObserver(drawLines).observe(find("connect-board"));


// ---------- Map ----------

// The points each line goes through, written as "across,down".
// The place in this list is also the line's number: Bea is line 1.
const mapLines = [
  { who: "bea", points: "80,230 80,244 176,340 176,460" },
  { who: "paolo", points: "188,50 188,460" },
  { who: "jun", points: "200,140 200,460" },
  { who: "trish", points: "212,230 212,460" },
  { who: "kyla", points: "224,340 224,460" },
  { who: "nadine", points: "400,230 400,460" }
];

// Each station covers every line from "left" to "right".
// The person's own line is always the one at "right", so their number goes there.
const mapStations = [
  { who: "bea", number: 1, left: 80, right: 80, down: 230, nameSpot: "above" },
  { who: "paolo", number: 2, left: 188, right: 188, down: 50, nameSpot: "beside" },
  { who: "jun", number: 3, left: 188, right: 200, down: 140, nameSpot: "beside" },
  { who: "trish", number: 4, left: 188, right: 212, down: 230, nameSpot: "beside" },
  { who: "kyla", number: 5, left: 176, right: 224, down: 340, nameSpot: "beside" },
  { who: "nadine", number: 6, left: 400, right: 400, down: 230, nameSpot: "above" },

  // The two stations at the bottom, where the lines end.
  { left: 176, right: 224, down: 460, nameSpot: "beside" },
  { who: "nadine", name: STORY.connect.eyes, left: 400, right: 400, down: 460, nameSpot: "below" }
];

// Draws the map inside the drawing with this id. The game has two maps.
// "unknownName" is the name shown at the station that belongs to no one in the list.
function drawMap(drawingId, unknownName) {
  const drawing = find(drawingId);

  // Lines first, so the stations sit on top of them.
  mapLines.forEach(function (line) {
    drawing.append(makeShape("polyline", "map-line", line.who, { points: line.points }));
  });

  mapStations.forEach(function (station) {
    // Only Unknown has no person.
    const extraClass = station.who ? "" : " map-unknown";

    // White, so the number can be read. style.css can change it.
    drawing.append(makeShape("rect", "map-station" + extraClass, station.who, {
      x: station.left - 16,
      y: station.down - 16,
      width: station.right - station.left + 32,
      height: 32,
      rx: 16,
      fill: "white"
    }));

    if (station.number) {
      const number = makeShape("text", "map-number", station.who, {
        x: station.right,
        y: station.down,
        "text-anchor": "middle",
        "dominant-baseline": "central",
        "font-size": 22
      });
      number.textContent = station.number;
      drawing.append(number);
    }

    // Names beside a station all start at the same place.
    // The others are centered above or below their station.
    const nameSpots = {
      above: { x: station.left, y: station.down - 26, "text-anchor": "middle" },
      below: { x: station.left, y: station.down + 40, "text-anchor": "middle" },
      beside: { x: 250, y: station.down, "dominant-baseline": "central" }
    };
    const name = makeShape("text", "map-name" + extraClass, station.who, nameSpots[station.nameSpot]);
    name.setAttribute("font-size", 22);
    name.textContent = station.name || STORY.characters[station.who] || unknownName;
    drawing.append(name);
  });
}

find("map-next").addEventListener("click", function () {
  startRating("afterChat", STORY.rating.questionAfterChat, function () {
    playNarrator([STORY.connect.closingLine], startPart2);
  });
});


// ---------- Part 2: interviews ----------

// Which person in the list the player is talking to. The first one is 0.
let interviewPosition = 0;

function startPart2() {
  playNarrator(STORY.interviews.openingLines, showInterview);
}

// Shows the current person, with no questions asked yet.
function showInterview() {
  const person = STORY.interviews.people[interviewPosition];
  const isLastPerson = interviewPosition === STORY.interviews.people.length - 1;

  find("interview-portrait").dataset.character = person.who;
  find("interview-name").textContent = STORY.characters[person.who];
  find("interview-role").textContent = person.role;

  // Clear everything from the last person.
  find("interview-how").disabled = false;
  find("interview-why").disabled = false;
  find("interview-how-answer").textContent = "";
  find("interview-why-answer").textContent = "";
  find("interview-doubt-text").textContent = "";
  find("interview-doubt").hidden = true;

  find("interview-next").hidden = true;
  find("interview-next").textContent = isLastPerson ? STORY.interviews.doneButton : STORY.interviews.nextPersonButton;

  showScreen("screen-interviews");
}

// "question" is "how" or "why".
function askQuestion(question) {
  const person = STORY.interviews.people[interviewPosition];
  find("interview-" + question + "-answer").textContent = person[question];
  find("interview-" + question).disabled = true;

  // The narrator speaks up after both questions.
  if (find("interview-how").disabled && find("interview-why").disabled) {
    find("interview-doubt").hidden = false;
    find("interview-doubt-text").textContent = person.doubt;
    find("interview-next").hidden = false;
  }
  keepKeyboardOn("screen-interviews");
}

find("interview-how").addEventListener("click", function () {
  askQuestion("how");
});

find("interview-why").addEventListener("click", function () {
  askQuestion("why");
});

find("interview-next").addEventListener("click", function () {
  interviewPosition = interviewPosition + 1;

  if (interviewPosition < STORY.interviews.people.length) {
    showInterview();
  } else {
    setUpPuzzle(proofPuzzle);
    showScreen("screen-connect");
  }
});


// ---------- Finale: logbook ----------

function makeLogbook() {
  const headingRow = document.createElement("tr");
  STORY.finale.logbook.headings.forEach(function (heading) {
    const cell = makeText("th", "", heading);
    cell.scope = "col";
    headingRow.append(cell);
  });

  const head = document.createElement("thead");
  head.append(headingRow);

  const body = document.createElement("tbody");
  STORY.finale.logbook.rows.forEach(function (row) {
    const nameCell = document.createElement("td");
    nameCell.append(row.smudged ? makeText("span", "logbook-smudge", row.name) : row.name);

    const line = document.createElement("tr");
    line.append(makeText("td", "", row.timeIn), makeText("td", "", row.timeOut), nameCell, makeText("td", "", row.reason));
    body.append(line);
  });

  find("logbook-table").append(head, body);
}

find("logbook-next").addEventListener("click", function () {
  playNarrator(STORY.finale.afterLogbook, function () {
    showScreen("screen-verdict");
  });
});


// ---------- Finale: verdict ----------

// The player's choice: "guilty" or "innocent". It stays empty (null) until chosen.
let verdict = null;

// Saves the choice and plays the narrator's line for it.
// After that, the game is the same for both choices.
function chooseVerdict(choice, line) {
  verdict = choice;
  playNarrator([line], function () {
    showScreen("screen-lookback");
  });
}

find("verdict-guilty").addEventListener("click", function () {
  chooseVerdict("guilty", STORY.finale.verdict.guiltyLine);
});

find("verdict-innocent").addEventListener("click", function () {
  chooseVerdict("innocent", STORY.finale.verdict.innocentLine);
});


// ---------- Finale: look back ----------

let failedLookbacks = 0;

function makeLookback() {
  // The post is already in story.js, inside the chat message with the screenshot.
  const post = STORY.chat.messages.find(function (message) {
    return message.screenshot;
  }).screenshot;
  find("lookback-post").append(
    makeText("p", "lookback-post-label", STORY.finale.lookback.postLabel),
    makeText("p", "lookback-post-text", post)
  );

  STORY.finale.lookback.cards.forEach(function (card) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lookback-card";
    button.setAttribute("aria-pressed", "false");
    button.append(makeText("span", "lookback-quote", card.quote));

    // Each press switches the card on or off.
    button.addEventListener("click", function () {
      button.setAttribute("aria-pressed", String(!isCardOn(button)));
      find("lookback-message").textContent = "";
      updateLookback();
    });
    find("lookback-cards").append(button);
  });
}

function isCardOn(button) {
  return button.getAttribute("aria-pressed") === "true";
}

// Gives a list of all six card buttons, in the same order as in story.js.
function getLookbackCards() {
  return Array.from(document.querySelectorAll(".lookback-card"));
}

// With three cards on, the others lock and the check button unlocks.
function updateLookback() {
  const threeAreOn = getLookbackCards().filter(isCardOn).length === 3;

  getLookbackCards().forEach(function (button) {
    button.disabled = threeAreOn && !isCardOn(button);
  });
  find("lookback-check").disabled = !threeAreOn;
}

find("lookback-check").addEventListener("click", function () {
  // Count the cards that are on and correct. Only correct cards have a "why".
  const correctCount = getLookbackCards().filter(function (button, position) {
    return isCardOn(button) && STORY.finale.lookback.cards[position].why;
  }).length;

  if (correctCount === 3) {
    finishLookback(STORY.connect.solved);
    return;
  }

  failedLookbacks = failedLookbacks + 1;
  find("lookback-message").textContent = correctCount === 2 ? STORY.connect.close : STORY.finale.lookback.notClose;

  // Stays locked until a card changes, so a double click cannot use up a try.
  find("lookback-check").disabled = true;

  if (failedLookbacks === 2) {
    find("lookback-show-hint").hidden = false;
    find("lookback-skip").hidden = false;
  }
  keepKeyboardOn("screen-lookback");
});

find("lookback-show-hint").addEventListener("click", function () {
  find("lookback-hint").hidden = false;
  find("lookback-hint").textContent = STORY.finale.lookback.hint;
  find("lookback-show-hint").hidden = true;
  keepKeyboardOn("screen-lookback");
});

find("lookback-skip").addEventListener("click", function () {
  finishLookback(STORY.connect.skipped);
});

// Runs when the player solves or skips this screen.
// It leaves only the correct cards on, and explains each one.
function finishLookback(message) {
  getLookbackCards().forEach(function (button, position) {
    const why = STORY.finale.lookback.cards[position].why;
    button.setAttribute("aria-pressed", String(Boolean(why)));
    button.disabled = true;

    if (why) {
      // The space keeps the quote and the explanation apart when read aloud.
      button.append(" ", makeText("span", "lookback-why", why));
    }
  });

  find("lookback-message").textContent = message;
  find("lookback-check").hidden = true;
  find("lookback-show-hint").hidden = true;
  find("lookback-skip").hidden = true;
  find("lookback-hint").hidden = true;
  find("lookback-next").hidden = false;
  keepKeyboardOn("screen-lookback");
}

find("lookback-next").addEventListener("click", function () {
  // style.css can use this class to show a different picture.
  find("screen-opening").classList.add("is-revealed");
  playNarrator(STORY.finale.reveal, function () {
    showScreen("screen-spread");
  });
});


// ---------- Finale: how it spread ----------

function makeSpreadQuotes() {
  STORY.finale.spread.quotes.forEach(function (quote) {
    const box = document.createElement("div");
    box.className = "spread-quote";
    box.dataset.character = quote.who;

    // An empty spot for the character's picture.
    const portrait = document.createElement("div");
    portrait.className = "portrait";
    portrait.dataset.character = quote.who;
    portrait.setAttribute("aria-hidden", "true");

    box.append(
      portrait,
      makeText("p", "spread-name", STORY.characters[quote.who]),
      makeText("p", "spread-text", quote.text)
    );
    find("spread-quotes").append(box);
  });
}

find("spread-next").addEventListener("click", showFinal);


// ---------- Finale: final screen ----------

// Shows two of the player's slider answers, then the end of the game.
function showFinal() {
  const words = STORY.finale.final;
  addFinalRating(words.chatClaim, words.chatSources, ratings.afterChat);
  addFinalRating(words.folderClaim, words.folderSources, ratings.folder);
  showScreen("screen-final");
}

function addFinalRating(claim, sources, rating) {
  const box = document.createElement("div");
  box.className = "final-rating";

  // style.css can use this number to draw a bar.
  box.style.setProperty("--rating", rating);

  box.append(
    makeText("p", "final-claim", claim),
    makeText("p", "final-sources", sources),
    makeText("p", "final-number", rating + " " + STORY.finale.final.outOf)
  );
  find("final-ratings").append(box);
}


// ---------- Start the game ----------

// Fill in the words that never change while playing.
find("game-title").textContent = STORY.title;
find("opening-next").textContent = STORY.opening.button;
find("rating-low").textContent = STORY.rating.low;
find("rating-high").textContent = STORY.rating.high;
find("rating-next").textContent = STORY.rating.button;
find("chat-name").textContent = STORY.chat.name;
find("chat-pinned").append(makeMessage(STORY.chat.pinned));
find("chat-next").textContent = STORY.chat.nextMessageButton;
find("connect-reread").textContent = STORY.connect.rereadButton;
find("connect-check").textContent = STORY.connect.checkButton;
find("connect-show-hint").textContent = STORY.connect.hintButton;
find("connect-skip").textContent = STORY.connect.skipButton;
find("connect-next").textContent = STORY.connect.nextButton;
find("map-title").textContent = STORY.map.title;
find("map-shared").textContent = STORY.map.shared;
find("map-separate").textContent = STORY.map.separate;
find("map-next").textContent = STORY.map.button;
find("interview-how").textContent = STORY.interviews.howQuestion;
find("interview-why").textContent = STORY.interviews.whyQuestion;
find("logbook-title").textContent = STORY.finale.logbook.title;
find("logbook-next").textContent = STORY.finale.button;
find("verdict-question").textContent = STORY.finale.verdict.question;
find("verdict-guilty").textContent = STORY.finale.verdict.guilty;
find("verdict-innocent").textContent = STORY.finale.verdict.innocent;
find("lookback-title").textContent = STORY.finale.lookback.title;
find("lookback-help").textContent = STORY.finale.lookback.help;
find("lookback-check").textContent = STORY.connect.checkButton;
find("lookback-show-hint").textContent = STORY.connect.hintButton;
find("lookback-skip").textContent = STORY.connect.skipButton;
find("lookback-next").textContent = STORY.finale.button;
find("spread-title").textContent = STORY.finale.spread.title;
find("spread-next").textContent = STORY.finale.button;
find("final-title").textContent = STORY.finale.final.title;
find("final-note").textContent = STORY.finale.final.note;
find("final-lesson").textContent = STORY.finale.final.lesson;

setUpPuzzle(chatPuzzle);
drawMap("map-drawing", STORY.map.unknown);
drawMap("spread-drawing", STORY.finale.spread.guide);
makeLogbook();
makeLookback();
makeSpreadQuotes();

playNarrator(STORY.opening.lines, function () {
  // The title shows only during the opening.
  find("game-title").hidden = true;
  startRating("beforeChat", STORY.rating.questionBeforeChat, startChat);
});
