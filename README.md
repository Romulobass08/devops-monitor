# DevOps Monitor

Painel responsivo de disponibilidade, latência e incidentes. O administrador cadastra destinos autorizados e pode pausar ou reativar serviços. O histórico operacional exige sessão. A demonstração pública usa dados fictícios e não consulta o banco operacional.

## Demonstração pública

Abra a [demonstração pública](https://devops-monitor-romulobass08.vercel.app/demo). Explore 12 serviços, histórico e incidentes fictícios. Simule indisponibilidade e recuperação em **Como funciona**. A vitrine funciona inteiramente no navegador, sem consumir a API operacional. A [área particular](https://devops-monitor-romulobass08.vercel.app/login) exige sessão e não oferece cadastro.

## Executar localmente

Requisitos: Node.js 24, Docker Compose e OpenSSL. Na raiz do projeto, execute:

```powershell
npm ci
./scripts/Initialize-Local.ps1
docker compose up -d --build --wait
npm run seed
```

- Interface: http://localhost:5179
- Demonstração sem cadastro: http://localhost:5179/demo
- API: http://localhost:3006/api/health
- Swagger UI: http://localhost:3006/api/docs/
- Contrato OpenAPI: http://localhost:3006/api/openapi.json

O seed aceita apenas MySQL local com TLS e o schema `devops_monitor_dev`. Gera idempotentemente um administrador e um usuário comum fictícios, com senhas em `ACESSOS-TESTE.txt`, ignorado pelo Git. O Compose aplica as migrations ao inicializar um volume novo. Encerre a pilha com `docker compose down` para preservar o banco.

## Ativar verificações reais

Defina `MONITOR_ALLOWED_URLS` com URLs HTTPS completas e autorizadas, separadas por vírgula, sem credenciais, consulta ou fragmento. Cadastre cada URL pelo painel de administração e habilite `MONITOR_ENABLED=true` para a API. O verificador aceita IPv4 público e recusa redirecionamentos. Cada ciclo processa até quatro serviços, com timeout total de cinco segundos e intervalo mínimo de 60 segundos por serviço. Um único processo executa a fila. Cada falha abre um incidente se ainda não houver um aberto e o próximo sucesso registra a recuperação.

## Testes

```powershell
npm test
npm run build
npm run build:web
$env:MONITOR_ALLOWED_URLS = 'https://monitor.example.test/health'
docker compose up -d --build --wait
npm run seed
npm run test:integration
```

Mantenha o agendador desligado nos testes. A integração grava resultados simulados no MySQL local e verifica API, permissões, incidentes e Socket.IO. O GitHub Actions monta sua própria pilha isolada.

[Arquitetura](docs/ARCHITECTURE.md) · [Publicação](docs/DEPLOYMENT.md) · [Solução de problemas](docs/TROUBLESHOOTING.md) · [Estudo](docs/STUDY-GUIDE.md)

## Demonstração e publicação

A rota `/demo` usa dados versionados no frontend e oferece simulação interativa em memória. O agendador fica desligado enquanto não houver destinos de produção autorizados.

O manifesto `publication.json` integra o projeto ao provisionador central. A publicação requer um projeto Vercel Hobby vinculado, cotas confirmadas, acesso ao cofre DPAPI e CI aprovado. [Roteiro](docs/DEPLOYMENT.md)

## Central de operações

A visão operacional e a demonstração usam o mesmo layout NOC escuro. Disponibilidade e latência médias se referem às últimas 24 horas. As contagens de serviços usam os itens listados pela API e a de incidentes ativos considera os 50 registros mais recentes. Os gráficos representam verificações individuais, com os valores também disponíveis na tabela.

Abra **Conheça o sistema** para uma visita guiada pelos indicadores, serviços e incidentes. Em **Como funciona**, a explicação separa os componentes operacionais do snapshot fictício. A simulação de queda e recuperação executa apenas mudanças de estado no navegador, sem escrever na API ou disparar sondagens.

O acesso operacional em `/dashboard` usa a sessão existente, sinaliza o estado do Socket.IO e mantém os controles administrativos restritos.

## Vitrine local ampliada

A demonstração usa 12 serviços, 1.440 verificações em 30 dias e 25 incidentes fictícios. As séries extensas são agrupadas por dia em UTC e a tabela conserva as amostras individuais. Para a avaliação integrada use apenas o frontend Docker na porta 5179, com publicação no loopback IPv4. Evite manter um segundo Vite na mesma porta por IPv6.

O inicializador consolidado está em [Start-PortfolioLocal.ps1](../documentacao/Start-PortfolioLocal.ps1).
