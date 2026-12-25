# Histórico e incidentes

A tabela TblVerificacao guarda cada amostra em UTC. TblIncidente guarda períodos de indisponibilidade. Em `api/database/monitor.ts`, SELECT FOR UPDATE protege a transição enquanto a mesma transação grava verificação e estado.

Exercício: explique por que duas falhas seguidas geram duas amostras e um único incidente. Simule sucesso, falha, falha e sucesso lendo o teste de integração.
