# Fluxo de monitoramento

O Node consulta os serviços elegíveis, executa sondagens e persiste os resultados. A API avisa o navegador pelo evento `monitor:alterado`. O evento não contém dados operacionais. Após a notificação, a interface consulta o painel com JWT.

Exercício: desenhe o fluxo de uma queda e recuperação, incluindo MySQL, Redis e Socket.IO. Indique o que acontece se o cliente desconectar entre os dois eventos.
