export interface RubricCriterion {
  id: string; // e.g. "C1"
  description: string;
  marks: number;
}

export interface QuestionDefinition {
  id: string; // e.g. "1", "2a", "2b"
  questionText: string;
  maxMarks: number;
  criteria?: RubricCriterion[];
  modelAnswer?: string;
  type?: 'subjective' | 'mcq' | 'matching' | 'fill_in' | 'numeric';
  options?: string[]; // for MCQ
}

export interface TeacherPromptConfig {
  subject: string;
  strictness: 'lenient' | 'balanced' | 'strict';
  partialCredit: boolean;
  anonymousGrading: boolean;
  language: string;
  calibrationMode: boolean;
}

export interface StudentSubmission {
  id: string;
  studentName: string;
  rollNumber: string;
  rawFilename: string;
  filePreviewUrl?: string;
  transcribedText: string; // extracted content
  isCalibration?: boolean;
}

export interface Annotation {
  criterion_id: string;
  answer_excerpt: string | null;
  type: 'matched' | 'missing';
  note?: string;
}

export interface QuestionEvaluation {
  student_id: string;
  question_id: string;
  max_marks: number;
  marks_awarded: number;
  transcription_confidence: number;
  evaluation_confidence: number;
  matched_criteria: RubricCriterion[];
  missing_criteria: RubricCriterion[];
  annotations: Annotation[];
  feedback: string;
  flagged_for_review: boolean;
  flag_reason: string | null;
  teacher_override?: {
    marks: number;
    reason: string;
    timestamp: string;
  };
}

export interface StudentResult {
  student_id: string;
  studentName: string;
  rollNumber: string;
  overallScore: number;
  maxMarks: number;
  overallFeedback: string;
  questionResults: Record<string, QuestionEvaluation>;
  flagged: boolean;
}

export interface SubjectiveSession {
  id: string;
  className: string;
  date: string;
  step: number; // 0: upload, 1: criteria/rubric, 2: students, 3: query/strictness, 4: results
  questions: QuestionDefinition[];
  rubricText: string;
  modelAnswerText: string;
  submissions: StudentSubmission[];
  config: TeacherPromptConfig;
  results: StudentResult[];
  status: 'idle' | 'processing' | 'completed' | 'failed';
  progressMsg: string;
  progressPercent: number;
}

// Objective mode types
export interface ObjectiveQuestionDefinition {
  id: string;
  correctAnswer: string; // e.g. "B", "A or C"
  maxMarks: number;
  negativeMark: number;
  type: 'mcq' | 'true_false' | 'fill_blank' | 'numeric';
}

export interface ObjectiveStudentAnswer {
  question_id: string;
  detected_answer: string;
  is_correct: boolean;
  marks_awarded: number;
  confidence: number;
  flagged: boolean;
}

export interface ObjectiveStudentResult {
  student_id: string;
  studentName: string;
  rollNumber: string;
  answers: ObjectiveStudentAnswer[];
  totalScore: number;
  maxMarks: number;
  flagged: boolean;
}

export interface ObjectiveSession {
  id: string;
  className: string;
  date: string;
  step: number; 
  questions: ObjectiveQuestionDefinition[];
  submissions: StudentSubmission[];
  config: {
    negativeMarking: boolean;
    partialCredit: boolean;
    excludeUnattempted: boolean;
    numericTolerance: number;
  };
  results: ObjectiveStudentResult[];
  status: 'idle' | 'processing' | 'completed' | 'failed';
  progressMsg: string;
  progressPercent: number;
}

export interface SessionHistoryItem {
  id: string;
  type: 'subjective' | 'objective';
  className: string;
  date: string;
  studentCount: number;
  averageScore: number;
  maxScore: number;
  passRate: number;
  isDemo?: boolean;
}
