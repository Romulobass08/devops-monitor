# Decisões técnicas

- **SSRF** — a URL completa deve estar autorizada. DNS A só é aceito quando todos os endereços retornados são IPv4 públicos. A conexão usa um endereço validado pela aplicação, sem repetir a resolução, e mantém a verificação TLS para o hostname original. O cliente encerra a resposta após os cabeçalhos e não segue redirecionamentos.
- **Consistência** — verificações e transições de incidente ficam na mesma transação, com bloqueio da linha do serviço. Redis é um cache temporário. O histórico vem do MySQL.
- **Privacidade** — a demo lê fixtures em memória. O Swagger é documentação e desabilita execução interativa. Os logs incluem identificador do serviço e métricas, sem URL, credenciais ou corpo HTTP.
- **Dependências** — Redis 5.12.5, Socket.IO 4.8.4, Chart.js 4.6.4, ipaddr.js 2.5.0 e swagger-ui-express 5.0.1 usam MIT. Swagger UI Dist 5.36.0 e Scarf 1.4.0 usam Apache-2.0. O lock fixa versões e os pacotes instalados conservam seus arquivos de licença. Ao redistribuir dependências, preserve os respectivos avisos.
