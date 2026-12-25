# Testes e observabilidade

Execute npm test para validar regras de origem, sessão e endereços. A integração usa resultados simulados no MySQL isolado para testar transições e eventos Socket.IO, sem sondar sistemas publicados.

Exercício: compare logs de uma execução saudável com os logs de uma falha de conexão simulada. Confira se o logger Winston expõe fase, serviço e tempo, preservando credenciais e dados da resposta.
