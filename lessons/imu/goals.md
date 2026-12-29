# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in a), b), c), e) and f) stand nowhere in the lesson. Before this lesson the reader has done those on [angle, sine and cosine](../angle-sine-cosine/goals.md), [adding up](../adding-up/goals.md), [what comes to rest slowly](../comes-to-rest/goals.md), [mean and spread](../mean-and-spread/goals.md) and [UART, I2C, SPI](../bus/goals.md).

- a) say what an accelerometer shows at rest and in free fall, and find how far a board at rest leans that feels 0.34 g along and 0.94 g up, given a calculator with atan2;
- b) say what the accelerometer of a level robot makes of speeding up by 3 m/s², with the sum that gives the angle and which way it seems to lean;
- c) find how far a gyro has drifted after 10 minutes when it is wrong by 0.03°/s, and say what a rest at the start takes away and what not;
- d) say why the noise of a gyro is a small worry and its offset a large one;
- e) do one step of the complementary filter by hand: the angle was 10°, the gyro says 50°/s, dt is 0.01 s, the accelerometer says 14°, and the share is 0.98;
- f) choose the share for a loop of 0.004 s that is to trust the gyro for 0.8 s, and say what happens when the loop gets slower;
- g) say why yaw drifts although roll and pitch do not, and what a compass and a ready-made chip can do about it and what not;
- h) measure the slope of a ramp with an IMU, foretell what the ruler and a minute at rest will show, and name what to look at when they differ.

**The phone.** One screen of Build reads the motion sensor of the learner's own phone. It asks after a press only, says before that what is read and that it stays in the page, and stops with a press or as soon as the screen is left. **The owner of the course has to agree before this goes online.** It is all in [phone.js](phone.js), and the lesson is whole without it: its first lines say how to take it out.

**Tried so far:** four readings by test readers on 2026-12-29, two in Bangla and two in English, each by a new one. In the first d), g) and h) were "partly", in the second f), g) and h), in the third and the fourth h) alone. What 1 g is, how the share follows from τ, what a robot at rest leaves of an offset, and what to look at when the numbers differ were thin or stood behind a question, and were written again. h) stays "partly": the readers say that somebody who has never held a board will hardly get through installing, wiring and uploading alone, and that a phone shows no drift. They also found the screen on what 0.98 means dense, and why four times the time makes noise only twice as large is only linked. Single sentences were changed after the last reading, and nobody has read them since.

The program for the ESP32 ran on a computer with a stand-in for the chip, and on 2026-12-29 once in the simulator Wokwi, with its make-believe ESP32 and MPU-6050. The screen for the phone was tried with made-up readings: level, on a slope, with a no from the owner, and without a sensor.

**Still to be tried:** no person has read the lesson at all, on a computer or on a real phone. Nobody has done its Build part by hand: no real phone, no iPhone with its question, no ESP32 and no MPU-6050 was there. The 3° are the aim of the course, not a result, and all signals and all numbers of the example chip are computed.
