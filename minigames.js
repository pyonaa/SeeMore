// The minigames. Each one is a function that gets two things:
// "box" is the part of the page to draw in, and "whenDone" is what to do after Continue.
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


// ---------- Test tubes ----------

// The bands in each ink, from bottom to top. Each one is a color and a pattern.
const INK_BANDS = {
  usual: ["yellow dots", "pink stripes", "blue solid"],
  different: ["orange solid", "green dots", "purple stripes"]
};

MINIGAMES.tubes = function (box, whenDone) {
  const words = STORY.minigames.tubes;
  const parts = makePanelParts(box, words.heading, words.help, whenDone);
  const tubes = [];

  function allAreDipped() {
    return tubes.every(function (tube) {
      return tube.classList.contains("is-dipped");
    });
  }

  // Puts the strip in the water and adds its bands. style.css makes them appear.
  function dip(tube, number) {
    const ink = number === words.answer ? "different" : "usual";
    const bands = makeText("span", "tube-bands", "");
    INK_BANDS[ink].forEach(function (band) {
      bands.append(makeText("span", "band " + band, ""));
    });
    tube.querySelector(".tube-strip").append(bands);
    tube.classList.add("is-dipped");

    if (allAreDipped()) {
      parts.help.textContent = words.question;
      // A double click on the last strip must not count as an answer.
      pauseButtons();
    }
  }

  function answer(tube, number) {
    // Show which tube was picked.
    tubes.forEach(function (other) {
      other.classList.toggle("is-picked", other === tube);
    });

    if (number === words.answer) {
      tubes.forEach(function (other) {
        other.disabled = true;
      });
      parts.solve(words.right);
    } else {
      parts.message.textContent = words.wrong;
    }
  }

  parts.play.classList.add("tubes");
  [1, 2, 3, 4, 5].forEach(function (number) {
    const tube = makeText("button", "tube", "");
    tube.type = "button";

    const strip = makeText("span", "tube-strip", "");
    strip.append(makeText("span", "tube-dot", ""));

    const glass = makeText("span", "tube-glass", "");
    glass.append(makeText("span", "tube-water", ""), strip);
    tube.append(makeText("span", "tube-number", number), glass);

    onPress(tube, function () {
      if (allAreDipped()) {
        answer(tube, number);
      } else if (!tube.classList.contains("is-dipped")) {
        dip(tube, number);
      }
    });

    tubes.push(tube);
    parts.play.append(tube);
  });
};
