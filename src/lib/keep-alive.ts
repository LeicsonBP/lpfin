import { timingSafeEqual } from 'node:crypto';

export type CronAuth = 'ok' | 'unauthorized' | 'not-configured';

/** Comparação em tempo constante (exige buffers do mesmo tamanho). */
function safeEqual(received: string, expected: string): boolean {
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);

  if (receivedBuffer.length !== expectedBuffer.length) return false;

  return timingSafeEqual(receivedBuffer, expectedBuffer);
}

/**
 * Autoriza a chamada do Vercel Cron.
 *
 * Quando `CRON_SECRET` existe no projeto, a Vercel envia
 * `Authorization: Bearer <CRON_SECRET>` em cada execução do cron — o endpoint
 * `GET /api/keep-alive` só roda a consulta no Supabase se o token conferir.
 */
export function checkCronAuth(
  authorization: string | null,
  secret: string | undefined,
): CronAuth {
  if (!secret) return 'not-configured';
  if (!authorization) return 'unauthorized';

  const [scheme, token] = authorization.trim().split(/\s+/, 2);

  if (scheme?.toLowerCase() !== 'bearer' || !token) return 'unauthorized';

  return safeEqual(token, secret) ? 'ok' : 'unauthorized';
}
