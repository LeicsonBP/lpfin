import { describe, expect, it } from 'vitest';

import { checkCronAuth } from '@/lib/keep-alive';

const SECRET = 'a'.repeat(48);

describe('autorização do cron (keep-alive)', () => {
  it('recusa quando CRON_SECRET não está configurado', () => {
    expect(checkCronAuth(`Bearer ${SECRET}`, undefined)).toBe('not-configured');
    expect(checkCronAuth(null, '')).toBe('not-configured');
  });

  it('recusa requisição sem header Authorization', () => {
    expect(checkCronAuth(null, SECRET)).toBe('unauthorized');
    expect(checkCronAuth('', SECRET)).toBe('unauthorized');
  });

  it('recusa esquema diferente de Bearer ou token vazio', () => {
    expect(checkCronAuth(`Basic ${SECRET}`, SECRET)).toBe('unauthorized');
    expect(checkCronAuth('Bearer', SECRET)).toBe('unauthorized');
    expect(checkCronAuth(SECRET, SECRET)).toBe('unauthorized');
  });

  it('recusa token diferente (inclusive de tamanho diferente)', () => {
    expect(checkCronAuth(`Bearer ${'b'.repeat(48)}`, SECRET)).toBe('unauthorized');
    expect(checkCronAuth('Bearer curto', SECRET)).toBe('unauthorized');
  });

  it('aceita o token correto enviado pela Vercel', () => {
    expect(checkCronAuth(`Bearer ${SECRET}`, SECRET)).toBe('ok');
  });

  it('aceita o esquema em minúsculas e espaços extras', () => {
    expect(checkCronAuth(`bearer ${SECRET}`, SECRET)).toBe('ok');
    expect(checkCronAuth(`  Bearer   ${SECRET}  `, SECRET)).toBe('ok');
  });
});
