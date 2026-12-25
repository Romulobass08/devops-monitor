# Sessões e papéis

O Starter usa JWT de curta duração, cookie HTTP-only de renovação, bcrypt e revogação no MySQL. O cadastro de destinos é reservado ao administrador. O dashboard operacional e os eventos Socket.IO exigem sessão ativa. A demonstração lê fixtures de outro módulo.

Exercício: compare as respostas 401 sem token e 403 de um usuário comum em uma rota administrativa.
