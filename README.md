<p align="center">
  <img src="images/readme-logo.png" alt="See more..." width="640">
</p>

A short pixel mystery game about where rumors start.

The exam answers leaked, and everyone says Mika took them. Walk around the school, talk to people, and trace the rumor back to where it began. Along the way, you learn to count where a story started, not how many people repeat it.

**[Play it in your browser](https://pyonaa.github.io/SeeMore/)** | **[Watch the demo](https://youtu.be/jgwQWCxwpNc)**

<p align="center">
  <img src="images/readme-cover.png" alt="The See more... title over students in a classroom at sunset, drawn in pixel art" width="720">
</p>

## Why I made it

When five classmates tell you the same thing, it's easy to believe them. It's harder to notice that all five got it from the same screenshot.

We're taught to ask if something is true, but we rarely ask how each person found out. This game gives students practice telling the difference between many people repeating one thing and many separate sources agreeing.

## What you do

- **Follow the screenshot.** Go back through classroom camera pictures to see who passed it to whom.
- **Read the whole post.** Look for the part nobody opened.
- **Build the rumor as a comic.** Then find the picture with no proof.
- **Match the records.** Put real evidence where it belongs.
- **Learn a tune.** Listen first, then play it back.
- **Use the evidence scale.** People who share one source snap together into one. Separate records won't combine.

You can always try again after a wrong answer.

## Controls

| Action | Laptop | Phone |
|---|---|---|
| Walk | Click where you want to go, or use the left and right arrow keys | Tap where you want to go |
| Talk or look | Click a person or object | Tap a person or object |
| Song game | Arrow keys, or click the lanes | Tap the lanes |

The Sound button turns the music and sound effects on or off.

## Run it on your computer

There is nothing to install or build.

1. Download this repo, or clone it:

   ```
   git clone https://github.com/pyonaa/SeeMore.git
   ```

2. Open `index.html` in your browser.

The fonts load from Google Fonts, so the text looks right only when you're online.

## Files

| File | What it has |
|---|---|
| `index.html` | The page and its screens |
| `story.js` | All the words in the game |
| `game.js` | Walking, talking, the evidence scale, and sound |
| `minigames.js` | The minigames |
| `style.css` | How everything looks |
| `images/` | The pixel art |

It's plain HTML, CSS and JavaScript with no frameworks. The music, footsteps and door sounds are made with code, so there are no sound files.

## What's next

- Run a small pilot with students to see if the lesson carries over to new examples
- Write new cases about other kinds of rumors
- Make the game easier to read on small phones, and work better when a phone is turned sideways
- Write more songs
- Add more ways to use the evidence scale
- Add a short teacher guide with discussion questions

Made by Fiona Guiao for the ConstructEd 2026 hackathon.
