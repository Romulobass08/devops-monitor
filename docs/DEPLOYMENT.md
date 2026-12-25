# Publicação

A entrega prioriza a execução local. A configuração de produção exige TiDB por TLS, origens HTTPS e cookies Secure. Redis remoto exige rediss. Não reutilize credenciais, volumes ou schemas de outras aplicações. Para uma publicação futura, adapte os validadores do Starter ao manifesto deste projeto, confirme CI, grants, cotas e os destinos Free/Hobby. O frontend está preparado para o proxy da Vercel e recebe VITE_SOCKET_ORIGIN com a origem pública da API.

Mantenha MONITOR_ENABLED=false na demonstração. Antes de habilitar sondagens contínuas, confirme a autorização de cada destino e o impacto no consumo de Redis, TiDB e nas horas gratuitas do Render. Sondagens frequentes podem impedir suspensão por inatividade. Sem agendador sempre ativo, a demo continua disponível com os exemplos fictícios.
