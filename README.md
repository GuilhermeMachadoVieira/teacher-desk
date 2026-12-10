# TeacherDesk 2.0 · desenvolvimento local

Com Node.js 24, rode `npm ci` e `npm run dev`. Abra http://127.0.0.1:3000. O servidor atende apenas o computador local. Use contas fictícias.

O Better Auth gerencia credenciais, sessões e recuperação em `.local-auth/identity`. O identificador UUID da sessão vincula a identidade ao perfil em `.local-db`. O nome exibido pelo portal é o de `teacherdesk.teacher_profile`. A recuperação grava a mensagem em `.local-auth/mail/`; abra o link da mensagem mais recente destinada ao e-mail informado. Esses arquivos, o segredo da instância e os bancos locais ficam fora do Git.

Para executar o teste do banco de quizzes, use `npm test`. Para testar a interface, instale Playwright para Python e o Chromium com `python -m playwright install chromium`, e rode `python tests/portal_e2e.py`. Para usar outro Chromium instalado, defina `CHROMIUM_PATH`. A suíte abre duas sessões de navegador e usa diretórios temporários separados dos dados de desenvolvimento.

O banco de identidade é local ao provedor de desenvolvimento. Para passar ao Supabase Auth, a integração deve obter o UUID da sessão do Supabase; a migração do esquema de perfis fica em `supabase/migrations`. Contas locais de demonstração não são transferidas automaticamente.

## Homologação no Supabase

O modo Supabase usa o PostgreSQL remoto para os módulos e o Supabase Auth para cadastro, login e recuperação. A autenticação usa cookies HTTP-only. As consultas SQL são feitas pelo servidor e o esquema teacherdesk deve permanecer privado. Em .env.supabase, configure TEACHERDESK_BACKEND=supabase, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY e DATABASE_URL com a URI do Session pooler e a senha codificada para URL. Se necessário, use NODE_EXTRA_CA_CERTS apontando para o certificado oficial do banco antes de iniciar o Node.

Execute `npm run db:supabase` para aplicar as migrações em uma transação, depois `npm run dev:supabase`. Em Authentication → URL Configuration autorize os retornos em http://127.0.0.1:3000/api/auth/callback e http://127.0.0.1:3000/api/auth/callback?fluxo=recuperacao. Abra links de confirmação e recuperação no navegador que iniciou o fluxo.
