// All the words in the game live in this file.
// To change what the game says, edit the text between the quotation marks.

const STORY = {
  title: "Everyone Says",

  // The name shown for each person in the chat.
  characters: {
    nadine: "Nadine",
    bea: "Bea",
    paolo: "Paolo",
    jun: "Jun",
    trish: "Trish",
    kyla: "Kyla",

    // The people in the Part 2 interviews.
    ramos: "Mr. Ramos",
    iris: "Iris",
    villanueva: "Mrs. Villanueva",
    ocampo: "Mr. Ocampo",
    lim: "Ms. Lim",

    mika: "Mika"
  },

  // The narrator says these one at a time, from top to bottom.
  opening: {
    lines: [
      "Good, you're here. We have until 4 PM.",
      "At four, a student named Mika walks into the principal's office and gets asked one question: did you take the exam answers from the faculty room?",
      "Mika is new here, on a scholarship. Hums when nervous, which is not helping.",
      "This morning, while everyone was lined up for flag ceremony, Mika was alone in the faculty room for eleven minutes.",
      "Me? I'm just here to help you read. Think of me as a very charming subtitle.",
      "Now, five classmates are all saying the same thing. Five! I'm no math teacher, but that sounds like a lot."
    ],
    button: "Next"
  },

  // The slider screen. The question is different before and after the chat.
  rating: {
    questionBeforeChat: "How sure are you that Mika took the exam answers?",
    questionAfterChat: "How sure are you now that Mika took the exam answers?",
    // This one is asked near the end of Part 2.
    questionFolder: "How sure are you that the folder was open to anyone on Tuesday night?",
    notAnsweredYet: "Move the slider to answer",
    low: "0: Not sure at all",
    high: "100: Completely sure",
    button: "Next"
  },

  chat: {
    name: "12-STEM A (no teachers!!)",

    // This message is already at the top when the chat opens.
    pinned: {
      label: "Pinned",
      who: "nadine",
      role: "class president",
      time: "6:30 AM",
      text: "No flag ceremony today. Go straight to Room 301. Exam starts at 9."
    },

    // The player opens these one at a time, from top to bottom.
    // "screenshot" is optional. It is a picture of someone else's post.
    messages: [
      {
        who: "bea",
        time: "11:42 AM",
        text: "Not to be that person, but someone showed me a screenshot. Mika was in the faculty room while everyone was lined up for flag ceremony."
      },
      {
        who: "paolo",
        time: "11:44 AM",
        text: "eleven minutes, apparently 💀 Jun was just telling me"
      },
      {
        who: "jun",
        time: "11:45 AM",
        text: "don't look at me, I got it from Trish"
      },
      {
        who: "trish",
        time: "11:46 AM",
        text: "I only know because of Kyla!! blue envelope and everything, I'm shaking"
      },
      {
        who: "nadine",
        time: "11:49 AM",
        text: "I walked in with Mika at 7:20. Seemed normal?? Said good morning and everything."
      },
      {
        who: "kyla",
        time: "11:51 AM",
        text: "ok so someone posted this in another group at 7:15, no name. deleted now but I screenshotted it and showed two people:",
        screenshot: "\"Mika was alone in the faculty room for eleven minutes while everyone was lined up for flag ceremony. Came out with a blue envelope.\""
      }
    ],
    nextMessageButton: "Next message",
    doneButton: "Continue"
  },

  // The screen where the player connects each person to where they got their story.
  connect: {
    question: "Where did each person get their story?",
    help: "Pick a person. Then pick where they got their story.",

    // The order of the names, from top to bottom.
    people: ["bea", "paolo", "jun", "trish", "nadine", "kyla"],

    // Two extra choices that are not people in the chat.
    eyes: "Their own eyes",
    outside: "Someone outside the chat",

    // The correct lines. Each person is on the left, and their source is on the right.
    answers: {
      paolo: "jun",
      jun: "trish",
      trish: "kyla",
      bea: "kyla",
      kyla: "outside",
      nadine: "eyes"
    },

    // What the player sees after checking, asking for a hint, or skipping.
    // "close" is for one or two wrong lines. "notClose" is for three or more.
    close: "You're close, but not everything is right yet.",
    notClose: "Not close yet. Read the chat again and see what you missed.",
    hint: "Some people say who told them. For the rest, compare their words with the other messages.",
    solved: "That's it. Every line is right.",
    skipped: "Here are the correct lines.",

    rereadButton: "Read the chat again",
    backButton: "Back to the lines",
    checkButton: "Check my lines",
    hintButton: "Show a hint",
    skipButton: "Skip this",
    nextButton: "Continue",

    // The narrator says this after the second slider.
    closingLine: "Maybe it doesn't matter who started it."
  },

  // The map that appears after the connecting screen.
  map: {
    title: "Where the story came from",
    unknown: "Unknown",
    shared: "Five people, one starting point. No name, so let's call them Unknown.",
    separate: "Nadine is on her own line. She only told you what she saw herself.",
    button: "Continue"
  },

  // Part 2: the player asks five people two questions each.
  interviews: {
    // The narrator says these before the interviews.
    openingLines: [
      "New story going around. Five people say the exam folder was open to anyone on Tuesday night.",
      "Five again. You remember how that went last time.",
      "Go on, ask them. I'll try to keep a straight face."
    ],

    howQuestion: "How do you know?",
    whyQuestion: "Why didn't you say so sooner?",
    nextPersonButton: "Next person",
    doneButton: "Continue",

    // The player meets these people one at a time, from top to bottom.
    // "how" and "why" are their answers to the two questions.
    // "doubt" is what the narrator says after both answers.
    people: [
      {
        who: "ramos",
        role: "ICT staff",
        how: "I look after the school's folders. That one was switched to public on Tuesday night. The system writes these things down by itself.",
        why: "I only checked after I heard what people were saying about Mika.",
        doubt: "The computer guy blames the computer. Bold."
      },
      {
        who: "iris",
        role: "Grade 11",
        how: "I was looking for my reading list and a Grade 12 folder just opened. I saved what was on my screen in case we needed it.",
        why: "I thought it was a practice test! Who leaves a real exam lying around?",
        doubt: "Saw an exam and told no one. Sure."
      },
      {
        who: "villanueva",
        role: "parent",
        how: "I was checking my son's exam schedule and opened the wrong folder. There were the answers! I called the school right away.",
        why: "I did! Nobody picked up. They heard me only after the exam.",
        doubt: "Maybe she's remembering it wrong. People do that."
      },
      {
        who: "ocampo",
        role: "print shop owner",
        how: "A grandmother sent me the school folder link to print her grandson's files. It opened without asking me to sign in.",
        why: "I print hundreds of pages a day. I had no idea what that one was.",
        doubt: "Hundreds of pages, and he remembers this one?"
      },
      {
        who: "lim",
        role: "teacher",
        how: "I went to upload my grades and saw that the exam folder wasn't locked. I told the exam teacher that same night.",
        why: "I thought I had. It turns out nobody read it.",
        doubt: "A teacher blaming a teacher. Now it's getting good."
      }
    ],

    // The narrator says these at the end of Part 2.
    endingLines: [
      "Fine. The folder was open.",
      "But who hums the same song for eleven minutes?",
      "Anyway. If the answers were already online, why was Mika in the faculty room the next morning?"
    ]
  },

  // The player connects each person from the interviews to their proof.
  // The other messages and the buttons use the words in "connect" above.
  proofs: {
    question: "What does each person have to back it up?",
    help: "Pick a person. Then pick their proof.",

    // The order of the names, from top to bottom.
    people: ["ramos", "iris", "villanueva", "ocampo", "lim"],

    // The proofs on the right, from top to bottom.
    // \" puts a quotation mark inside the text.
    proofs: {
      voicemail: {
        title: "Voicemail, Tue 8:40 PM",
        details: "Hello? Your exam folder is open to everybody. Please call me back."
      },
      receipt: {
        title: "Receipt, Tue 9:10 PM",
        details: "6 files, 22 pages, from folder \"G12 Exams\". Includes STEM12_EXAM_KEY.pdf"
      },
      log: {
        title: "Access log, Tue 8:02 PM",
        details: "Folder \"G12 Exams\" changed from Private to Public."
      },
      message: {
        title: "Message, Tue 9:30 PM",
        details: "Your exam folder is set to public. Please lock it before tomorrow. (Not read)"
      },
      screenshot: {
        title: "Screenshot, Tue 8:14 PM",
        details: "Folder \"G12 Exams\". Anyone can view."
      }
    },

    // The correct lines. Each person is on the left, and their proof is on the right.
    answers: {
      ramos: "log",
      iris: "screenshot",
      villanueva: "voicemail",
      ocampo: "receipt",
      lim: "message"
    },

    notClose: "Not close yet. Think about what each person said and try again.",
    hint: "Think about what each person did that night, and what it would leave behind.",
    solved: "Five separate records. Different people found the same open folder on their own."
  },

  // The last part of the game.
  finale: {
    // Used on the logbook, look back and spread screens.
    button: "Continue",

    logbook: {
      title: "Hallway logbook, Wednesday",
      headings: ["Arrived", "Left", "Name", "Reason"],

      // "smudged" is for a name that is hard to read.
      rows: [
        { timeIn: "6:58 AM", timeOut: "7:11 AM", name: "(smudged)", smudged: true, reason: "Waiting outside for a friend" },
        { timeIn: "7:00 AM", timeOut: "7:11 AM", name: "Mika", reason: "Returning a key (blue envelope)" }
      ]
    },

    // The narrator says these after the logbook.
    afterLogbook: [
      "So Mika was returning a key. That doesn't prove anything.",
      "It's almost four. They'll want an answer."
    ],

    // The narrator says "guiltyLine" or "innocentLine", depending on the player's choice.
    verdict: {
      question: "Is there enough evidence that Mika took the exam answers from the faculty room?",
      guilty: "Yes, there's enough",
      innocent: "No, there isn't",
      guiltyLine: "Good. Then everyone was right. We can stop looking.",
      innocentLine: "Not enough? Five classmates said it."
    },

    // The player picks three lines from earlier in the game.
    // The other messages and the buttons use the words in "connect" above.
    lookback: {
      title: "One voice in this story was never checked: your guide.",
      help: "Pick the three lines that show your guide knew more than they should.",
      postLabel: "Unknown's post",

      // Only the correct lines have a "why". It shows when the player is done.
      cards: [
        {
          quote: "Mika is new here, on a scholarship."
        },
        {
          quote: "...while everyone was lined up for flag ceremony...",
          why: "There was no flag ceremony. That mistake came from Unknown's post."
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
      hint: "Two of them match Unknown's post. The third had to be heard in person."
    },

    // The narrator says these after the look back screen.
    reveal: [
      "You were supposed to read the others. Not me.",
      "I was outside that door, waiting for Mika. Eleven minutes. I could hear the humming.",
      "Then Mika came out with a blue envelope, and I panicked. I posted it with no name.",
      "I never saw the message about flag ceremony. I got that wrong too.",
      "I deleted the post. By then, Kyla had a screenshot.",
      "Mika is my best friend, since long before this school.",
      "If Mika did it, I was right. If not, I did this to my best friend.",
      "It's almost four. I'm going in there. This time, I'm putting my name on it."
    ],

    // The map again, with one quote from each person.
    spread: {
      title: "How it spread",
      // The new name of the last station on the map.
      guide: "Your guide",
      quotes: [
        { who: "kyla", text: "I just shared the screenshot." },
        { who: "trish", text: "I just heard it from Kyla." },
        { who: "jun", text: "I just heard it from Trish." },
        { who: "paolo", text: "I just heard it from Jun." },
        { who: "bea", text: "I just saw a screenshot. I should have asked who wrote it." },
        { who: "mika", text: "Nobody asked me." }
      ]
    },

    // The end of the game. It shows two of the player's slider answers.
    final: {
      title: "How sure were you?",
      chatClaim: "Mika took the answers.",
      chatSources: "One source",
      folderClaim: "The folder was open.",
      folderSources: "Five sources",
      // This comes right after the player's number.
      outOf: "out of 100",
      note: "There's no perfect number. But five people repeating one story is still one story.",
      lesson: "Count where it started, not how many people repeat it."
    }
  }
};
