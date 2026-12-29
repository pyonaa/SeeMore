// All the words in the game live in this file.
// To change what the game says, edit the text between the quotation marks.

const STORY = {
  title: "See more...",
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
    bea: "Bea",
    reyes: "Ms. Reyes",
    guard: "Guard",
    ramos: "Mr. Ramos",
    iris: "Iris",
    villanueva: "Mrs. Villanueva",
    ocampo: "Mr. Ocampo",
    lim: "Ms. Lim",
    // These two are tokens on the evidence scale. Only screen readers say these names.
    outside: "Unknown person",
    log: "Access log"
  },

  // The name of each place. The doors use these too.
  places: {
    hallway: "Hallway",
    classroom: "Classroom",
    computer: "Computer room",
    security: "Security room",
    faculty: "Faculty room"
  },

  // Small text used in many places.
  shared: {
    next: "Next",
    // The game puts the person's name where {name} is.
    talkTo: "Talk to {name}",
    lookAt: "Look at the logbook",
    // These two go to the next part of the hallway. The game puts the names of the rooms
    // that way next to the arrow.
    arrowLeft: "←",
    arrowRight: "→",
    notYet: "Let's not go there yet.",
    busy: "Let's keep going.",
    goal: "Goal:",
    controls: "Click or tap to walk. You can also use the arrow keys.",
    scaleLeft: "Mika did it",
    scaleRight: "Another explanation",
    // This is on the token for the person nobody knows yet.
    unknownMark: "?",
    notebook: "What goes in your notebook?",
    saved: "Saved to your notebook.",
    continue: "Continue",
    // The button for the music and all other sounds.
    soundOn: "Sound: on",
    soundOff: "Sound: off"
  },

  // The paper that Ms. Reyes gives the player.
  slip: {
    title: "Permission slip",
    lines: ["Classroom camera", "Wednesday, 12:00 to 1:00 PM only", "Signed: Ms. Reyes"]
  },

  // The words for each stage of the evidence scale that opens in the panel.
  scale: {
    1: {
      help: "",
      result: "Five people are saying it. That looks like five sources."
    },
    2: {
      help: "Tap the five tokens to put them together.",
      result: "Five people. One post. One source."
    },
    3: {
      help: "",
      result: "And the post never said Mika took anything."
    },
    4: {
      help: "Try to put these together.",
      result: "They won't combine. Each one was made separately."
    },
    // Stage 5 has no words.
    5: { help: "", result: "" }
  },

  minigames: {
    footage: {
      heading: "Follow the screenshot",
      help: "Find the moment it happened. Then tap the right person.",
      camera: "Classroom camera",
      earlier: "Earlier",
      later: "Later",
      // The game puts the number of the picture where {number} is.
      count: "{number} of 8",
      firstPicture: "That's the first picture.",
      lastPicture: "That's the last picture.",

      // Shows above someone who gets the screenshot in that picture.
      mark: "!",
      // Goes between the names in the path.
      arrow: " ← ",

      // Only screen readers say these, after the person's name.
      labels: {
        none: "no picture",
        has: "has the picture",
        gets: "just got the picture",
        nextTo: "next to {name}",
        walking: "walking"
      },

      // Where each person is in the camera pictures. A picture is 320 wide and 117 high.
      // "x" and "y" are the top left corner of the person, and "w" and "h" are the size.
      spots: {
        paolo: { x: 242, y: 14, w: 40, h: 77 },
        bea: { x: 64, y: 24, w: 36, h: 80 },
        trish: { x: 140, y: 46, w: 43, h: 64 },
        kyla: { x: 196, y: 28, w: 42, h: 89 },
        jun: { x: 62, y: 69, w: 66, h: 48 }
      },

      // The eight pictures, from the earliest to the latest.
      // "gets" is who gets the screenshot in that picture.
      // "moved" is who is not in their usual spot, or who shows their phone to someone.
      // "nextTo" is who they are with. Someone with no "nextTo" is walking.
      pictures: [
        { time: "12:12 PM" },
        { time: "12:16 PM", gets: "kyla" },
        { time: "12:20 PM", gets: "trish", moved: { kyla: { x: 184, y: 32, w: 52, h: 85, nextTo: "trish" } } },
        { time: "12:22 PM", gets: "bea", moved: { kyla: { x: 100, y: 14, w: 38, h: 94, nextTo: "bea" } } },
        {
          time: "12:31 PM",
          gets: "jun",
          moved: {
            kyla: { x: 100, y: 14, w: 36, h: 94, nextTo: "bea" },
            trish: { x: 136, y: 47, w: 42, h: 62, nextTo: "jun" }
          }
        },
        {
          time: "12:33 PM",
          moved: {
            kyla: { x: 107, y: 14, w: 31, h: 94, nextTo: "bea" },
            trish: { x: 84, y: 8, w: 23, h: 60, nextTo: "bea" }
          }
        },
        {
          time: "12:37 PM",
          moved: {
            kyla: { x: 107, y: 14, w: 31, h: 94, nextTo: "bea" },
            trish: { x: 84, y: 8, w: 23, h: 60, nextTo: "bea" },
            jun: { x: 187, y: 0, w: 34, h: 83 }
          }
        },
        {
          time: "12:40 PM",
          gets: "paolo",
          moved: {
            kyla: { x: 107, y: 14, w: 31, h: 94, nextTo: "bea" },
            trish: { x: 84, y: 8, w: 23, h: 60, nextTo: "bea" },
            jun: { x: 210, y: 4, w: 36, h: 83, nextTo: "paolo" }
          }
        }
      ],

      // "about" is who got the screenshot, and "answer" is who gave it to them.
      // The answer only counts in the picture where "about" gets it.
      questions: [
        { ask: "Who gave Paolo the picture?", about: "paolo", answer: "jun" },
        { ask: "Who gave Jun the picture?", about: "jun", answer: "trish" },
        { ask: "Who gave Trish the picture?", about: "trish", answer: "kyla" },
        { ask: "Who gave Bea the picture?", about: "bea", answer: "kyla" },
        // Nobody gave it to the first person, so this one has its own replies.
        {
          ask: "Who had it first?",
          answer: "kyla",
          tooLate: "More than one person has it here. Go earlier.",
          tooEarly: "Nobody has it yet. Go later.",
          wrongPerson: "Look at the phones.",
          right: "Every picture leads back to Kyla's phone, and one post."
        }
      ],

      // The replies for the other questions. {name} got the screenshot, and {giver} gave it.
      tooLate: "{name} already has it here. Go earlier.",
      tooEarly: "{name} doesn't have it yet. Go later.",
      wrongPerson: "Look at who is next to {name}.",
      right: "Yes. {giver} gave it to {name}."
    },

    phone: {
      heading: "What does the rest say?",
      help: "The post was deleted. But Kyla's phone may still have it.",

      // Kyla's screenshot. "See more" comes right after the start of the post.
      board: "School board",
      postedBy: "Anonymous, 12:14 PM",
      postStart: "Mika was alone in the faculty room for eleven minutes this morning and came out with a blue envelope...",
      seeMore: "See more",
      onlyPicture: "It's only a picture. You can't open it.",

      listButton: "Notifications",
      notifications: [
        { app: "Battery", time: "1:02 PM", text: "15% left. Please charge me." },
        { app: "Mom", time: "12:50 PM", text: "Did you eat?" },
        { app: "Trish", time: "12:19 PM", text: "WHAT. SEND ME THAT." },
        { app: "School board", time: "12:14 PM", text: "Anonymous posted: \"Mika was alone in the faculty...\"", right: true },
        { app: "Cat Tower", time: "11:58 AM", text: "Your cats miss you!" }
      ],
      wrong: "That's not the post.",

      // The whole post. The second part is the one nobody read.
      fullPost: "Mika was alone in the faculty room for eleven minutes this morning and came out with a blue envelope.",
      fullPostRest: "It was only the lab key. I know how it looks, but please don't blame Mika.",
      result: "The post was trying to help Mika."
    },

    storyboard: {
      // Only screen readers say these.
      labels: {
        picture: "Picture {number}",
        empty: "Empty",
        inPicture: "{name}, in picture {number}"
      },

      parts: {
        // The story everyone believes.
        1: {
          heading: "What everyone believes",
          help: "Move Mika and the answers into the pictures. Tell the story everyone believes.",
          pieces: [
            { id: "mika", name: "Mika" },
            { id: "answers", name: "Answers" }
          ],

          // "captions" has the words for Mika alone, the answers alone, and both together.
          // "right" is the one that belongs in the story.
          pictures: [
            {
              place: "faculty",
              captions: {
                mika: "Mika goes into the faculty room.",
                answers: "The answers are in the faculty room.",
                both: "Mika takes the answers."
              },
              right: "mika"
            },
            {
              place: "faculty",
              captions: {
                mika: "Mika goes into the faculty room.",
                answers: "The answers are in the faculty room.",
                both: "Mika takes the answers."
              },
              right: "both"
            },
            {
              place: "library",
              captions: {
                mika: "Mika goes to the library.",
                answers: "A copy turns up at school.",
                both: "Mika brings a copy to school."
              },
              right: "answers"
            }
          ],
          wrong: "That's a story, but not the one people are telling.",
          right: "It makes a good story. But is it true?",

          // After the story is built. "answer" is the number of the picture with no proof.
          find: {
            heading: "Which picture has no proof?",
            help: "Tap the one that nobody saw and nothing shows.",
            answer: 2,
            wrong: "Something does show that one.",
            right: "Nobody saw it. No record shows it. People filled in the gap."
          }
        },

        // The story the records tell.
        2: {
          heading: "What the evidence shows",
          help: "Move people and things to where their records put them.",
          pickUp: "Pick someone or something to see their record.",

          // The player can move these. They show in this order.
          // A record reads: who made it, the time, and what it says.
          // "wrong" is for the two that never fit. The others share the "wrong" further down.
          pieces: [
            { id: "lim", name: "Ms. Lim", madeBy: "Ms. Lim, a teacher", time: "Tue, 9:30 PM", record: "Message: \"Your exam folder is public. Please lock it.\" Not read." },
            { id: "mika", name: "Mika", madeBy: "Mika", record: "No record.", wrong: "No record puts Mika here." },
            { id: "iris", name: "Iris", madeBy: "Iris, Grade 11", time: "Tue, 8:14 PM", record: "Screenshot of the open folder. The corner of the screen is cracked." },
            { id: "ocampo", name: "Mr. Ocampo", madeBy: "Mr. Ocampo, print shop owner", time: "Tue, 9:10 PM", record: "Shop notebook: \"Opened school link. No sign-in. Printed 6 files.\"" },
            { id: "copy", name: "A classmate", madeBy: "Sent in by a classmate", time: "Wed, 12:20 PM", record: "Picture of the open folder. The corner of the screen is cracked.", wrong: "Look closely. Haven't you seen this picture before?" },
            { id: "log", name: "Exam folder", madeBy: "The school's computer system", time: "Tue, 8:02 PM", record: "Access log: folder \"G12 Exams\" changed from Private to Public." },
            { id: "villanueva", name: "Mrs. Villanueva", madeBy: "Mrs. Villanueva, a parent", time: "Tue, 8:40 PM", record: "Voicemail: \"Your exam folder is open to everybody.\"" },
            { id: "library", name: "Printed pages", madeBy: "The school librarian", time: "Wed, 12:00 PM", record: "Lost and found list: \"Printed pages, left on a table.\"" }
          ],

          // "start" shows first, and "done" shows when everything in "needs" is there.
          pictures: [
            { place: "computer", start: "School computer", done: "The folder is set to public by accident.", needs: ["log"] },
            { place: "homes", start: "Three homes, that night", done: "People find it open, each on their own.", needs: ["iris", "villanueva", "lim"] },
            { place: "shop", start: "Print shop", done: "A print shop prints the whole folder.", needs: ["ocampo"] },
            { place: "library", start: "School library", done: "The pages are left in the library.", needs: ["library"] }
          ],
          wrong: "That record doesn't show this.",
          oneLeft: "One record is left. It's only a copy of Iris's screenshot.",
          right: "Every picture has proof. Mika isn't in any of them."
        }
      }
    },

    clues: {
      heading: "Who wrote the post?",
      help: "Pick the three clues that lead to one person.",

      // Only the three right clues have a "why". It shows when the player is done.
      list: [
        {
          text: "The writer knew the envelope held the lab key.",
          why: "Mika never told the class which key it was. The writer must know Mika well."
        },
        { text: "Paolo didn't see anything himself." },
        {
          text: "Someone waited outside the door, \"for a friend\".",
          why: "Remi waits for Mika every morning. Today, Remi said, \"I was late.\""
        },
        { text: "Kyla never tapped \"See more\"." },
        {
          text: "Remi knew the ending of Mika's tune.",
          why: "Mika hadn't hummed it for anyone. Remi heard it through the door."
        },
        { text: "Trish sent the picture to everyone." }
      ],

      // "close" shows when two of the three are right.
      close: "You're close, but not everything is right yet.",
      notClose: "Not close yet. What did the writer know? Where were they? What did they hear?",
      hint: "One clue is about a key, one is about a place, and one is about a tune.",
      solved: "All three lead to the same person.",
      skipped: "Here are the three clues.",
      checkButton: "Check my clues",
      hintButton: "Show a hint",
      skipButton: "Skip this"
    },

    // The two last questions. "after" shows when both are right.
    questions: {
      list: [
        {
          ask: "Which one has separate evidence?",
          choices: [
            { text: "Three people each measure the rain in their own yard and get almost the same number.", right: true },
            { text: "Four posts say a cafe is closing. All four got it from the same video." }
          ],
          ifWrong: "Where did the four posts get their information?"
        },
        {
          ask: "Why?",
          choices: [
            { text: "Three people is enough to be sure." },
            { text: "Nobody posted it online." },
            { text: "Each person checked for themselves.", right: true }
          ],
          ifWrong: "It isn't about how many. How did each person find out?"
        }
      ],
      after: "Exactly. Four posts, one source. Three measurements, three sources."
    },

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
      // Shows when the player missed some notes. They need all of them to continue.
      missed: "Hit all {total} to continue!",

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

  // The logbook in the hallway.
  logbook: {
    title: "Hallway logbook, Wednesday",
    headings: ["Arrived", "Left", "Name", "Reason"],

    // "smudged" is for a name that is hard to read.
    rows: [
      { timeIn: "6:58 AM", timeOut: "7:10 AM", name: "(smudged)", smudged: true, reason: "Waiting for a friend" },
      { timeIn: "7:00 AM", timeOut: "7:11 AM", name: "Mika", reason: "Returning a key" }
    ]
  },

  // The second post, after the hearing.
  post: {
    lines: [
      "I wrote the post about Mika. Most of you only saw the start of it. The rest said it was just the lab key, and to please not blame Mika.",
      "I saw what was happening, and I stayed quiet. I'm sorry."
    ],
    signedBy: "Remi, STEM B"
  },

  // The final screen.
  final: {
    scaleLeft: "Five people, one source",
    scaleRight: "Five records, five sources",
    note: "The whole accusation came from half of one post.",
    lesson: "Count where it started, not how many people repeat it.",
    playAgain: "Play again"
  }
};

// The parts of the story, in the order they happen.
//
// "place" is where it happens, and "goal" tells the player where to go.
// The hallway has three parts, so there "part" says which one: 1, 2 or 3.
// "people" says who is there, and where they stand. 0 is the left edge, and 100 is the right edge.
// "startWith" is the person the player must talk to, or the thing to look at.
// Without it, the part starts by itself.
// "chats" is what other people say if the player talks to them during this part.
// It does not change the story. Someone with no line here makes Remi say "Let's keep going."
// "onEnter" happens once, when the player first walks in.
// "beats" are the things that happen, from top to bottom:
//   cards:  text cards, shown one at a time
//   say:    one line of dialogue. "look" changes Remi's picture from this line on.
//           It can be "worried", "scared" or "normal".
//           "mood" changes the picture for that one line only, like "shocked" for Trish, and works in "chats" too.
//           "weigh" is the person who lands on the left side of the small scale with this line.
//   choice: two buttons. Both lead to the next beat.
//   hum:    notes that float above Remi. In "beats", the next beat waits until they are gone.
//   slip:   shows the permission slip
//   music:  changes the music to "casual" or "tense", or stops it with "off". It starts as "casual".
//   scale:  moves the evidence scale to a stage. Stages 1 to 5 open in the panel.
//           Stage 0 only shows the small scale, with nobody on it yet.
//   minigame: starts a minigame by its name. "part" says which part of it.
//   notebook: someone's idea, then choices for the notebook. The choices show in this order.
//             "ifWrong" shows after a wrong choice, and "note" is saved after the right one.
//   logbook, post, clues, questions: opens each of these in the panel
//   final:  opens the final screen
const STOPS = [
  {
    // The rumor, before the player meets Mika. It starts by itself.
    id: "gossip",
    place: "hallway",
    part: 1,
    people: { mika: 40, trish: 72, bea: 81, kyla: 90 },
    beats: [
      { cards: ["Wednesday, 1:00 PM. You were away at a quiz bee all morning."] },
      { scale: 0 },
      { cards: ["You won a small trophy, shaped like a balance scale."] },
      { who: "trish", say: "You're back! Did you hear? Someone found a printed copy of the exam answers!" },
      { who: "bea", say: "I heard Mika was in the faculty room this morning.", weigh: "bea" },
      { who: "kyla", say: "So it has to be Mika. Everyone says so.", weigh: "kyla" },
      { choice: ["Mika? Really?", "Are you sure?"] },
      { who: "trish", say: "Everyone can't be wrong!", weigh: "trish" },
      { cards: ["The bell rings. They go inside. Mika stays behind."] }
    ]
  },
  {
    id: "help",
    place: "hallway",
    part: 1,
    people: { mika: 40 },
    beats: [
      { who: "mika", say: "You're on the student council, right? Please help me. My hearing is at 4." },
      { who: "mika", say: "They say I took the exam answers. I didn't." },
      { who: "remi", say: "I'm Remi, from STEM B. Mika's my best friend." },
      { who: "mika", say: "Remi waits for me every morning. Just not today." },
      { who: "remi", say: "I was late." },
      { choice: ["What exactly are they saying?", "Who's saying it?"] },
      { who: "mika", say: "People in my class. They say I was alone in the faculty room this morning." },
      { who: "mika", say: "I was only returning a key, but nobody was there to take it." },
      { who: "mika", say: "What's that? Did you win something?" },
      { choice: ["My quiz bee trophy.", "A trophy. It's a balance scale."] },
      { who: "mika", say: "A scale? Then please weigh my side too. Everyone else already decided." },
      { who: "remi", say: "Five people in Mika's class are saying it. Let's start with Paolo. I'm coming with you." }
    ]
  },
  {
    id: "paolo",
    place: "classroom",
    goal: "Talk to Paolo in the classroom.",
    people: { paolo: 24, trish: 36, kyla: 65, bea: 76 },
    startWith: "paolo",
    chats: {
      mika: "I'll wait here. Please hurry. 4:00 is really soon.",
      trish: "Are you here about Mika? This is the biggest thing that's EVER happened!",
      kyla: "One sec. I'm replying to someone.",
      bea: "If this is about Mika, please start with Paolo. One at a time."
    },
    onEnter: [{ hum: [3, 1, 4, 2] }],
    beats: [
      { who: "paolo", say: "Yeah, I heard. Mika was in the faculty room. Alone. For eleven minutes.", weigh: "paolo" },
      { choice: ["Did you see it yourself?", "How do you know?"] },
      { who: "paolo", say: "Jun sent me a picture of a post. I didn't see it myself.", weigh: "jun" },
      { who: "trish", mood: "shocked", say: "I have it too! And Bea! And Kyla! Everyone does!" },
      { scale: 1 },
      { who: "remi", look: "worried", say: "Five people. That looks really bad for Mika." }
    ]
  },
  {
    id: "kyla",
    place: "classroom",
    goal: "Ask Kyla about the picture.",
    people: { paolo: 24, trish: 36, kyla: 65, bea: 76 },
    startWith: "kyla",
    chats: {
      paolo: "Sorry, that's all I know. I just got the picture from Jun.",
      trish: { mood: "shocked", say: "My phone hasn't stopped buzzing since lunch!" },
      bea: "I was reading at lunch. Then everyone started talking at once."
    },
    beats: [
      { who: "kyla", look: "normal", say: "You want to know where it came from? Good luck. It's a screenshot of a screenshot of a screenshot." },
      { who: "trish", mood: "shocked", say: "It's been sent around so much! Nobody remembers who had it first!" },
      { who: "bea", say: "The classroom camera was on at lunch. Ask Ms. Reyes." }
    ]
  },
  {
    id: "reyes",
    place: "faculty",
    goal: "Find Ms. Reyes in the faculty room.",
    people: { reyes: 55 },
    startWith: "reyes",
    chats: {
      paolo: "There's a camera in here? I hope it didn't see me eating in class.",
      trish: { mood: "shocked", say: "Wait, we're on CAMERA? How was my hair?!" },
      kyla: "Good luck. I can't even find my own messages from lunch.",
      bea: "Ms. Reyes is in the faculty room. Be polite, and tell her why you need it."
    },
    beats: [
      { who: "reyes", say: "The classroom camera? Why do you need to see it?" },
      { choice: ["To find out how this spread.", "To help Mika."] },
      { who: "reyes", say: "That's a good reason. Lunch break only, and only the classroom." },
      { slip: true }
    ]
  },
  {
    id: "guard",
    place: "security",
    goal: "Show the slip to the guard in the security room.",
    people: { guard: 55 },
    startWith: "guard",
    chats: {
      reyes: "Don't lose that slip. And remember, lunch break only."
    },
    beats: [
      { who: "guard", say: "Sorry, students can't watch the footage." },
      { choice: ["Ms. Reyes signed a slip.", "We have permission. Here."] },
      { who: "guard", say: "Signed and everything! All right." },
      { who: "guard", say: "I only started at noon, so I can't tell you much." },
      { who: "guard", say: "We only have cameras in the classrooms, and this old one just saves a picture every few minutes." },
      { who: "remi", say: "Only the classrooms? Okay. Good." },
      { music: "tense" },
      { minigame: "footage" },
      { who: "guard", say: "Hmph. All that fuss, and it came from one phone." },
      { who: "guard", say: "Go talk to that student. And no running in the hallway." },
      { who: "guard", say: "...Good luck." }
    ]
  },
  {
    id: "phone",
    place: "classroom",
    goal: "Go back to Kyla in the classroom.",
    people: { paolo: 24, trish: 36, kyla: 65, bea: 76 },
    startWith: "kyla",
    chats: {
      guard: "Still here? That student isn't going to come to you.",
      paolo: "Did the camera help? I never asked where Jun got it.",
      trish: { mood: "shocked", say: "You saw the footage?! What was I DOING?" },
      bea: "I only looked at what Kyla showed me. I should have asked more."
    },
    beats: [
      { who: "kyla", say: "Okay, so it started with me. But the post is gone. This screenshot is all I have." },
      { minigame: "phone" },
      { music: "casual" },
      { who: "kyla", say: "I never tapped \"See more\". I just took a screenshot." },
      { who: "trish", mood: "shocked", say: "I sent it to everyone. I didn't read the rest either." },
      { who: "bea", say: "So nobody in here actually saw anything." },
      {
        notebook: {
          who: "remi",
          say: "But five people had it. That has to count for something.",
          choices: [
            { text: "Five people shared it, so that's five sources." },
            { text: "Five people shared one post, so it's one source.", right: true }
          ],
          ifWrong: "Where did all five of them get it?",
          note: "Five people repeating one post is still one source."
        }
      },
      { scale: 2 },
      { scale: 3 },
      { choice: ["Who wrote it?", "How did they know it was the lab key?"] },
      { who: "kyla", say: "No idea. It just said \"Anonymous\"." },
      { who: "remi", say: "Does it matter who wrote it? Let's find out how the answers got out." },
      { who: "bea", say: "They were in a school folder. Ask Mr. Ramos in the computer room." }
    ]
  },
  {
    id: "ramos",
    place: "computer",
    goal: "Talk to Mr. Ramos in the computer room.",
    people: { ramos: 45, jun: 78 },
    startWith: "ramos",
    chats: {
      paolo: "It was just one post. And I was so sure.",
      trish: { mood: "shocked", say: "I feel terrible! I sent it to EVERYONE!" },
      kyla: "From now on, I'm tapping \"See more\" on everything.",
      bea: "Check the school folder. Records don't guess.",
      jun: "Huh? Oh. I'm awake. You should talk to Mr. Ramos first."
    },
    beats: [
      { who: "ramos", say: "The exam folder? I've been asking about it all day. People sent me these records." },
      { who: "jun", say: "I'm drawing it as a comic for the school paper. I started with what everyone's saying." },
      { minigame: "storyboard", part: 1 },
      { who: "jun", say: "Whoa. That was the whole story, and it's the one part we made up." },
      { who: "ramos", say: "Then let's use the records." },
      { minigame: "storyboard", part: 2 },
      { who: "ramos", say: "A staff member clicked the wrong setting. It was an accident. The shop printed everything for a grandmother, and her grandson left the pages in the library." },
      { who: "jun", say: "So nobody stole anything." },
      {
        notebook: {
          who: "remi",
          say: "All those records say the same thing. Isn't that just like the five screenshots?",
          choices: [
            { text: "No. Each one was made separately.", right: true },
            { text: "Yes. They agree, so they must come from one source." }
          ],
          ifWrong: "Did any of these people copy another?",
          note: "Separate records that agree are strong evidence."
        }
      },
      { scale: 4 },
      { who: "ramos", say: "The exam will be given again with new questions. Go tell Mika." }
    ]
  },
  {
    id: "mika",
    place: "hallway",
    part: 3,
    goal: "Find Mika outside the faculty room.",
    people: { mika: 76 },
    startWith: "mika",
    chats: {
      ramos: "Tell Mika the good news. I'll keep these records safe.",
      jun: "Now I have to redraw the whole comic. It's a better story, though."
    },
    beats: [
      { who: "mika", say: "So the folder was open all night? Then nobody needed to steal anything!" },
      { music: "tense" },
      { who: "mika", say: "But I still don't know who wrote that post. They knew it was the lab key." },
      { who: "remi", say: "You're cleared! Isn't that enough?" },
      { who: "mika", say: "The logbook is right there. Maybe they signed it." },
      { who: "remi", say: "Nobody ever reads that thing." }
    ]
  },
  {
    // The last stop. Everything after the logbook follows by itself.
    id: "logbook",
    place: "hallway",
    part: 3,
    goal: "Look at the logbook.",
    people: { mika: 76 },
    startWith: "logbook",
    chats: {
      mika: "You look first. I'm too nervous."
    },
    beats: [
      { logbook: true },
      { who: "mika", say: "Someone was out here the whole time? Oh no. I was humming in there." },
      { who: "mika", say: "I get nervous when I wait, so I made up a tune. I haven't hummed it for anyone." },
      { choice: ["Can I hear it?", "How does it go?"] },
      // No music from here until the hearing is over, so the player can hear the tune.
      { music: "off" },
      { minigame: "rhythm", part: 1 },
      { who: "mika", say: "That's the first half. The ending is my favorite part. It goes..." },
      { hum: [3, 1, 4, 2] },
      { who: "mika", say: "...How do you know the ending?" },
      { who: "remi", say: "I must have heard you hum it before." },
      { who: "mika", say: "I made it up this morning." },
      { who: "remi", look: "worried", say: "..." },
      {
        notebook: {
          who: "remi",
          say: "It's a simple tune. Anyone could come up with it.",
          choices: [
            { text: "True. It could come from anywhere." },
            { text: "Only someone outside that door this morning could know it.", right: true }
          ],
          ifWrong: "When did Mika make it up? Who has heard it since?",
          note: "Only someone outside the door could know Mika's tune."
        }
      },

      { clues: true },
      { choice: ["Remi. You wrote it.", "You weren't late. You wrote the post."] },
      { who: "remi", look: "scared", say: "...Yeah. I wrote it." },
      { who: "mika", say: "You said you were late." },
      { who: "remi", say: "I wasn't. I was right here. I heard you humming." },
      { who: "remi", say: "Then the bell rang, and I ran. I looked back and saw you come out with the envelope." },
      { who: "remi", look: "worried", say: "At noon, people were already blaming you. I wanted to make them stop." },
      { who: "remi", say: "I didn't sign it. I thought they'd say, \"Of course you'd defend Mika. You're best friends.\"" },
      { who: "remi", say: "But nobody read the whole thing. They only shared the part that looked bad." },
      { who: "remi", say: "I saw it happening. I could've said, \"That's mine. Read the rest.\" I deleted it instead." },
      { who: "mika", say: "You watched me ask who wrote it." },
      { who: "remi", say: "I wanted to help. I was just too scared to put my name on it." },
      { scale: 5 },
      { choice: ["It's not too late to tell them.", "They need to hear the rest of it."] },
      { who: "remi", say: "I know. This time, I'm putting my name on it." },

      // After the hearing.
      { music: "casual" },
      {
        cards: [
          "4:00 PM. Remi tells the truth at the hearing. The accusation is dropped.",
          "Then Remi posts again, for everyone to see."
        ]
      },
      { post: true },
      { who: "mika", say: "Everyone had something to say about me. You were the first to ask where it came from." },
      { who: "mika", say: "You really earned that trophy." },
      { who: "mika", say: "Remi... I'm not ready to say it's okay. But thank you for telling them." },
      { who: "remi", look: "normal", say: "I understand." },

      { cards: ["Before you go, try it on something new."] },
      { questions: true },
      { final: true }
    ]
  }
];
