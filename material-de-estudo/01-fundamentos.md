# Disponibilidade e latência

Uma verificação mede se o endpoint respondeu com HTTP 2xx e quanto tempo levou até os cabeçalhos. Disponibilidade é a proporção de verificações bem-sucedidas na janela de 24 horas. Ausência de amostras aparece como valor ausente. Latência neste MVP não mede o download do corpo.

Abra a demo e compare uma amostra com HTTP 503 com a abertura do incidente. Leia `api/services/probe.ts` e descubra quais etapas entram no tempo medido.
