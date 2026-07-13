import type { APIRoute, GetStaticPaths } from 'astro';
import { buildPublishedPacket, packets } from '../../lib/content';

export const getStaticPaths = (() => packets.map((packet) => ({ params: { id: packet.id }, props: { packet } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const packet = buildPublishedPacket(props.packet, import.meta.env.PUBLIC_DEPLOY_SHA ?? 'local');
  return new Response(JSON.stringify(packet, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
};
