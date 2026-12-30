// Every word of the puzzle, answers and ending included.
// clue: before they make up. reply: what the OTHER setter says once it's solved. after: the clue they write together.
// A letter in [brackets] shares one square.
export const SIZE = 9;
export const ENTRIES = [
  { n: 1, dir: "across", r: 0, c: 0, word: "SAD", clue: "Blue. Not that anyone in the Down column has asked", reply: "I did ask. I asked through the door.", after: "Unhappy. It’s worn off" },
  { n: 3, dir: "across", r: 0, c: 4, word: "CARDS", clue: "There are 52 in a pack. He hides one up his sleeve and thinks I don’t see", reply: "It was the four of clubs. Who cheats with a four of clubs?", after: "A pack of these, a pot of tea, and hardly any cheating" },
  { n: 6, dir: "across", r: 2, c: 0, word: "BROOM", clue: "It sweeps the floor. It lives in the cupboard, if Down would like to be introduced", reply: "We’ve met.", after: "Floor sweeper, or a dance partner when the other one’s tired" },
  { n: 7, dir: "across", r: 2, c: 6, word: "TWO", clue: "How many people are supposed to be setting this crossword", reply: "Correct.", after: "Spoons needed, if we’re having pudding" },
  { n: 8, dir: "across", r: 4, c: 0, word: "DISC[US]SION", clue: "A calm talk, for instance about who let the stew burn. It has ten letters, and only nine squares, because Down has had one", reply: "You put them both in.", after: "What we had instead of dinner. It has ten letters and it fits" },
  { n: 10, dir: "across", r: 6, c: 0, word: "APE", clue: "A gorilla, for instance, or a man eating straight from the pan", reply: "The good bit was stuck to the bottom.", after: "Copy someone, as you do without noticing after thirty years" },
  { n: 12, dir: "across", r: 6, c: 4, word: "IDEAL", clue: "Perfect. See my sister’s husband", reply: "He irons his socks, Nell.", after: "Just right, like chips from the shop" },
  { n: 14, dir: "across", r: 8, c: 0, word: "SPOON", clue: "You stir with it. You don’t put it down and wander off to write a clue about it", reply: "I have apologised to it.", after: "Stir with it, or sleep like it" },
  { n: 15, dir: "across", r: 8, c: 6, word: "SHE", clue: "Not he. The other one, who scrubbed the pan", reply: "I was going to do it in the morning.", after: "Half of us" },

  { n: 1, dir: "down", r: 0, c: 0, word: "SOB", clue: "Cry noisily, as if a stew were a person", reply: "It was my mother’s recipe.", after: "Cry, as we both did at the film with the dog" },
  { n: 2, dir: "down", r: 0, c: 2, word: "DOORS", clue: "They have hinges and handles, and in this house they get slammed", reply: "One of those was the wind.", after: "They’re better left open" },
  { n: 3, dir: "down", r: 0, c: 4, word: "COMB[US]TION", clue: "Burning, to a scientist. Ten letters, nine squares. I could explain, but nobody’s asked me", reply: "They both go in the one square?", after: "What the fire’s for. Budge up" },
  { n: 4, dir: "down", r: 0, c: 6, word: "RAT", clue: "It’s like a mouse, but bigger. It’s also me, I’m told", reply: "I said “drat”.", after: "There’s one in the shed. We’ve called it Stew" },
  { n: 5, dir: "down", r: 0, c: 8, word: "SCORN", clue: "Contempt. It’s served here most evenings, and it’s never burnt", reply: "And you always want seconds.", after: "What we both feel for word searches" },
  { n: 8, dir: "down", r: 4, c: 0, word: "DRAWS", clue: "Games that nobody wins. We don’t have those", reply: "We had one in 1998. We both sulked.", after: "How our card games end now, somehow" },
  { n: 9, dir: "down", r: 4, c: 6, word: "IDEAS", clue: "Thoughts. My best ones come while I’m stirring, and they won’t wait", reply: "What was it, then?", after: "Things worth burning a stew for. Not every stew" },
  { n: 11, dir: "down", r: 6, c: 2, word: "EGO", clue: "Latin for “I”. Apparently mine needs its own chair", reply: "It can have the cat’s.", after: "We’ve only got room for one small one" },
  { n: 13, dir: "down", r: 6, c: 8, word: "LIE", clue: "Something untrue, such as “I’m not cross”", reply: "I’m not cross. I’m Across.", after: "Stretch out in bed, on your own side" },
];
// Said when a ten-letter word is finished except for the shared square. It gets the letter that is still to go in.
export const NUDGE = l => ["nell", `There’s ${l === "S" ? "an" : "a"} ${l} left over. Somebody will have to budge up.`];
export const ENDING = [
  ["nell", "Two letters, in one square."],
  ["hugh", "That was the idea. The one I had at the stove."],
  ["nell", "You might have told me."],
  ["hugh", "You weren’t speaking to me."],
  ["nell", "It’s a bit of a squeeze."],
  ["hugh", "There’s room for us."],
];
export const AFTERWARDS = "Nell and Hugh have sat down and written all the clues again, together this time. They’re having chips.";
export const letters = word => word.match(/\[\w+\]|\w/g).map(x => x.replace(/\W/g, ""));
export const cellsOf = e => letters(e.word).map((_, i) => e.dir === "across" ? [e.r, e.c + i] : [e.r + i, e.c]);
export const lengthOf = e => letters(e.word).join("").length;
