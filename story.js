// All the words in the game live in this file.
// To change what the game says, edit the text between the quotation marks.

const STORY = {
  title: "Everyone Says",
  titleLine: "Everyone says Mika did it. Find out who said it first.",
  startButton: "Start",

  // The name shown for each person.
  characters: {
    remi: "Remi",
    mika: "Mika",
    paolo: "Paolo",
    jun: "Jun",
    trish: "Trish",
    kyla: "Kyla",
    bea: "Bea"
  },

  // The name of each place. The doors use these too.
  places: {
    hallway: "Hallway",
    classroom: "Classroom",
    computer: "Computer room",
    faculty: "Faculty room"
  },

  // Small text used in many places.
  shared: {
    next: "Next",
    // The game puts the person's name where {name} is.
    talkTo: "Talk to {name}",
    notYet: "Let's not go there yet.",
    busy: "They're busy right now.",
    goal: "Goal:",
    controls: "Click or tap to walk. You can also use the arrow keys.",
    scaleLeft: "Mika did it",
    scaleRight: "Another explanation",
    notebook: "What goes in your notebook?",
    saved: "Saved to your notebook.",
    continue: "Continue"
  },

  minigames: {
    rhythm: {
      heading: "Mika's tune",
      mikaTurn: "Mika hums...",
      yourTurn: "Your turn!",
      play: "Play",
      playAgain: "Play again",
      slowerOff: "Slower: off",
      slowerOn: "Slower: on",
      // The game puts the numbers where {hits} and {total} are.
      score: "Hits: {hits} of {total}",

      // "notes" is the tune for one round: 1 is left, 2 is down, 3 is up, and 4 is right.
      // "done" shows after the last note.
      parts: {
        1: {
          help: "Listen first, then answer. Use the arrow keys, or tap.",
          notes: [1, 3, 2, 4],
          done: "Nice!"
        },
        2: {
          help: "Now the whole tune.",
          notes: [1, 3, 2, 4, 3, 1, 4, 2],
          done: "That's Mika's whole tune."
        }
      }
    }
  },

  // The logbook and look back screens are not used yet. Their words are still the old ones.
  logbook: {
    title: "Hallway logbook, Wednesday",
    headings: ["Arrived", "Left", "Name", "Reason"],

    // "smudged" is for a name that is hard to read.
    rows: [
      { timeIn: "6:58 AM", timeOut: "7:11 AM", name: "(smudged)", smudged: true, reason: "Waiting outside for a friend" },
      { timeIn: "7:00 AM", timeOut: "7:11 AM", name: "Mika", reason: "Returning a key (blue envelope)" }
    ],
    button: "Continue"
  },

  lookback: {
    title: "One voice in this story was never checked: your guide.",
    help: "Pick the three lines that show your guide knew more than they should.",

    // Only the correct lines have a "why". It shows when the player is done.
    cards: [
      {
        quote: "Mika is new here, on a scholarship."
      },
      {
        quote: "...Mika was alone in the faculty room for eleven minutes.",
        why: "Your guide said this before anyone in the chat did."
      },
      {
        quote: "Maybe it doesn't matter who started it."
      },
      {
        quote: "Five again. You remember how that went last time."
      },
      {
        quote: "But who hums the same song for eleven minutes?",
        why: "You could only hear that from outside the door."
      }
    ],

    notClose: "Not close yet. How would your guide know that?",
    hint: "Two of them match Unknown's post. The third had to be heard in person.",

    close: "You're close, but not everything is right yet.",
    solved: "That's it. Every line is right.",
    skipped: "Here are the correct lines.",
    checkButton: "Check my lines",
    hintButton: "Show a hint",
    skipButton: "Skip this",
    nextButton: "Continue"
  }
};

// The parts of the story, in the order they happen.
//
// "place" is where the part happens, and "goal" tells the player where to go.
// "people" says who is there, and where they stand. 0 is the left edge, and 100 is the right edge.
// "startWith" is the person the player must talk to. Without it, the part starts by itself.
// "onEnter" happens once, when the player first walks in.
// "beats" are the things that happen, from top to bottom:
//   cards:  text cards, shown one at a time
//   say:    one line of dialogue
//   choice: two buttons. Both lead to the next beat.
//   hum:    notes that float above Remi
//   scale:  moves the evidence scale to a stage
//   minigame: starts a minigame by its name. "part" says which part of it.
//   notebook: someone's idea, then choices for the notebook. The choices show in this order.
//             "ifWrong" shows after a wrong choice, and "note" is saved after the right one.
const STOPS = [
  {
    id: "help",
    place: "hallway",
    people: { mika: 58 },
    beats: [
      {
        cards: [
          "Wednesday, 1:00 PM. You were away at a quiz bee all morning.",
          "While you were gone, someone found a printed copy of the exam answers.",
          "Now everyone says Mika took them."
        ]
      },
      { who: "mika", say: "You're on the student council, right? Please help me. My hearing is at 4." },
      { who: "mika", say: "They say I took the exam answers. I didn't." },
      { who: "remi", say: "I'm Remi, from STEM B. Mika's my best friend." },
      { who: "mika", say: "Remi waits for me every morning. Just not today." },
      { who: "remi", say: "I was late." },
      { choice: ["What exactly are they saying?", "Who's saying it?"] },
      { who: "mika", say: "That I was alone in the faculty room this morning. I was only returning a key." },
      { who: "remi", say: "Five people in Mika's class are saying it. Let's start with Paolo. I'm coming with you." }
    ]
  },
  {
    id: "paolo",
    place: "classroom",
    goal: "Talk to Paolo in the classroom.",
    people: { paolo: 24, trish: 36, kyla: 65, bea: 76 },
    startWith: "paolo",
    onEnter: [{ hum: [3, 1, 4, 2] }],
    beats: [
      { who: "paolo", say: "Yeah, I heard. Mika was in the faculty room. Alone. For eleven minutes." },
      { choice: ["Did you see it yourself?", "How do you know?"] },
      { who: "paolo", say: "Me? No. Jun sent me a picture of a post." },
      { who: "trish", say: "I have it too! And Bea! And Kyla! Everyone does!" },
      { scale: 1 },
      { who: "remi", say: "Five people. That looks really bad for Mika." }
    ]
  },
  {
    // Nothing happens here yet.
    id: "kyla",
    place: "classroom",
    goal: "Ask Kyla about the picture.",
    people: { paolo: 24, trish: 36, kyla: 65, bea: 76 }
  }
];
