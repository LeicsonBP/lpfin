import { NextResponse } from 'next/server';

import { checkCronAuth } from '@/lib/keep-alive';
import { createAdminClient } from '@/lib/supabase/admin';

// Roda a cada invocação (sem cache) e em Node, onde a chave secreta está disponível.
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Keep-alive do projeto Supabase (plano Free).
 *
 * O Supabase pausa projetos Free com baixa atividade de banco por 7 dias;
 * algumas consultas por dia já mantêm o projeto ativo. O schedule do Vercel
 * (`vercel.json` → `schedules.supabase-keep-alive`, diário) chama esta rota,
 * que executa uma consulta real e barata: apenas o `count` das linhas de
 * `cards`, sem trafegar dados.
 */
async function handleKeepAlive(request: Request) {
  const auth = checkCronAuth(request.headers.get('authorization'), process.env.CRON_SECRET);

  if (auth !== 'ok') {
    return NextResponse.json(
      {
        ok: false,
        reason:
          auth === 'not-configured'
            ? 'Defina CRON_SECRET nas variáveis de ambiente.'
            : 'Token do cron inválido.',
      },
      { status: auth === 'not-configured' ? 503 : 401 },
    );
  }

  try {
    const supabase = createAdminClient();
    const { error } = await supabase.from('cards').select('id', { count: 'exact', head: true });

    if (error) {
      return NextResponse.json({ ok: false, reason: error.message }, { status: 502 });
    }

    return NextResponse.json({ ok: true, at: new Date().toISOString() });
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Falha ao consultar o Supabase.';

    return NextResponse.json({ ok: false, reason }, { status: 502 });
  }
}

// O schedule usa `"requestMethod": "GET"`; POST fica aceito porque é o padrão
// de um schedule com `path` e assim a rota não quebra se a config mudar.
export { handleKeepAlive as GET, handleKeepAlive as POST };
