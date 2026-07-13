import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Assessment, Curriculum, Packet } from '../src/lib/types';

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(path), 'utf8')) as T;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const curriculum = readJson<Curriculum>('content/curriculum.json');
const packets = readJson<Packet[]>('content/packets.json');
const assessments = readJson<Assessment[]>('content/assessments.json');

assert(curriculum.exam.id === 'ccarf', 'Exam ID must be ccarf.');
assert(curriculum.exam.guideVersion === '1.0', 'The PoC must be pinned to guide v1.0.');
assert(curriculum.atoms.length === 16, `Expected 16 atoms, found ${curriculum.atoms.length}.`);
assert(packets.length === 4, `Expected four packets, found ${packets.length}.`);
assert(assessments.length === 2, `Expected two assessments, found ${assessments.length}.`);

const atomIds = new Set<string>();
for (const atom of curriculum.atoms) {
  assert(!atomIds.has(atom.id), `Duplicate atom ID: ${atom.id}`);
  atomIds.add(atom.id);
  assert(atom.explanation.length >= 2, `${atom.id} needs at least two explanation paragraphs.`);
  assert(atom.check.expectedPoints.length >= 2, `${atom.id} needs at least two expected answer points.`);
  assert(atom.sourceIds.length > 0, `${atom.id} must cite at least one source.`);
}

const sourceIds = new Set(curriculum.sources.map((source) => source.id));
for (const atom of curriculum.atoms) {
  for (const sourceId of atom.sourceIds) assert(sourceIds.has(sourceId), `${atom.id} references unknown source ${sourceId}.`);
}

const packetIds = new Set<string>();
const assignedAtoms = new Set<string>();
for (const packet of packets) {
  assert(!packetIds.has(packet.id), `Duplicate packet ID: ${packet.id}`);
  packetIds.add(packet.id);
  assert(packet.atomIds.length === 4, `${packet.id} must contain four atoms.`);
  assert(packet.durationMinutes >= 10 && packet.durationMinutes <= 20, `${packet.id} duration must be 10-20 minutes.`);
  for (const atomId of [...packet.atomIds, ...packet.priorReviewAtomIds]) {
    assert(atomIds.has(atomId), `${packet.id} references unknown atom ${atomId}.`);
  }
  for (const atomId of packet.atomIds) {
    assert(!assignedAtoms.has(atomId), `${atomId} is assigned to more than one packet.`);
    assignedAtoms.add(atomId);
  }
}
assert(assignedAtoms.size === atomIds.size, 'Every atom must appear in exactly one packet.');

for (const assessment of assessments) {
  assert(assessment.questions.length === 8, `${assessment.id} must contain eight questions.`);
  const questionIds = new Set<string>();
  for (const question of assessment.questions) {
    assert(!questionIds.has(question.id), `Duplicate question ID: ${question.id}`);
    questionIds.add(question.id);
    assert(question.options.length === 4, `${question.id} must contain four options.`);
    assert(question.answerIndex >= 0 && question.answerIndex < question.options.length, `${question.id} has an invalid answer index.`);
    assert(question.rationale.length >= 40, `${question.id} needs a meaningful rationale.`);
    for (const atomId of question.atomIds) assert(atomIds.has(atomId), `${question.id} references unknown atom ${atomId}.`);
  }
}

console.log(`Validated ${curriculum.atoms.length} atoms, ${packets.length} packets, and ${assessments.reduce((sum, item) => sum + item.questions.length, 0)} assessment questions.`);
