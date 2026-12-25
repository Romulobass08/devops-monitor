# Respostas comentadas

1. Use Redis para leituras repetidas ou estado efêmero, mantendo a persistência no MySQL.
2. O TTL limita a duração do cache. A invalidação elimina valores velhos após uma mudança conhecida.
3. O timeout limita o custo de uma sonda lenta. A concorrência limita sockets, DNS e pressão no banco.
4. Registre identificador do serviço, status e duração. Nunca inclua credenciais, URLs sensíveis ou corpos.
5. Trave a linha do serviço e faça a transição de estado na mesma transação.
6. A conexão restabelecida dispara uma leitura do estado atual. A API verifica a sessão antes de emitir.
7. Valide o DNS e use na conexão um IP aceito, preservando o hostname para a validação TLS.
