# DevOps Monitor

Painel responsivo de disponibilidade, latência e incidentes. O administrador cadastra destinos autorizados e pode pausar ou reativar serviços. O histórico operacional exige sessão. A demonstração pública usa dados fictícios e não consulta o banco operacional.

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
