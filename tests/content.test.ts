import { describe, expect, it } from 'vitest';
import { buildPublishedPacket, buildVoiceSessionText, curriculum, packets } from '../src/lib/content';

describe('published content', () => {
  it('builds four complete packet payloads', () => {
    for (const packet of packets) {
      const published = buildPublishedPacket(packet, 'abc123');
      expect(published.atoms).toHaveLength(4);
      expect(published.sources.length).toBeGreaterThan(0);
      expect(published.source.deploymentCommit).toBe('abc123');
      expect(published.voiceSessionText).toContain('Begin now');
    }
  });

  it('includes every atom exactly once', () => {
    const ids = packets.flatMap((packet) => packet.atomIds);
    expect(new Set(ids).size).toBe(curriculum.atoms.length);
    expect(ids).toHaveLength(curriculum.atoms.length);
  });

  it('voice text contains the public packet URL and checks', () => {
    const text = buildVoiceSessionText(packets[0], 'https://example.test/session');
    expect(text).toContain('https://example.test/session');
    expect(text).toContain(curriculum.atoms[0].check.prompt);
  });
});
