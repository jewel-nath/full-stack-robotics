"""Count which skills robotics companies ask for, from the open postings on their public job boards.

    python count-job-skills.py

It reads Greenhouse, Lever and Ashby, which publish each company's open jobs as JSON for anybody, and prints Markdown tables.
It needs Python 3.10 or newer and nothing else, sends only the names of the boards, and keeps no posting.
"""

from __future__ import annotations

import html
import json
import re
import sys
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

# Makers of robots and drones. Each board was opened on 2026-12-25 to see that it belongs to the robot company and not to another of the
# same name. Companies of self-driving cars are left out: they are large, and their jobs would cover all others.
BOARDS = {
    "greenhouse": """agilityrobotics apptronik diligentrobotics figureai flyzipline formic intrinsicrobotics locusrobotics nimblerobotics
        pathrobotics ruggedrobotics skildai-careers""",
    "lever": "anybotics boxbot brightmachines dexterity field-ai picklerobot",
    "ashby": """1x bedrock-robotics built-robotics cobot contoro dyna-robotics gecko-robotics generalist glacier machina-labs maticrobots
        openmind physicalintelligence serverobotics skydio standardbots sunday terranova thebotcompany zeromatter""",
}
ADDRESS = {
    "greenhouse": "https://boards-api.greenhouse.io/v1/boards/{}/jobs?content=true",
    "lever": "https://api.lever.co/v0/postings/{}?mode=json",
    "ashby": "https://api.ashbyhq.com/posting-api/job-board/{}",
}

# A title with one of these words is no engineering job on the robot itself.
OTHER_WORK = r"""recruit|talent|account(ant|ing|\ exec|\ manager)|sales|marketing|counsel|legal|financ|fp&a|payroll|people|human\ resource|\bhr\b|office
    |executive\ (assistant|business)|customer\ (success|support|experience|service)|communications|brand|designer(?!.*(mechanical|electrical))|ux
    |ui\ |copywrit|social\ media|content|procurement|buyer|sourcing|supply\ (chain|manager)|commodity|logistics\ (?!.*engineer)|warehouse
    |policy\ (manager|lead)|government|public\ affairs|real\ estate|facilities|security\ (guard|officer|engineer)|driver|operator
    |pilot(?!.*engineer)|flight\ ops|general\ (application|resume|interest)|don.t\ see|something\ else|everything\ else|controller$|compliance
    |audit|insurance|tax|treasury|product\ (manager|marketing|lead|management)|(program|project)\ manager|tpm|chief\ of\ staff
    |business\ (development|operations|analyst)|partnership|strategy|analyst|annotat|label|data\ collect
    |teleoperat(or|ion\ (operator|specialist|associate))|front.?end|back.?end|full.?stack|web\ |ios|android|mobile\ (engineer|developer|app)
    |it\ (engineer|support|specialist|admin)|help\ ?desk|salesforce|erp|netsuite|site\ reliability|devops|cloud
    |platform\ engineer(?!.*(embedded|robot))|data\ (engineer|scientist|platform|infra)|infrastructure|cyber|network\ engineer
    |developer\ (productivity|experience)|artist|photograph|video(?!\ |.*engineer)|chef|cook|janitor|clean|nurse|medical|community|events?
    |investor|admin|coordinator|scheduler|dispatcher|inventory|material\ (handler|planner)|planner(?!.*(motion|path))|receiv|shipping|trainer
    |training\ (specialist|manager)|instructor|writer|economist|benefits|immigration|workplace|privacy|litigation|patent|corporate"""
LEADER = r"\b(manager|director|head\ of|vp|vice\ president|chief|supervisor|principal\ investigator|tlm|mba)\b"
NOT_ON_A_ROBOT = r"""(material|operations|production)\ planning|marketplace|support\ specialist|\bstudio\b|supplier|video\ producer
    |biomech|fiber|polymer|search|enablement|voice|data\ steward"""
STUDENT = r"\bintern(ship)?\b"

ROLES = [  # the first that fits the title wins
    ("Technician", r"technician|assembler|machinist|mechanic\b"),
    ("Firmware", r"firmware|embedded|\bbsp\b|device\ driver|microcontroller|\bfpga\b|asic|\brtl\b"),
    ("Electrical and PCB", r"""electrical|electronic|hardware\ engineer|\bpcb|power\ (electronics|engineer|systems)|battery|harness|\bemc\b|\bee\b
        |signal\ integrity|analog|circuit"""),
    ("Controls and motion", r"control|dynamics|locomotion|whole.?body|motion\ planning|gnc|guidance|state\ estimation"),
    ("Mechanical", r"mechanical|mechatronic|actuator|gearbox|motor\ design|design\ engineer|structur|thermal|hand\ design|soft\ ?goods|cad\b|tooling|materials"),
    ("Simulation", r"simulat|\bsim\b|sim2real"),
    ("Robot learning", r"""machine\ learning|\bml\b|\bai\b|learning|research\ (scientist|engineer)|scientist|foundation\ model|\bvla\b|\brl\b|imitation
        |world\ model|applied\ research|researcher"""),
    ("Perception", r"perception|vision|slam|locali[sz]ation|mapping|lidar|camera|radar|sensor|calibration"),
    ("Integration, test and field", r"""field|deploy|integration|solutions|application(s)?\ engineer|test|validation|verification|quality|reliability
        |\bhil\b|commission|support\ engineer|systems?\ engineer|safety"""),
    ("Manufacturing", r"manufactur|process\ engineer|npi|production|industrial\ engineer|industriali[sz]ation"),
    ("Robotics software", r"""robot|autonom|navigation|manipulation|grasp|behavio|motion|teleop|humanoid|helix|flight\ software|real.?time|runtime
        |middleware|onboard|drone|\buav|c\+\+"""),
]

SKILLS = {  # (pattern, whether capitals count)
    "C++": (r"C\+\+", True),
    "Python": (r"\bpython\b", False),
    "Rust": (r"\bRust\b", True),
    "Linux": (r"\blinux\b|ubuntu", False),
    "Docker": (r"docker|containeri[sz]|\bcontainers\b", False),
    "CI/CD": (r"\bCI/CD|\bCI\b|[Cc]ontinuous\ integration", True),
    "ROS": (r"\bROS\ ?-?2?\b|[Rr]obot\ [Oo]perating\ [Ss]ystem", True),
    "Nav2 or MoveIt": (r"\bnav2\b|navigation2|moveit", False),
    # not "real-time 3D mapping" or "real-time decisions", which stand in the companies' words about themselves
    "real-time software": (r"real[- ]?time\ (embedded|control|system|software|operating|constraint|requirement|firmware|linux|behaviou?r|correct|code|loop"
                           r"|kernel|performance|fieldbus|c\+\+|robotic\ systems)", False),
    "control": (r"control\ theory|controls?\ (design|algorithms?|systems?|engineering)|(feedback|classical|optimal)\ control", False),
    "MPC": (r"\bMPC\b|[Mm]odel[- ][Pp]redictive", True),
    "dynamics": (r"(?<!boston)(?<!boston\ )(?<!team\ )dynamics", False),
    "kinematics": (r"kinematic", False),
    "motion planning": (r"(motion|path)\ planning|trajectory\ (planning|generation|optimi[sz]ation)", False),
    "SLAM or localization": (r"\bslam\b|locali[sz]ation", False),
    "state estimation": (r"state\ estimation|kalman|\bekf\b|\bukf\b|factor\ graph|gtsam", False),
    "calibration": (r"calibrat", False),
    "computer vision": (r"computer\ vision|opencv", False),
    "lidar": (r"lidar", False),
    "simulation": (r"simulat", False),
    "Isaac": (r"\bisaac\b", False),
    "MuJoCo": (r"mujoco|\bmjx\b", False),
    "Gazebo": (r"gazebo", False),
    "sim-to-real": (r"sim[- ]?(to|2)[- ]?real", False),
    "PyTorch": (r"pytorch", False),
    "TensorFlow": (r"tensorflow", False),
    "JAX": (r"\bJAX\b", True),
    "OpenVINO": (r"openvino", False),
    "reinforcement learning": (r"reinforcement\ learning|\bRL\b", False),
    "imitation learning": (r"imitation\ learning|behaviou?r(al)?\ cloning|learning\ from\ demonstration", False),
    "VLA or VLM": (r"\bvlas?\b|vision[- ]language|\bvlms?\b", False),
    "RTOS": (r"\brtos\b|freertos|zephyr|\bqnx\b|threadx", False),
    "STM32": (r"stm32", False),
    "Arduino": (r"arduino", False),
    "ESP32": (r"esp32", False),
    "CAN bus": (r"""\bCAN[- ]?(bus|FD|open|network|communication|protocol)
        |(SPI|I2C|I²C|UART|LIN|EtherCAT|RS-?\d{3}|Ethernet|USB|PCIe)\)?[,/;]?\ ?(and\ |or\ |&\ ?)?\bCAN\b
        |\bCAN\b[,/]\ ?(SPI|I2C|I²C|UART|LIN|EtherCAT|RS|Ethernet|USB|and|or)""", True),
    "motor control": (r"motor\ (control|drive)|\bfoc\b|field[- ]oriented|\bbldc|brushless|\bpmsm", False),
    "oscilloscope, logic analyzer or multimeter": (r"oscilloscope|logic\ analy[sz]er|multimeter", False),
    "bring-up": (r"bring[- ]?up", False),
    "PCB": (r"\bpcba?s?\b|circuit\ board|board\ (design|layout|bring)", False),
    "power electronics": (r"power\ (electronics|conver|suppl|distribution|management|stage)|dc[-/\ ]?dc|\bbuck\b|mosfet|\bgan\b", False),
    "EMI or EMC": (r"\bemi\b|\bemc\b", False),
    "harness and connectors": (r"harness|connector|wiring", False),
    "Altium": (r"altium", False),
    "KiCad": (r"kicad", False),
    "CAD": (r"\bcad\b|solid\ ?works|onshape|\bcreo\b|catia", False),
    "SolidWorks": (r"solid\ ?works", False),
    "NX": (r"\bNX\b", True),
    "CATIA": (r"catia", False),
    "Creo": (r"\bcreo\b", False),
    "Onshape": (r"onshape", False),
    "Fusion": (r"fusion\ ?360|autodesk\ fusion", False),
    "FreeCAD": (r"freecad", False),
    "GD&T": (r"gd\ ?(&|and)\ ?t\b|geometric\ dimension", False),
    "tolerances": (r"toleranc", False),
    "FEA": (r"\bfea\b|finite\ element|ansys|abaqus", False),
    "DFM or DFA": (r"\bdf(ma?|a|x)\b|design\ for\ (manufactur|assembl)", False),
    "3D printing": (r"3d[- ]print|additive", False),
    "injection moulding": (r"mou?ld(ed|ing)", False),
    "thermal": (r"\bthermal", False),
    "debugging": (r"debug|root[- ]cause|troubleshoot", False),
    "FMEA": (r"\bd?fmea\b|failure\ mode", False),
    "functional safety": (r"functional\ safety|iso\ ?(13849|26262|10218|13482|12100)|iec\ ?61508", False),
    "AI coding tools": (r"claude|\bcursor\b|copilot|\bcodex\b|windsurf|coding\ agents?|agentic\ (coding|develop|engineer|tool|workflow)"
                        r"|ai[- ](assisted|native|enabled)\ (coding|develop|engineer|software|tool|workflow)|ai\ (coding|agents)", False),
    "a degree": (r"bachelor|\bb\.?s\.?\b|\bbsc\b|master.s|\bm\.?s\.?\b|\bph\.?d", False),
    "a PhD": (r"\bph\.?d", False),
}
DEGREE_LINE = r"[^\n.;]*(?:bachelor|\bb\.?s\.?c?\b|master.s|\bm\.?s\.?\b|ph\.?d|degree)[^\n;]*"
COMPUTER_SCIENCE = r"computer\ (science|engineering)|\bcs\b|software"


def compiled(pattern: str, capitals: bool = False) -> re.Pattern:
    return re.compile(pattern, re.X | (0 if capitals else re.I))


OTHER_WORK, LEADER, NOT_ON_A_ROBOT, STUDENT = map(compiled, (OTHER_WORK, LEADER, NOT_ON_A_ROBOT, STUDENT))
ROLES = [(name, compiled(pattern)) for name, pattern in ROLES]
SKILLS = {name: compiled(*rule) for name, rule in SKILLS.items()}
DEGREE_LINE, COMPUTER_SCIENCE = compiled(DEGREE_LINE), compiled(COMPUTER_SCIENCE)


def plain(raw: str | None) -> str:
    raw = html.unescape(html.unescape(raw or ""))
    raw = re.sub(r"(?i)</(p|li|h\d|div|ul)>|<br\s*/?>", "\n", raw)
    return re.sub(r"[ \t\xa0]+", " ", re.sub(r"<[^>]+>", " ", raw)).strip()


def postings(board: tuple[str, str]) -> list[dict]:
    """The open jobs of one company: title, place and text."""
    service, company = board
    request = urllib.request.Request(ADDRESS[service].format(company), headers={"User-Agent": "job-skill-count"})
    with urllib.request.urlopen(request, timeout=40) as answer:
        data = json.load(answer)
    if service == "greenhouse":
        found = [(job["title"], (job.get("location") or {}).get("name"), plain(job.get("content"))) for job in data["jobs"]]
    elif service == "ashby":
        found = [(job["title"], job.get("location"), job.get("descriptionPlain") or plain(job.get("descriptionHtml"))) for job in data["jobs"]]
    else:
        found = [(job["text"], (job.get("categories") or {}).get("location"),
                  "\n".join([job.get("descriptionPlain") or "", *(f"{part['text']}\n{plain(part['content'])}" for part in job.get("lists") or []),
                             job.get("additionalPlain") or ""])) for job in data]
    return [{"company": company, "title": re.sub(r"\s+", " ", title).strip(), "place": place or "", "text": text} for title, place, text in found]


def role(title: str) -> str | None:
    """The role of a posting by its title, or None when it is no engineer's or technician's job on the robot."""
    name, technician = ROLES[0]
    if technician.search(title):
        return None if LEADER.search(title) else name
    if OTHER_WORK.search(title) or LEADER.search(title) or NOT_ON_A_ROBOT.search(title):
        return None
    return next((name for name, pattern in ROLES[1:] if pattern.search(title)), None)


def chosen(jobs: list[dict]) -> list[dict]:
    """One posting per company and title, engineers and technicians only, without student jobs."""
    seen, kept = set(), []
    for job in jobs:
        bare = re.sub(r"[\W_]+", " ", re.sub(r"[(\[].*?[)\]]", "", job["title"])).strip().lower()
        if (job["company"], bare) in seen:
            continue
        seen.add((job["company"], bare))
        job["role"] = role(job["title"])
        if job["role"] and len(job["text"]) >= 600 and not STUDENT.search(job["title"]):
            job["skills"] = {name for name, pattern in SKILLS.items() if pattern.search(job["text"])}
            kept.append(job)
    return kept


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    boards = [(service, company) for service, names in BOARDS.items() for company in names.split()]
    with ThreadPoolExecutor(8) as pool:
        jobs = [job for found in pool.map(postings, boards) for job in found]
    kept = chosen(jobs)
    print(f"{len(jobs)} open postings on {len(boards)} boards; {len(kept)} for engineers and technicians, at {len({job['company'] for job in kept})} companies\n")

    print("| Role | Postings | Name a degree | Computer science among them | Skills named most, in % of its postings |\n|---|---|---|---|---|")
    for name, count in Counter(job["role"] for job in kept).most_common():
        part = [job for job in kept if job["role"] == name]
        named = Counter(skill for job in part for skill in job["skills"])
        degree, _ = named.pop("a degree", 0), named.pop("AI coding tools", 0)
        computer = sum("a degree" in job["skills"] and any(map(COMPUTER_SCIENCE.search, DEGREE_LINE.findall(job["text"]))) for job in part)
        print(f"| {name} | {count} | {degree} | {computer} | {', '.join(f'{skill} {n / count:.0%}' for skill, n in named.most_common(12))} |")

    total = Counter(skill for job in kept for skill in job["skills"])
    print("\n| Skill | Postings |\n|---|---|")
    for skill in sorted(SKILLS, key=lambda one: -total[one]):
        print(f"| {skill} | {total[skill]} |")

    remote = [job["place"] for job in kept if re.search("remote", job["place"], re.I)]
    print(f"\nThe place says remote in {len(remote)}: {dict(Counter(remote).most_common())}")


if __name__ == "__main__":
    main()
