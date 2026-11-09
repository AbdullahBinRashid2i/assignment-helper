import { Course, Assignment, Announcement } from '../types';

export const MOCK_COURSES: Course[] = [
  {
    id: 'cs106a',
    name: 'CS 106A: Data Structures & Algorithms',
    section: 'Fall 2026',
    room: 'Turing Hall 302',
    instructor: 'Prof. Evelyn Vance',
    descriptionHeading: 'Foundations of algorithmic problem-solving and memory models',
    accentColor: '#2563EB',
    isLiveClassroom: false,
  },
  {
    id: 'engl210',
    name: 'ENGL 210: Critical Essay & World Literature',
    section: 'Section B',
    room: 'Humanities 114',
    instructor: 'Dr. Marcus Holloway',
    descriptionHeading: 'Comparative literary analysis and thesis-driven academic writing',
    accentColor: '#7C3AED',
    isLiveClassroom: false,
  },
  {
    id: 'bio204',
    name: 'BIO 204: Cellular & Molecular Biology Lab',
    section: 'Lab Group 3',
    room: 'BioSciences Annex 2',
    instructor: 'Dr. Sarah Lin',
    descriptionHeading: 'Laboratory investigations in enzymology and gene expression',
    accentColor: '#059669',
    isLiveClassroom: false,
  },
  {
    id: 'math120',
    name: 'MATH 120: Discrete Mathematics & Proofs',
    section: 'Section 1',
    room: 'Euler Hall 105',
    instructor: 'Prof. David Krum',
    descriptionHeading: 'Logic, mathematical induction, combinatorics, and graph theory',
    accentColor: '#D97706',
    isLiveClassroom: false,
  },
];

export const MOCK_ASSIGNMENTS: Assignment[] = [
  {
    id: 'assign-cs1',
    courseId: 'cs106a',
    courseName: 'CS 106A: Data Structures & Algorithms',
    title: 'Self-Balancing Binary Search Tree & AVL Rotations',
    category: 'code',
    dueDate: '2026-11-14',
    maxPoints: 100,
    description: `Implement an AVL tree in Python with insert, delete, and search methods. 
Your tree must maintain balance factor invariants (-1, 0, 1) and execute left, right, left-right, and right-left rotations in O(log N) time.
Requirements:
1. Complete the AVLTreeNode class with height and balance factor helpers.
2. Implement insert(key, value) handling duplicate keys with value replacement.
3. Implement self-balancing rotations: rotate_left and rotate_right.
4. Include unit tests demonstrating tree re-balancing after 10 sequential insertions.
Do not import external balancing libraries.`,
  },
  {
    id: 'assign-cs2',
    courseId: 'cs106a',
    courseName: 'CS 106A: Data Structures & Algorithms',
    title: 'Hash Map with Quadratic Probing Collision Resolution',
    category: 'code',
    dueDate: '2026-11-20',
    maxPoints: 80,
    description: `Construct a custom HashMap that dynamically resizes when load factor exceeds 0.75.
Implement quadratic probing: hash(key, i) = (h1(key) + c1*i + c2*i^2) % capacity.
Include edge-case handling for tombstones upon deletion.`,
  },
  {
    id: 'assign-engl1',
    courseId: 'engl210',
    courseName: 'ENGL 210: Critical Essay & World Literature',
    title: 'Comparative Essay: Modern Alienation in Kafka & Camus',
    category: 'essay',
    dueDate: '2026-11-15',
    maxPoints: 100,
    description: `Write a 1,200 to 1,500 word thesis-driven essay examining how Franz Kafka's 'The Metamorphosis' and Albert Camus's 'The Stranger' represent bureaucratic isolation and existential indifference.
Your essay must:
- State a clear, non-obvious thesis statement in the introduction.
- Closely analyze at least 4 specific textual excerpts (2 from each author).
- Synthesize how physical embodiment vs social estrangement drives the protagonists' detachment.
- Follow MLA 9th edition format with properly attributed in-text citations and Works Cited.`,
  },
  {
    id: 'assign-bio1',
    courseId: 'bio204',
    courseName: 'BIO 204: Cellular & Molecular Biology Lab',
    title: 'Enzyme Kinetics & Michaelis-Menten Analysis Lab Report',
    category: 'lab',
    dueDate: '2026-11-16',
    maxPoints: 75,
    description: `Prepare a full formal lab report documenting the effects of substrate concentration ([S]) and pH variations on Lactase activity.
Sections required:
1. Abstract (150-200 words summary)
2. Introduction with formal hypothesis predicting Vmax and Km changes under acidic conditions.
3. Materials and Methods in past-tense passive voice.
4. Results section featuring Lineweaver-Burk double reciprocal plots and calculated Km.
5. Discussion detailing sources of experimental error and biological significance.`,
  },
  {
    id: 'assign-math1',
    courseId: 'math120',
    courseName: 'MATH 120: Discrete Mathematics & Proofs',
    title: 'Problem Set 4: Strong Induction and Euler Tour Verification',
    category: 'math',
    dueDate: '2026-11-18',
    maxPoints: 50,
    description: `Complete the following proof exercises:
1. Prove by strong mathematical induction that every integer n >= 2 can be factored into a product of prime numbers.
2. Prove that a connected undirected graph G has an Eulerian circuit if and only if every vertex in G has an even degree.
Write clear, logically rigorous steps with stated base cases, inductive hypotheses, and concluding statements.`,
  },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-cs1',
    courseId: 'cs106a',
    courseName: 'CS 106A: Data Structures & Algorithms',
    updateTime: '2026-11-08T14:30:00Z',
    text: `Reminder: Midterm Project Milestones and Office Hours
Hey everyone, please remember that the AVL tree assignment due date is approaching this Friday at 11:59 PM.
Common issue from previous years: forgetting to update the height of parent nodes during rotations! Make sure your height recalculation happens after the pointers are updated.
Also, TA Austin will hold extra debugging office hours Thursday from 4 PM - 7 PM in Turing Lab 102.
Late policy: 10% penalty per 24 hours, maximum 48 hours late allowed.`,
  },
  {
    id: 'ann-engl1',
    courseId: 'engl210',
    courseName: 'ENGL 210: Critical Essay & World Literature',
    updateTime: '2026-11-07T09:15:00Z',
    text: `Writing Workshop Guidelines for Friday
Please bring 2 printed copies of your working thesis statement and your outline for the Kafka/Camus comparative paper to class this Friday.
We will conduct peer review circles focusing specifically on counter-argument integration.
If you are struggling with finding secondary sources, the university library portal has JSTOR and Project MUSE access guides posted under Class Resources.`,
  },
  {
    id: 'ann-bio1',
    courseId: 'bio204',
    courseName: 'BIO 204: Cellular & Molecular Biology Lab',
    updateTime: '2026-11-06T16:00:00Z',
    text: `Spectrophotometer Calibration & Lab Data Uploads
The raw optical density (OD) readings from Tuesday's lab have now been aggregated into the shared spreadsheet.
Please double check that you blanked with the enzyme buffer before computing your delta absorbance per minute.
Remember that safety eyewear is strictly mandatory next week for the DNA extraction lab!`,
  },
];
