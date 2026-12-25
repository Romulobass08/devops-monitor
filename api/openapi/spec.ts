const ok = { description: 'Envelope JSON com status, mensagem e resultado.' }
const secured = [{ bearer: [] }]
export const spec = {
  openapi: '3.0.3', info: { title: 'DevOps Monitor', version: '0.1.0' },
  servers: [{ url: '/api' }],
  components: { securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths: {
    '/health': { get: { summary: 'Saúde da API e do banco', responses: { 200: ok, 503: { description: 'Banco indisponível' } } } },
    '/demo': { get: { summary: 'Painel público com dados fictícios', responses: { 200: ok } } },
    '/auth/login': { post: { summary: 'Sessão com e-mail e senha', requestBody: {
      required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'senha'],
        properties: { email: { type: 'string', format: 'email' }, senha: { type: 'string', format: 'password' } } } } },
    }, responses: { 200: ok, 401: { description: 'Credenciais inválidas' } } } },
    '/auth/refresh': { post: { summary: 'Renova sessão pelo cookie HttpOnly', responses: { 200: ok, 401: { description: 'Sessão inválida' } } } },
    '/auth/logout': { post: { summary: 'Revoga a sessão', responses: { 200: ok } } },
    '/me': { get: { summary: 'Perfil da sessão', security: secured, responses: { 200: ok } } },
    '/monitor': { get: { summary: 'Indicadores e histórico operacional', security: secured, responses: { 200: ok } } },
    '/servicos': {
      get: { summary: 'Lista serviços como administrador', security: secured, responses: { 200: ok, 403: { description: 'Acesso restrito' } } },
      post: { summary: 'Cadastra destino autorizado', security: secured, requestBody: {
        required: true, content: { 'application/json': { schema: { type: 'object', required: ['nome', 'url'],
          properties: { nome: { type: 'string' }, url: { type: 'string', format: 'uri' } } } } },
      }, responses: { 201: ok, 403: { description: 'Acesso restrito' }, 409: { description: 'Destino existente' }, 422: { description: 'Destino não autorizado' } } },
    },
    '/servicos/{id}': { patch: { summary: 'Pausa ou reativa serviço', security: secured,
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['ativo'],
        properties: { ativo: { type: 'boolean' } } } } } },
      responses: { 200: ok, 403: { description: 'Acesso restrito' }, 404: { description: 'Serviço não encontrado' } },
    } },
  },
}
