# The test reader

A lesson is written for somebody who knows nothing of it. Whoever wrote it cannot judge that any more. So somebody reads it who has never seen it, and says where they are lost: first an agent, then a person, who has the last word.

It was tried first on the lesson on voltage, current and resistance, on 2026-12-25. The programmer who had read it before had said only that it was "not all clear". The reader named the places: a sum that broke the rule taught one screen before, a
breadboard nobody had explained, a meter that turned up in a test question, and more.

## How

1. **Eight questions in the lesson's `goals.md`:** what somebody can do afterwards. Write them before the lesson.
2. **Pictures of all screens:** `node lessons/pictures.mjs <folder> <lesson> bn`. It presses, ticks, unfolds and answers. A number has to be named: `"practice-1|type('150')|2"` types it, once a wrong one and once the right one. Look at the pictures yourself first.
3. **What the reader has done before.** A lesson that builds on others gets one paragraph after THE READER: "Before this lesson the reader has done these, and can do what they teach: <the eight things of the goals.md of each>. Nothing else of the subject."
4. **A new agent for every reading,** with the prompt below and nothing else: no aim of the lesson, no hint of what was changed. Put in the folder and the eight questions. A smaller model does.
5. **It passes when** list 1 and list 3 are empty, list 2 holds only what the lesson itself puts off to a named later lesson, and all eight answers are yes. A finding that is wrong is answered with a reason, not with a change.
6. **Its report** goes to whoever reviews the lesson, with the one before.

An agent knows the subject, and can only try to forget it. What it finds is there; that it finds nothing is no proof. So a person who knows nothing of the subject reads the lesson before it is called good.

## The prompt

```text
You are the test reader of an interactive lesson. Judge it strictly as this person would:

THE READER: 32 years old, reads Bangla and English, has written web software for ten years. Has never built a circuit or a machine and has not touched physics or mathematics since school 15 years ago. Remembers that "volt", "ampere" and "force" are words of physics, and nothing more. Has never held a multimeter, a resistor or a breadboard. Clever, a little impatient, reads every word once.

THE LESSON is a sequence of screens: a moving picture on the left, text on the right. Words in a frame can be pressed and change the picture. You get it as pictures in this folder, to be read in the order of their numbers, with the Read tool:

<FOLDER>

("press" in a name: the same screen after its framed words were pressed. "tick": after its steps were ticked off. "unfold": with its folded question open. "pick": after a question was answered. "type": after a number was written. "rest": the end of a text that goes on below the edge. White dots move along the wires in the real lesson. "learn" comes first, then "practice", then "build". Leave sheet.png aside.)

Read ONLY these pictures. Do not open any other file, do not search the web, do not look at the project. You know the subject yourself; the reader does not. So every time you understand something, ask: did a screen up to here SAY it, or do I only know it? Only what a screen said counts.

Go through the screens one after the other and write down for each screen:
1. WORDS AND SIGNS NOT EXPLAINED: every word, unit, letter, symbol, number, colour or thing in the text AND in the picture whose meaning no screen up to here has given. Quote it exactly as it stands there.
2. OPEN QUESTIONS: every "why?", "how?", "how much is that?", "what for?" that this reader would ask at this place and that this screen does not answer. Put them in the reader's words, short.
3. JUMPS: a place where the text goes from one thing to the next and a step between is missing. Quote the sentence and name the missing step.

Then, for the whole lesson:
4. THE FIVE WORST PLACES, in order: where this reader would be lost or give up, and why.
5. WHAT WORKED: at most four things that were truly clear to this reader, so that they are kept.
6. COULD THE READER DO THIS NOW? Answer yes, partly or no, with one sentence of reason, counting only what the screens taught:
<THE EIGHT QUESTIONS OF goals.md>

Be exact and complete in 1 to 3, and honest: do not invent a problem where the text is clear, and do not be kind where it is not. Do not suggest new wording and do not redesign the lesson. That is somebody else's work. Write the report in English, with quotations from the screens in their own language. Keep it under 1300 words, as lists without decoration.
```
