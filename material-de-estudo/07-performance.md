# Redis e tarefas assíncronas

Redis é um armazenamento rápido em memória. Aqui, `dashboard` em `api/server.ts` tenta uma leitura em cache, consulta o MySQL se necessário e armazena o resultado por até dez segundos. Após uma alteração, a API invalida a chave e envia um evento.

O agendador usa uma promessa em andamento para impedir ciclos sobrepostos e limita cada ciclo a quatro serviços. A espera de rede não bloqueia o processo. Exercício: explique o que muda se houver duas réplicas da API.
