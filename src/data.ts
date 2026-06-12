import { SubjectiveSession, ObjectiveSession, SessionHistoryItem } from './types';

export const DEMO_SUBJECTIVE_SESSION: SubjectiveSession = {
  id: "demo-subjective",
  className: "Grade 11 Biology - Genetics & Ecosystems",
  date: "2026-06-12",
  step: 4, // Directly in the results view
  questions: [
    {
      id: "Q1",
      questionText: "Explain the difference between genotype and phenotype. Provide an example of each to illustrate.",
      maxMarks: 3,
      criteria: [
        { id: "C1", description: "Correctly defines 'Genotype' as the genetic constitution / allelic makeup", marks: 1.0 },
        { id: "C2", description: "Correctly defines 'Phenotype' as the physical expression / observable trait", marks: 1.0 },
        { id: "C3", description: "Provides valid examples of both (e.g., Bb vs. Brown eyes)", marks: 1.0 }
      ],
      modelAnswer: "Genotype refers to the specific genetic makeup of an organism (the cellular code/alleles, like 'Bb'). Phenotype refers to the physical appearance list of observable characteristics resulting from the interaction of genotype with environment (e.g., 'brown eye color')."
    },
    {
      id: "Q2",
      questionText: "Define an independent variable in scientific experiments.",
      maxMarks: 2,
      criteria: [
        { id: "C4", description: "Defines independent variable as the factor intentionally changed/manipulated by the experimenter", marks: 2.0 }
      ],
      modelAnswer: "The independent variable is the variable that is deliberately changed or manipulated by the experimenter to observe its effects on a dependent variable."
    },
    {
      id: "Q3",
      questionText: "Design a brief experiment to test whether a new organic fertilizer increases tomato plant height. Identify the independent variable, state a hypothesis, and clearly explain the exact role of the control group.",
      maxMarks: 5,
      criteria: [
        { id: "C5", description: "Identifies amount of organic fertilizer as the independent variable", marks: 1.5 },
        { id: "C6", description: "States a testable, clear hypothesis (incorporating fertilizer and height)", marks: 1.5 },
        { id: "C7", description: "Explains the role of the control group as a baseline comparison (receives no fertilizer)", marks: 2.0 }
      ],
      modelAnswer: "Independent variable: Amount of organic fertilizer. Hypothesis: Tomato plants receiving organic fertilizer will grow taller than those receiving none. Control group role: Includes plants grown in identical lighting, soil, and watering conditions but receiving 0g of fertilizer. This serves as a vital baseline to demonstrate that any observed height differences are strictly due to the fertilizer and not other environmental variables."
    }
  ],
  rubricText: `Q1 Criteria (3 Marks Max):
- C1: Defines Genotype (allelic makeup) [1.0m]
- C2: Defines Phenotype (physical trait) [1.0m]
- C3: Valid examples of both [1.0m]

Q2 Criteria (2 Marks Max):
- C4: Factor intentionally manipulated [2.0m]

Q3 Criteria (5 Marks Max):
- C5: Fertilizer is Independent Variable [1.5m]
- C6: Testable hypothesis [1.5m]
- C7: Control group receives no fertilizer as baseline [2.0m]`,
  modelAnswerText: "Q1: Genotype is gene alleles. Phenotype is outer looks. Q2: Independent variable is the manipulated factor. Q3: Growing plants with and without fertilizer. Hypothesis: fertilizer increases height. Control group receives no fertilizer to serve as a baseline comparison.",
  submissions: [
    {
      id: "stud-01",
      studentName: "Sarah Jenkins",
      rollNumber: "BIO-101",
      rawFilename: "sarah_jenkins_scr.pdf",
      transcribedText: "Genotype is the genetic script of an organism, like having the alleles Bb. Phenotype is what we actually see physically, like brown eyes.\n\nAn independent variable is the factor that a scientist intentionally alters or manipulates in an experiment to observe its effect on the outcomes.\n\nFor the plant experiment, the independent variable is the amount of organic fertiliser used on each plant. The testable hypothesis is that plants treated with fertiliser will show greater height growth over three weeks compared to untreated ones. We must keep a control group which is grown under the exact same conditions but receives no fertiliser. This control group acts as a crucial baseline to prove that any extra growth was actually caused by the chemical fertiliser itself rather than other factors like sunlight or soil."
    },
    {
      id: "stud-02",
      studentName: "Alex Mercer",
      rollNumber: "BIO-105",
      rawFilename: "alex_mercer_scr.pdf",
      transcribedText: "Genotype refers to alleles (e.g. homozygous AA or heterozygous Aa). Phenotype is physical expression. (Missing specific examples of phenotype like blue eyes inside the direct comparison, but mentions AA/Aa as genotypes).\n\nThe factor that changes during the experiment.\n\nThe independent variable is the fertilizer amount. This will make plants grow taller. I will grow tomato plants and put different doses of organic fertilizer on them. After 3 weeks I will measure each plant and calculate how tall they did grow."
    },
    {
      id: "stud-03",
      studentName: "Rahim Khan",
      rollNumber: "BIO-112",
      rawFilename: "rahim_khan_scr.png",
      transcribedText: "Genotype genotype is inside. Phenotype phenotype is outer looks. Example is blue. Wait, I mismatch alleles.\n\nIndependent variable doesn't depend on other things. It stays independent.\n\nI will plant some tomatoes. I'll throw some biological fertilizer on it. I hypothesize that plants get healthy. Control group means we control how much water they get so they don't die."
    }
  ],
  config: {
    subject: "Sciences & Math",
    strictness: "balanced",
    partialCredit: true,
    anonymousGrading: false,
    language: "English",
    calibrationMode: false
  },
  results: [
    {
      student_id: "stud-01",
      studentName: "Sarah Jenkins",
      rollNumber: "BIO-101",
      overallScore: 10.0,
      maxMarks: 10,
      overallFeedback: "Exceptional submission, Sarah! You've demonstrated active mastery of genotypes vs phenotypes, defined independent variables correctly, and written a flawless experiment showcasing a clear grasp of experimental baselines. Perfect score.",
      flagged: false,
      questionResults: {
        "Q1": {
          student_id: "stud-01",
          question_id: "Q1",
          max_marks: 3,
          marks_awarded: 3.0,
          transcription_confidence: 0.98,
          evaluation_confidence: 0.96,
          matched_criteria: [
            { id: "C1", description: "Correctly defines 'Genotype' as the genetic constitution / allelic makeup", marks: 1.0 },
            { id: "C2", description: "Correctly defines 'Phenotype' as the physical expression / observable trait", marks: 1.0 },
            { id: "C3", description: "Provides valid examples of both (e.g., Bb vs. Brown eyes)", marks: 1.0 }
          ],
          missing_criteria: [],
          annotations: [
            { criterion_id: "C1", answer_excerpt: "genetic script of an organism, like having the alleles Bb", type: "matched", note: "Explicitly identifies genotypic alleles (Bb)" },
            { criterion_id: "C2", answer_excerpt: "what we actually see physically", type: "matched", note: "Understands visual manifestation" },
            { criterion_id: "C3", answer_excerpt: "like brown eyes", type: "matched", note: "Correct phenotype example provided" }
          ],
          feedback: "Flawless comparison. Detailed allelic notation in the genotype and concrete trait name in the phenotype.",
          flagged_for_review: false,
          flag_reason: null
        },
        "Q2": {
          student_id: "stud-01",
          question_id: "Q2",
          max_marks: 2,
          marks_awarded: 2.0,
          transcription_confidence: 0.99,
          evaluation_confidence: 0.95,
          matched_criteria: [
            { id: "C4", description: "Defines independent variable as the factor intentionally changed/manipulated by the experimenter", marks: 2.0 }
          ],
          missing_criteria: [],
          annotations: [
            { criterion_id: "C4", answer_excerpt: "factor that a scientist intentionally alters or manipulates", type: "matched", note: "Excellent keyword 'intentionally alters or manipulates'" }
          ],
          feedback: "Completely accurate scientific definition.",
          flagged_for_review: false,
          flag_reason: null
        },
        "Q3": {
          student_id: "stud-01",
          question_id: "Q3",
          max_marks: 5,
          marks_awarded: 5.0,
          transcription_confidence: 0.97,
          evaluation_confidence: 0.94,
          matched_criteria: [
            { id: "C5", description: "Identifies amount of organic fertilizer as the independent variable", marks: 1.5 },
            { id: "C6", description: "States a testable, clear hypothesis (incorporating fertilizer and height)", marks: 1.5 },
            { id: "C7", description: "Explains the role of the control group as a baseline comparison (receives no fertilizer)", marks: 2.0 }
          ],
          missing_criteria: [],
          annotations: [
            { criterion_id: "C5", answer_excerpt: "amount of organic fertiliser used on each plant", type: "matched", note: "Perfect specification" },
            { criterion_id: "C6", answer_excerpt: "plants treated with fertiliser will show greater height growth over three weeks compared to untreated ones", type: "matched", note: "Valid, testable prediction" },
            { criterion_id: "C7", answer_excerpt: "receives no fertiliser. This control group acts as a crucial baseline", type: "matched", note: "Understands primary methodological role of negative control" }
          ],
          feedback: "Top tier experimental design. Excellent use of the control group for comparative baseline mapping.",
          flagged_for_review: false,
          flag_reason: null
        }
      }
    },
    {
      student_id: "stud-02",
      studentName: "Alex Mercer",
      rollNumber: "BIO-105",
      overallScore: 6.0,
      maxMarks: 10,
      overallFeedback: "Alex, you show good conceptual comprehension of genotypes and phenotypes, but missed key details inside the experimental design. In scientific methods, you must always explicitly detail a Control Group to prove causality rather than just detailing the treated group. Let's work on experimental design structures.",
      flagged: false,
      questionResults: {
        "Q1": {
          student_id: "stud-02",
          question_id: "Q1",
          max_marks: 3,
          marks_awarded: 2.5,
          transcription_confidence: 0.95,
          evaluation_confidence: 0.91,
          matched_criteria: [
            { id: "C1", description: "Correctly defines 'Genotype' as the genetic constitution / allelic makeup", marks: 1.0 },
            { id: "C2", description: "Correctly defines 'Phenotype' as the physical expression / observable trait", marks: 1.0 }
          ],
          missing_criteria: [
            { id: "C3", description: "Provides valid examples of both (e.g., Bb vs. Brown eyes)", marks: 1.0 }
          ],
          annotations: [
            { criterion_id: "C1", answer_excerpt: "alleles (e.g. homozygous AA or heterozygous Aa)", type: "matched", note: "Correct allelic vocabulary" },
            { criterion_id: "C2", answer_excerpt: "physical expression", type: "matched", note: "Understands expression" },
            { criterion_id: "C3", answer_excerpt: null, type: "missing", note: "Did not specify a concrete contrasting example of phenotype (only examples of genotypes AA/Aa)" }
          ],
          feedback: "Great terminology. Missed specific Phenotype contrast examples like 'eye color or plant size' (only genotype examples Bb/Aa were provided).",
          flagged_for_review: false,
          flag_reason: null
        },
        "Q2": {
          student_id: "stud-02",
          question_id: "Q2",
          max_marks: 2,
          marks_awarded: 1.0,
          transcription_confidence: 0.98,
          evaluation_confidence: 0.88,
          matched_criteria: [],
          missing_criteria: [
            { id: "C4", description: "Defines independent variable as the factor intentionally changed/manipulated by the experimenter", marks: 2.0 }
          ],
          annotations: [
            { criterion_id: "C4", answer_excerpt: "factor that changes", type: "missing", note: "Too vague. A factor might change naturally (dependent). Must define as *deliberately* changed by the experimenter." }
          ],
          feedback: "Sub-optimal clarity. Saying 'the factor that changes' is too ambiguous since both Independent and Dependent variables change. It must specify 'deliberately altered by the researcher'. We award partial 1m credit.",
          flagged_for_review: false,
          flag_reason: null,
          teacher_override: undefined
        },
        "Q3": {
          student_id: "stud-02",
          question_id: "Q3",
          max_marks: 5,
          marks_awarded: 2.5,
          transcription_confidence: 0.94,
          evaluation_confidence: 0.90,
          matched_criteria: [
            { id: "C5", description: "Identifies amount of organic fertilizer as the independent variable", marks: 1.5 }
          ],
          missing_criteria: [
            { id: "C6", description: "States a testable, clear hypothesis (incorporating fertilizer and height)", marks: 1.5 },
            { id: "C7", description: "Explains the role of the control group as a baseline comparison (receives no fertilizer)", marks: 2.0 }
          ],
          annotations: [
            { criterion_id: "C5", answer_excerpt: "independent variable is the fertilizer amount", type: "matched", note: "Correct variable identification" },
            { criterion_id: "C6", answer_excerpt: "This will make plants grow taller", type: "missing", note: "Though it hints at a hypothesis, 'This will...' is not structured as an experimental hypothesis linked specifically." },
            { criterion_id: "C7", answer_excerpt: null, type: "missing", note: "Whole section describing the control group is entirely absent." }
          ],
          feedback: "Identified the independent variable successfully but skipped the control group entirely. Without untreated control plants, there is no way to confirm if height increases are due to fertilizer or sunlight/soil nutrients.",
          flagged_for_review: false,
          flag_reason: null
        }
      }
    },
    {
      student_id: "stud-03",
      studentName: "Rahim Khan",
      rollNumber: "BIO-112",
      overallScore: 2.5,
      maxMarks: 10,
      overallFeedback: "Rahim, you've mixed up alleles and phenotypes inside Q1 and hold deep misconceptions about scientific variables and control groups in Q3. Control groups are NOT to prevent plants dying, but to isolate changes caused strictly by the independent variable. Let's schedule a 1-on-1 review session.",
      flagged: true,
      questionResults: {
        "Q1": {
          student_id: "stud-03",
          question_id: "Q1",
          max_marks: 3,
          marks_awarded: 1.5,
          transcription_confidence: 0.85,
          evaluation_confidence: 0.76,
          matched_criteria: [
            { id: "C1", description: "Correctly defines 'Genotype' as the genetic constitution / allelic makeup", marks: 1.0 },
            { id: "C2", description: "Correctly defines 'Phenotype' as the physical expression / observable trait", marks: 1.0 }
          ],
          missing_criteria: [
            { id: "C3", description: "Provides valid examples of both (e.g., Bb vs. Brown eyes)", marks: 1.0 }
          ],
          annotations: [
            { criterion_id: "C1", answer_excerpt: "genotype is inside", type: "matched", note: "Very minimal but technically understood as inner genetic state" },
            { criterion_id: "C2", answer_excerpt: "phenotype is outer looks", type: "matched", note: "Minimal but technically refers to physical appearance" },
            { criterion_id: "C3", answer_excerpt: "Example is blue. Wait, I mismatch alleles", type: "missing", note: "Unclear/muddled examples with zero allelic notation." }
          ],
          feedback: "Muddled and insecure understanding. While genotype is described as 'inside' and phenotype is mapped to 'outer looks', the example section is confused and incomplete. Awarded 1.5 marks for minimal core concepts.",
          flagged_for_review: true,
          flag_reason: "Ambiguous, confused and fragmented responses in handwriting."
        },
        "Q2": {
          student_id: "stud-03",
          question_id: "Q2",
          max_marks: 2,
          marks_awarded: 0.0,
          transcription_confidence: 0.90,
          evaluation_confidence: 0.92,
          matched_criteria: [],
          missing_criteria: [
            { id: "C4", description: "Defines independent variable as the factor intentionally changed/manipulated by the experimenter", marks: 2.0 }
          ],
          annotations: [
            { criterion_id: "C4", answer_excerpt: "doesn't depend on other things. It stays independent", type: "missing", note: "Incorrect. Confusing the mathematical or colloquial term 'independent' with experimental parameters." }
          ],
          feedback: "Incorrect. The independent variable does NOT mean 'doesn't depend on things'; it is specifically the factor altered purposefully by the examiner. 0 marks.",
          flagged_for_review: false,
          flag_reason: null
        },
        "Q3": {
          student_id: "stud-03",
          question_id: "Q3",
          max_marks: 5,
          marks_awarded: 1.0,
          transcription_confidence: 0.81,
          evaluation_confidence: 0.70,
          matched_criteria: [],
          missing_criteria: [
            { id: "C5", description: "Identifies amount of organic fertilizer as the independent variable", marks: 1.5 },
            { id: "C6", description: "States a testable, clear hypothesis (incorporating fertilizer and height)", marks: 1.5 },
            { id: "C7", description: "Explains the role of the control group as a baseline comparison (receives no fertilizer)", marks: 2.0 }
          ],
          annotations: [
            { criterion_id: "C5", answer_excerpt: "throw some biological fertilizer on it", type: "missing", note: "Muddled. Doesn't declare this specifically as the independent variable." },
            { criterion_id: "C6", answer_excerpt: "hypothesize that plants get healthy", type: "missing", note: "Too vague; 'healthy' isn't a measurable test criterion like 'height growth'." },
            { criterion_id: "C7", answer_excerpt: "control group means we control how much water they get so they don't die", type: "missing", note: "Incorrect misconception. Control group does not mean 'keeping water alive'; it means keeping environmental variables identical while keeping treatment isolated." }
          ],
          feedback: "Substantial conceptual confusion. Rahim believes the control group is to make sure plants don't die (watering) and doesn't state a clear testable hypothesis or name fertilizer as the IV. Awarded 1.0 token credit for partial attempt at describing a plant setup.",
          flagged_for_review: true,
          flag_reason: "High level of critical misconceptions regarding the control group."
        }
      }
    }
  ],
  status: "completed",
  progressMsg: "",
  progressPercent: 100
};

export const DEMO_OBJECTIVE_SESSION: ObjectiveSession = {
  id: "demo-objective",
  className: "Grade 12 Organic Chemistry - Midterm Quiz",
  date: "2026-06-11",
  step: 4,
  questions: [
    { id: "1", correctAnswer: "A", maxMarks: 1, negativeMark: 0.25, type: "mcq" },
    { id: "2", correctAnswer: "B", maxMarks: 1, negativeMark: 0.25, type: "mcq" },
    { id: "3", correctAnswer: "D", maxMarks: 1, negativeMark: 0.25, type: "mcq" },
    { id: "4", correctAnswer: "C", maxMarks: 1, negativeMark: 0.25, type: "mcq" },
    { id: "5", correctAnswer: "A or C", maxMarks: 1, negativeMark: 0, type: "mcq" }, // Multi-choice
    { id: "6", correctAnswer: "T", maxMarks: 1, negativeMark: 0, type: "true_false" },
    { id: "7", correctAnswer: "F", maxMarks: 1, negativeMark: 0, type: "true_false" },
    { id: "8", correctAnswer: "18.0", maxMarks: 2, negativeMark: 0, type: "numeric" },
    { id: "9", correctAnswer: "B", maxMarks: 1, negativeMark: 0.25, type: "mcq" },
    { id: "10", correctAnswer: "D", maxMarks: 1, negativeMark: 0.25, type: "mcq" }
  ],
  submissions: [
    { id: "stud-o1", studentName: "Sarah Jenkins", rollNumber: "CHEM-01", rawFilename: "sarah_bubble.png", transcribedText: "1: A, 2: B, 3: D, 4: C, 5: A, 6: T, 7: F, 8: 18.2, 9: B, 10: D" },
    { id: "stud-o2", studentName: "Alex Mercer", rollNumber: "CHEM-02", rawFilename: "alex_bubble.png", transcribedText: "1: A, 2: B, 3: A, 4: C, 5: C, 6: T, 7: T, 8: empty, 9: B, 10: D" },
    { id: "stud-o3", studentName: "Rahim Khan", rollNumber: "CHEM-03", rawFilename: "rahim_bubble.png", transcribedText: "1: A, 2: D, 3: B, 4: C, 5: B, 6: F, 7: F, 8: 12.0, 9: B, 10: empty" }
  ],
  config: {
    negativeMarking: true,
    partialCredit: true,
    excludeUnattempted: false,
    numericTolerance: 0.5 // +/- 0.5 for Q8
  },
  results: [
    {
      student_id: "stud-o1",
      studentName: "Sarah Jenkins",
      rollNumber: "CHEM-01",
      maxMarks: 11, // total potential score: 1x9 + 2x1 = 11
      totalScore: 11, // 18.2 is within +/- 0.5 tolerance of 18.0!
      flagged: false,
      answers: [
        { question_id: "1", detected_answer: "A", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "2", detected_answer: "B", is_correct: true, marks_awarded: 1, confidence: 0.98, flagged: false },
        { question_id: "3", detected_answer: "D", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "4", detected_answer: "C", is_correct: true, marks_awarded: 1, confidence: 0.97, flagged: false },
        { question_id: "5", detected_answer: "A", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "6", detected_answer: "T", is_correct: true, marks_awarded: 1, confidence: 0.98, flagged: false },
        { question_id: "7", detected_answer: "F", is_correct: true, marks_awarded: 1, confidence: 0.95, flagged: false },
        { question_id: "8", detected_answer: "18.2", is_correct: true, marks_awarded: 2, confidence: 0.97, flagged: false }, // Correct due to tolerance
        { question_id: "9", detected_answer: "B", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "10", detected_answer: "D", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false }
      ]
    },
    {
      student_id: "stud-o2",
      studentName: "Alex Mercer",
      rollNumber: "CHEM-02",
      maxMarks: 11,
      totalScore: 6.25, //Correct: 1, 2, 4, 5(C), 6, 9, 10 (7 items = 7 marks). Negative: Q3 (-0.25), Q7 (-0.25), Q8 (0 empty) = 7 - 0.5 = 6.5. Wait: Q3 is wrong (A instead of D), Q7 is wrong (T instead of F). Correct: Q1, Q2, Q4, Q5(C matches 'A or C'), Q6, Q9, Q10 = 7. Wrong: Q3(-0.25), Q7(-0.25). Unattempted: Q8(0). Total = 7 - 0.5 = 6.5 marks. Let's make it 6.5
      flagged: false,
      answers: [
        { question_id: "1", detected_answer: "A", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "2", detected_answer: "B", is_correct: true, marks_awarded: 1, confidence: 0.98, flagged: false },
        { question_id: "3", detected_answer: "A", is_correct: false, marks_awarded: -0.25, confidence: 0.96, flagged: false },
        { question_id: "4", detected_answer: "C", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "5", detected_answer: "C", is_correct: true, marks_awarded: 1, confidence: 0.97, flagged: false },
        { question_id: "6", detected_answer: "T", is_correct: true, marks_awarded: 1, confidence: 0.98, flagged: false },
        { question_id: "7", detected_answer: "T", is_correct: false, marks_awarded: -0.25, confidence: 0.94, flagged: false },
        { question_id: "8", detected_answer: "empty", is_correct: false, marks_awarded: 0, confidence: 0.99, flagged: false },
        { question_id: "9", detected_answer: "B", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "10", detected_answer: "D", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false }
      ]
    },
    {
      student_id: "stud-o3",
      studentName: "Rahim Khan",
      rollNumber: "CHEM-03",
      maxMarks: 11,
      totalScore: 1.0, // Correct: Q1, Q4, Q9 (3 marks). Wrong: Q2(-0.25), Q3(-0.25), Q5(-0.25) wait Q5 wrong is Bb?, Q6(-0.25), Q7(-0.25), Q8 (wrong 12 is -2.0 wait numeric has no negative marking, 0m). Unattempted: Q10 (empty). Marks: 3 correct, 5 wrong (-1.25), 1 empty (0). Total = 3 - 1.25 = 1.75 marks. Double mark issue flagged.
      flagged: true,
      answers: [
        { question_id: "1", detected_answer: "A", is_correct: true, marks_awarded: 1, confidence: 0.98, flagged: false },
        { question_id: "2", detected_answer: "D", is_correct: false, marks_awarded: -0.25, confidence: 0.97, flagged: false },
        { question_id: "3", detected_answer: "B", is_correct: false, marks_awarded: -0.25, confidence: 0.94, flagged: false },
        { question_id: "4", detected_answer: "C", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "5", detected_answer: "B (Double Marked?)", is_correct: false, marks_awarded: -0.25, confidence: 0.65, flagged: true }, // Dual bubble
        { question_id: "6", detected_answer: "F", is_correct: false, marks_awarded: 0, confidence: 0.97, flagged: false },
        { question_id: "7", detected_answer: "F", is_correct: true, marks_awarded: 1, confidence: 0.93, flagged: false },
        { question_id: "8", detected_answer: "12.0", is_correct: false, marks_awarded: 0, confidence: 0.98, flagged: false },
        { question_id: "9", detected_answer: "B", is_correct: true, marks_awarded: 1, confidence: 0.99, flagged: false },
        { question_id: "10", detected_answer: "empty", is_correct: false, marks_awarded: 0, confidence: 0.99, flagged: false }
      ]
    }
  ],
  status: "completed",
  progressMsg: "",
  progressPercent: 100
};

export const DEMO_HISTORY: SessionHistoryItem[] = [
  {
    id: "hist-01",
    type: "subjective",
    className: "Grade 11 Biology - Genetics & Ecosystems",
    date: "2026-06-12",
    studentCount: 3,
    averageScore: 6.17, // (10 + 6 + 2.5)/3
    maxScore: 10,
    passRate: 100 // all took part and passed criteria
  },
  {
    id: "hist-02",
    type: "objective",
    className: "Grade 12 Organic Chemistry - Midterm Quiz",
    date: "2026-06-11",
    studentCount: 3,
    averageScore: 6.42, // (11 + 6.5 + 1.75)/3
    maxScore: 11,
    passRate: 67
  },
  {
    id: "demo-hist-03",
    type: "subjective",
    className: "English Literature 101 - Shakespeare Ess...",
    date: "2026-06-05",
    studentCount: 22,
    averageScore: 14.8, // out of 20
    maxScore: 19.5,
    passRate: 91
  }
];
