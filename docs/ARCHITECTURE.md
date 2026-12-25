# Arquitetura

O React consulta a API Express. O MySQL mantém serviços, verificações, incidentes e sessões. A rota administrativa exige papel de administrador e origem autorizada para escritas. O painel real exige JWT e consulta uma sessão ativa. A rota pública /api/demo tem uma fonte independente de dados fictícios.

O agendador consulta serviços elegíveis a cada cinco segundos e executa até quatro verificações por vez. O próximo ciclo aguarda o anterior. A gravação trava a linha do serviço e insere a verificação, atualiza o estado e abre ou encerra o incidente em uma transação. Datas de monitoramento são gravadas em UTC e apresentadas no fuso do navegador. A API publica uma notificação Socket.IO após a gravação. O cliente atualiza o painel, e o servidor verifica a sessão para entregar cada evento.

Redis mantém o snapshot do painel por até dez segundos. Falha de cache leva à consulta em MySQL. O MVP usa uma instância do agendador. Escalar para múltiplas instâncias requer coordenação de execução e um adaptador Socket.IO compatível.
