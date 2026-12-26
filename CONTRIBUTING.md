# Contributing

Anybody can take part: a learner who did not understand something, somebody who finds a mistake, somebody who makes a lesson. Write in Bangla or in English, whichever is easier. No question is too simple: if one screen left you behind, it is the screen that has to change.

**বাংলায় লিখলেও চলবে, আর code জানতে হবে না।** কোনো screen বুঝতে না পারলে তার link-টা copy করো, তারপর [এখানে লেখো](https://github.com/jewel-nath/full-stack-robotics/issues/new?template=stuck.yml) কী বুঝলে না। এটাই সবচেয়ে বড় সাহায্য, কারণ যে বিষয়টা জানে না, শুধু সে-ই বলতে পারে লেখাটা পরিষ্কার কিনা।

## What helps most

1. **Say what you did not understand.** The lessons are written for somebody who knows nothing of the subject, and only such a reader can tell whether they work. Copy the link of the screen and [write one sentence](https://github.com/jewel-nath/full-stack-robotics/issues/new?template=stuck.yml).
2. **Do a Build part by hand,** and tell which parts you took, what you measured and where the page did not fit. Nobody has done that yet.
3. **Read a lesson on your phone,** in Safari or in Firefox. The check runs in Chrome only.
4. **Mend something:** a sentence, a number with a better source, a picture.
5. **Make a lesson.** The [course](docs/course.en.md#3-the-sixteen-steps) names 147, and ten are made. The next ones are KCL and KVL, the voltage divider, reading a graph, ground, and sine and cosine. [How a lesson is made](docs/make-a-lesson.md).

## Set up

You need [Git](https://git-scm.com), [Node 22 or newer](https://nodejs.org), and Chrome or Edge for the check. There is nothing to install for the project itself, and nothing is built.

1. Fork the repository on GitHub, and clone your fork.
2. `npm start`, then open <http://localhost:8771>.
3. Change a file, and load the page again.

| Command | Does |
|---|---|
| `npm start` | shows the lessons on your computer |
| `npm test` | tests the numbers, the words, the colours and the order of the lessons, in a second |
| `npm run check torque` | opens every screen of a lesson in both languages and at eight sizes, and works every button. Without a name it takes all of them, in about a minute |
| `npm run pictures <folder> torque en` | takes a picture of every screen, for whoever looks it over |
| `npm run list` | writes the index of the first page anew, after a title or the order changed |

This folder is all you need. The facts of a lesson come from the [Robotics Wiki](https://jewel-nath.github.io/robotics-wiki/), a project of its own: read it on the web, or keep a copy beside this folder as `../robotics-wiki`.

## With an AI agent, or without

Both are fine, and nothing here needs an agent. Take whichever you like: [AGENTS.md](AGENTS.md) tells it the rules. Claude Code and Codex read that file by themselves, others have to be told to.

**Whoever sends a change answers for it.** Look at each screen that you changed with your own eyes, and check each number at its source. An agent's word is not enough for either.

## What a change has to keep

- **Two languages, one content.** What changes in Bangla changes in English too, and the other way round. Can you write only one of them? Say so, and somebody else does the other.
- **Each number says what it is:** measured, computed, a maker's figure or assumed, with its source on the last screen of the lesson.
- **Your own words and pictures.** Take nothing from others unless its licence allows it, and then name it in [NOTICE](NOTICE).
- **Nothing private:** no path of your computer, no password, nobody's data.

## Before you open a pull request

- [ ] `npm test` passes, and `npm run check` finds no fault in what you changed.
- [ ] You have looked at every screen that you changed, in both languages, wide and on a phone's size.
- [ ] One topic, and a few words on why.

GitHub runs the tests and the check once more. What you send in is under the project's [Apache-2.0 licence](LICENSE), as its section 5 says. Once it is taken in, it goes online by itself.
