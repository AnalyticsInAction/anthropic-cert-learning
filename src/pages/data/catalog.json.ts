import type { APIRoute } from 'astro';
import { curriculum, packets } from '../../lib/content';

export const GET: APIRoute = () => {
  const base = 'https://analyticsinaction.github.io/anthropic-cert-learning';
  const deploySha = import.meta.env.PUBLIC_DEPLOY_SHA ?? 'local';
  return new Response(JSON.stringify({
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    deploymentCommit: deploySha,
    exam: curriculum.exam,
    packets: packets.map((packet, index) => ({
      id: packet.id,
      order: index + 1,
      version: packet.version,
      title: packet.title,
      summary: packet.summary,
      durationMinutes: packet.durationMinutes,
      atomIds: packet.atomIds,
      pageUrl: `${base}/sessions/${packet.id}/`,
      packetUrl: `${base}/packets/${packet.id}.json`,
      sourceUrl: 'https://github.com/AnalyticsInAction/anthropic-cert-learning/blob/main/content/packets.json'
    }))
  }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
};
