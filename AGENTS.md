# Guide for AI agents, and for whoever works with one

Full Stack Robotics is a course from programmer to full stack robotics engineer, with interactive lessons in Bangla and English for everybody. [README.md](README.md) says what is where, [CONTRIBUTING.md](CONTRIBUTING.md) names the commands and what a change has to keep.

- **This project stands alone.** It belongs to no company and to no other project. Name nobody's private project here, and no path of one computer.
- **Before making or changing a lesson,** read [docs/make-a-lesson.md](docs/make-a-lesson.md), [docs/look.md](docs/look.md) and [docs/words.md](docs/words.md): what each colour means, how one writes for somebody who knows nothing, and what must pass before a lesson is finished.
- **Two languages, one content.** `docs/course.bn.md` and `docs/course.en.md` say the same line by line, and so do the two halves of a lesson's `words.js`. Whoever changes one changes the other. Bangla stands in the course alone: in its page `docs/course.bn.md`, in the words of the lessons and of the pages round them. README, docs, code, comments and commits are in English. And in Bangla text the terms stay English: [docs/words.md](docs/words.md#two-languages).
- **Titles and the order of the lessons** stand in the two pages of the course. After a change there run `npm run list`; `lessons/list.js` is written by it and never by hand.
- **Facts come from the [Robotics Wiki](https://github.com/jewel-nath/robotics-wiki),** on the web or beside this folder as `../robotics-wiki`. Read it, change nothing there: it is a project of its own.
- **Say what each number is:** measured, computed, a maker's figure or assumed. A computed figure is never called measured.
- **After every change** run `npm test`, and `npm run check` for what you touched. Say honestly what you did not check.
- **Commit, push and publish only when the person you work for says so.** What reaches `main` goes online by itself. Jewel Nath, who began the course, has the last word on what is taken in.
