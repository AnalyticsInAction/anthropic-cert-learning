export interface Exam {
  id: string;
  name: string;
  code: string;
  guideVersion: string;
  effectiveDate: string;
  audience: string;
  pilotScenario: string;
}

export interface Source {
  id: string;
  title: string;
  url: string;
  publisher: string;
  use: string;
}

export interface AtomCheck {
  prompt: string;
  expectedPoints: string[];
  modelAnswer: string;
  feedbackCorrect: string;
  feedbackRetry: string;
}

export interface Atom {
  id: string;
  domain: string;
  objective: string;
  title: string;
  summary: string;
  explanation: string[];
  decisionRule: string;
  misconception: string;
  check: AtomCheck;
  reviewPrompt: string;
  sourceIds: string[];
}

export interface Curriculum {
  exam: Exam;
  sources: Source[];
  atoms: Atom[];
}

export interface Packet {
  id: string;
  version: string;
  title: string;
  durationMinutes: number;
  summary: string;
  atomIds: string[];
  priorReviewAtomIds: string[];
  tutorProtocol: string[];
}

export interface AssessmentQuestion {
  id: string;
  atomIds: string[];
  stem: string;
  options: string[];
  answerIndex: number;
  rationale: string;
}

export interface Assessment {
  id: 'baseline' | 'scenario';
  title: string;
  description: string;
  scenario?: string;
  questions: AssessmentQuestion[];
}

export interface PublishedPacket extends Packet {
  exam: Exam;
  atoms: Atom[];
  priorReviewAtoms: Pick<Atom, 'id' | 'title' | 'reviewPrompt'>[];
  sources: Source[];
  source: {
    canonicalUrl: string;
    deploymentCommit: string;
  };
  voiceSessionText: string;
}
