# Publicação

O manifesto registra o schema exclusivo `devops_monitor`, três migrações e privilégios por tabela para a conta da API. O provisionador central usa o cofre DPAPI do operador e valida o SHA remoto e o CI antes de configurar TiDB por TLS, Render Free, CORS e o proxy Vercel. Confirme o saldo disponível no workspace Render, o plano pessoal Vercel Hobby e a cota MySQL do TiDB Cloud Starter antes de criar recursos. Vincule o projeto Vercel Hobby com `vercel link` se ele ainda não estiver identificado na pasta de trabalho.

Na raiz do workspace e após aprovação do CI:

```powershell
.\00-fullstack-starter\scripts\Publish-PortfolioProject.ps1 -Projeto DevOpsMonitor -SomenteDescobrir
.\00-fullstack-starter\scripts\Publish-PortfolioProject.ps1 -Projeto DevOpsMonitor -ConfirmarProducao
```

O publicador verifica o domínio, o health check, o OpenAPI, a presença de histórico e recuperação fictícia e o bloqueio de operações sem sessão. O painel público usa dados fictícios isolados. Mantenha `MONITOR_ENABLED=false` e `MONITOR_ALLOWED_URLS` vazia no ambiente público. Redis é um cache opcional e pode permanecer ausente. Se for habilitado futuramente, use apenas conexão `rediss://` e cota gratuita confirmada.

Valide no navegador a primeira entrada após inatividade, as larguras desktop e mobile, a ausência de ações administrativas na demo e, com uma conta fictícia privada autorizada, o login, a renovação, o logout e o WebSocket autenticado. Capture a tela pública depois que o dashboard estiver carregado. O domínio e o SHA só devem constar como publicados após confirmação do Render Live e da Vercel READY.

O [Render Free](https://render.com/docs/free) suspende serviços ociosos e compartilha horas entre os serviços do workspace. O [Vercel Hobby](https://vercel.com/docs/plans/hobby) e o [TiDB Cloud Starter](https://docs.pingcap.com/tidbcloud/select-cluster-tier/) têm cotas próprias do plano. A documentação pública descreve os limites gerais. O saldo real deve ser conferido nos painéis autenticados.