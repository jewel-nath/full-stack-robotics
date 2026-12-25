# What robotics jobs ask for

Counted on 2026-12-25 from the open postings that 38 makers of robots and drones publish on their own job boards: 1,675 postings, of which
**627 are for engineers and technicians, at 36 companies.** [The script](count-job-skills.py) reads the boards again in under a minute.

## By role

| Role | Postings | Name a degree | Of these, computer science or software | Named most, in % of the role's postings |
|---|---|---|---|---|
| Integration, test and field | 157 | 93 | 41 | debugging 73, Python 54, C++ 27, Linux 27, FMEA 22, simulation 21, bring-up 18, ROS 16 |
| Technician | 99 | 8 | 0 | debugging 84, harness and connectors 46, oscilloscope, logic analyzer or multimeter 31, calibration 26 |
| Mechanical | 80 | 54 | 3 | CAD 75, debugging 60, GD&T 51, FEA 50, tolerances 48, DFM or DFA 42, SolidWorks 42, thermal 30 |
| Electrical and PCB | 62 | 49 | 12 | debugging 85, PCB 71, power electronics 63, thermal 50, harness 47, DFM or DFA 44, oscilloscope 42, EMC 40 |
| Robot learning | 54 | 32 | 31 | Python 76, PyTorch 57, a PhD 46, C++ 46, simulation 39, JAX 33, reinforcement learning 30, TensorFlow 20 |
| Robotics software | 46 | 31 | 29 | C++ 78, Python 72, debugging 54, simulation 46, ROS 46, Linux 35, SLAM or localization 35, real-time software 33 |
| Firmware | 32 | 18 | 16 | C++ 94, debugging 84, bring-up 72, Linux 69, RTOS 62, oscilloscope 53, CAN bus 53, motor control 44 |
| Controls and motion | 29 | 17 | 8 | simulation 66, C++ 62, control 59, Python 52, debugging 52, dynamics 48, MPC 31, motion planning 31 |
| Manufacturing | 28 | 14 | 0 | debugging 68, CAD 50, DFM or DFA 50, GD&T 36, SolidWorks 32, tolerances 25 |
| Perception | 23 | 12 | 11 | C++ 70, calibration 70, debugging 57, computer vision 57, Python 52, SLAM 39, lidar 39, state estimation 35 |
| Simulation | 17 | 10 | 10 | C++ 76, Python 76, MuJoCo 59, Isaac 59, sim-to-real 53, dynamics 47, Gazebo 35 |

Naming a degree does not mean that one is needed: 136 of the 338 postings that name one add "or equivalent experience".

## What it means for the path

| Found | So |
|---|---|
| Where a robotics software job names a degree, computer science or software is among them in 29 of 31. For a mechanical job it is in 3 of 54, for an electrical one in 12 of 49 | for somebody who comes from programming, software is the open door |
| Debugging, root cause or troubleshooting stands in 418 of 627 postings, more than any other skill | every project has a fault to find, by hand before an AI is asked |
| Tools for the bench (95), harness and connectors (133) and bring-up (106) come before most software names | soldering, crimping, the oscilloscope and a first power-on are part of the path |
| Nav2 or MoveIt stands in 1 posting, ROS in 76. The names of the methods stand there: motion planning, SLAM, state estimation | learn the method, and use the package |
| Of 80 mechanical jobs 34 name SolidWorks, 19 NX, 19 CATIA, 10 Creo, 7 Onshape and none FreeCAD | FreeCAD is fine for a product of one's own. For a mechanical job, SolidWorks or Onshape comes on top |
| Of 62 electrical jobs 23 name Altium and 5 KiCad | the same for Altium |
| Boards are seldom named: STM32 in 7 of 627, Arduino in 3, ESP32 in 1. RTOS, CAN and motor control are | choose the board that is cheap and well documented |
| PyTorch 31 of 54 learning jobs, TensorFlow 11. OpenVINO 0 of 627 | PyTorch only |
| AI coding tools stand in 14 of 627 | nobody hires for them alone. They show in how fast one works |
| The place says "remote" in 32 of 627, nearly all of them only within the USA or Canada | from another country these jobs mean moving |

## In the companies' own words

Read on 2026-12-25. A posting disappears when the job is filled.

- **[1X, Mechanical Research Engineer](https://jobs.ashbyhq.com/1x/d809e53f-1687-4fa3-9b43-f5afddd64ff3):** "You can take a concept to a working, moving machine
  on your own", with agentic tools across design, analysis, firmware and test. It is this path in one sentence.
- **[Zipline, Electrical Engineer, New Products](https://www.zipline.com/open-roles/8109964003?gh_jid=8109964003):** asks for a "Project Portfolio (Most Important)", and cares about the decisions, the
  trouble on the way and the solutions, rough prototypes and failed tries included.
- **[Zipline, Mechanical Test Engineer](https://www.zipline.com/open-roles/7849130003?gh_jid=7849130003):** free-body diagrams and hand calculations stand beside FEA.
- **[Figure, AI Electrical Engineer](https://job-boards.greenhouse.io/figureai/jobs/4736906006):** builds AI tools for circuit work, and needs electronics and software in one person.
- **[Wayve](https://jobs.ashbyhq.com/wayve/25e804f4-e223-4dd4-ae7a-a718c1bb17cd) (self-driving cars) describes its interviews:** a call of 25 minutes; 2 hours on programming and the technical field; 3 hours on
  programming, software design and with the hiring manager; 30 minutes on values.

## Limits

- **Mostly American companies,** because these three services are used there. Nothing here is about Bangladesh, and little about Europe or Asia.
- **Words are counted, not needs.** A skill may be asked for as "nice to have". Two words were corrected after reading samples: "dynamics" had counted the name
  Boston Dynamics, and "real-time" what companies say about themselves.
- **Roles are sorted by the title,** by rules in the script. Managers, students' jobs and work away from the robot, such as sales or web pages, are left out.
- **What is really asked in interviews is not in here.** The pages with candidates' reports could not be read, and one page of "interview reports" was
  written by an AI, so neither is used.
