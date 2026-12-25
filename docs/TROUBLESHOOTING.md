# Solução de problemas

- API em 503: confira `docker compose ps`, os logs da API e se a CA local existe em `certs/mysql/ca.pem`. Preserve o volume e as credenciais ao repetir a inicialização.
- Destino recebe 422: compare a URL completa e canônica com `MONITOR_ALLOWED_URLS`. O serviço só aceita HTTPS, porta padrão e hostname público resolvido para IPv4.
- Painel sem medições: confira se o serviço está ativo e se o agendador foi explicitamente habilitado. A demo funciona sem agendador.
- Sem atualização ao vivo: confira a origem da API, o JWT e a adoção do transporte WebSocket. O botão Atualizar consulta a API diretamente.
- Redis fora: o Winston registra a falha e o painel consulta MySQL. Verifique `docker compose exec redis redis-cli ping` sem imprimir credenciais.
