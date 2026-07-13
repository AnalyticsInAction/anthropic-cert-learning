import curriculumJson from '../../content/curriculum.json';
import packetsJson from '../../content/packets.json';
import assessmentsJson from '../../content/assessments.json';
import type { Assessment, Atom, Curriculum, Packet, PublishedPacket } from './types';

export const curriculum = curriculumJson as Curriculum;
export const packets = packetsJson as Packet[];
export const assessments = assessmentsJson as Assessment[];

export const atomById = new Map(curriculum.atoms.map((atom) => [atom.id, atom]));
export const sourceById = new Map(curriculum.sources.map((source) => [source.id, source]));

export function getPacket(id: string): Packet | undefined {
  return packets.find((packet) => packet.id === id);
}

export function getAssessment(id: string): Assessment | undefined {
  return assessments.find((assessment) => assessment.id === id);
}

export function getAtoms(ids: string[]): Atom[] {
  return ids.map((id) => {
    const atom = atomById.get(id);
    if (!atom) throw new Error(`Unknown atom: ${id}`);
    return atom;
  });
}

export function buildVoiceSessionText(packet: Packet, pageUrl: string): string {
  const atoms = getAtoms(packet.atomIds);
  const reviews = getAtoms(packet.priorReviewAtomIds);
  const lines = [
    `You are my spoken tutor for ${curriculum.exam.name}.`,
    `Session: ${packet.title} (${packet.durationMinutes} minutes).`,
    `Public packet: ${pageUrl}`,
    '',
    'Teaching protocol:',
    ...packet.tutorProtocol.map((rule, index) => `${index + 1}. ${rule}`),
    ''
  ];

  if (reviews.length > 0) {
    lines.push('Prior retrieval prompts:');
    for (const atom of reviews) lines.push(`- ${atom.title}: ${atom.reviewPrompt}`);
    lines.push('');
  }

  for (const [index, atom] of atoms.entries()) {
    lines.push(`ATOM ${index + 1}: ${atom.title}`);
    lines.push(`Objective: ${atom.objective}. ${atom.summary}`);
    for (const paragraph of atom.explanation) lines.push(paragraph);
    lines.push(`Decision rule: ${atom.decisionRule}`);
    lines.push(`Common trap: ${atom.misconception}`);
    lines.push(`Ask: ${atom.check.prompt}`);
    lines.push(`A complete answer includes: ${atom.check.expectedPoints.join('; ')}.`);
    lines.push(`Model answer: ${atom.check.modelAnswer}`);
    lines.push('');
  }

  lines.push('Begin now. Ask any prior-review question first; otherwise teach Atom 1.');
  return lines.join('\n');
}

export function buildPublishedPacket(packet: Packet, deploymentCommit = 'local'): PublishedPacket {
  const baseUrl = 'https://analyticsinaction.github.io/anthropic-cert-learning';
  const atoms = getAtoms(packet.atomIds);
  const sourceIds = new Set(atoms.flatMap((atom) => atom.sourceIds));
  const sources = curriculum.sources.filter((source) => sourceIds.has(source.id));
  const pageUrl = `${baseUrl}/sessions/${packet.id}/`;

  return {
    ...packet,
    exam: curriculum.exam,
    atoms,
    priorReviewAtoms: getAtoms(packet.priorReviewAtomIds).map(({ id, title, reviewPrompt }) => ({
      id,
      title,
      reviewPrompt
    })),
    sources,
    source: {
      canonicalUrl: 'https://github.com/AnalyticsInAction/anthropic-cert-learning/blob/main/content/packets.json',
      deploymentCommit
    },
    voiceSessionText: buildVoiceSessionText(packet, pageUrl)
  };
}

export function withBase(path = ''): string {
  const clean = path.replace(/^\/+/, '');
  return `/anthropic-cert-learning/${clean}`;
}
