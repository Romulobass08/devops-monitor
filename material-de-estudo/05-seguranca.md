# SSRF e destinos permitidos

Uma URL cadastrada no painel só pode ser sondada quando a configuração do operador já a autoriza. A aplicação aceita HTTPS, usa um IPv4 público previamente validado e não segue redirecionamentos. DNS e requisição dividem o mesmo orçamento de timeout. Testes usam destinos fictícios.

Exercício: explique por que validar só o texto da URL é insuficiente e por que DNS e conexão precisam usar o mesmo endereço confirmado.
