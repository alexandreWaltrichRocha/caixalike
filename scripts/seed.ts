#!/usr/bin/env tsx
// Script para popular o banco de dados
// Execute: npx tsx scripts/seed.ts

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Variáveis de ambiente não configuradas');
  console.error('NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function runSeed() {
  console.log('🌱 Iniciando seed do banco de dados...\n');

  try {
    // Ler arquivo SQL
    const seedPath = join(process.cwd(), 'supabase', 'seed.sql');
    const seedSql = readFileSync(seedPath, 'utf-8');

    // Dividir em statements individuais (separados por ;)
    const statements = seedSql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));

    console.log(`📝 Encontrados ${statements.length} statements para executar\n`);

    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      const preview = stmt.substring(0, 80).replace(/\n/g, ' ') + '...';

      try {
        const { error } = await supabase.rpc('exec_sql', { sql: stmt + ';' });

        if (error) {
          // Tentar execução direta se rpc não existir
          const { error: directError } = await supabase.from('_temp').select('*').limit(0);
          // Fallback: usar query raw via PostgREST (limitado)
          console.log(`  ⚠️  Statement ${i + 1}: ${preview}`);
          console.log(
            `     RPC exec_sql não disponível, execute manualmente no Supabase SQL Editor`
          );
        } else {
          console.log(`  ✅ Statement ${i + 1}: ${preview}`);
        }
      } catch (err) {
        console.log(`  ⚠️  Statement ${i + 1}: ${preview}`);
        console.log(`     Erro: ${err instanceof Error ? err.message : 'Desconhecido'}`);
        console.log(`     Execute manualmente no Supabase SQL Editor`);
      }
    }

    console.log('\n📋 Para executar o seed completo:');
    console.log('   1. Acesse o Supabase Dashboard > SQL Editor');
    console.log('   2. Cole o conteúdo de supabase/seed.sql');
    console.log('   3. Clique em "Run"');
    console.log('\n✅ Seed preparation done!');
  } catch (error) {
    console.error('❌ Erro fatal:', error);
    process.exit(1);
  }
}

runSeed();
