import { Router, type RequestHandler } from 'express'
import { z } from 'zod'
import type { MonitorStore } from '../database/monitor.js'
import { authorizedUrl } from '../services/probe.js'
import { diagnosticCode } from '../diagnostics.js'
import { demo } from './demo.js'

export function monitorRouter(config: {
  store: MonitorStore; allowed: ReadonlySet<string>; admin: RequestHandler; origin: RequestHandler
  authenticate: RequestHandler; dashboard: () => Promise<unknown>; changed: () => Promise<void>
}) {
  const router = Router()
  const id = z.coerce.number().int().positive().max(4_294_967_295)
  router.get('/demo', (_req, res) => {
    res.json({ status: true, mensagem: 'Dados fictícios.', resultado: [demo] })
  })
  router.get('/monitor', config.authenticate, async (_req, res) => {
    res.json({ status: true, mensagem: 'Indicadores carregados.', resultado: [await config.dashboard()] })
  })
  router.get('/servicos', config.authenticate, config.admin, async (_req, res) => {
    res.json({ status: true, mensagem: 'Serviços carregados.', resultado: await config.store.services() })
  })
  router.post('/servicos', config.origin, config.authenticate, config.admin, async (req, res) => {
    const data = z.strictObject({ nome: z.string().trim().min(2).max(100), url: z.string().max(500) }).parse(req.body)
    const url = authorizedUrl(data.url, config.allowed)
    if (!url) {
      res.status(422).json({ status: false, mensagem: 'Destino HTTPS fora da lista autorizada.', resultado: [] })
      return
    }
    try {
      const service = await config.store.create(data.nome, url.href)
      await config.changed()
      res.status(201).json({ status: true, mensagem: 'Serviço cadastrado.', resultado: [{ id: service }] })
    } catch (error) {
      if (diagnosticCode(error) !== 'ER_DUP_ENTRY') throw error
      res.status(409).json({ status: false, mensagem: 'Destino já cadastrado.', resultado: [] })
    }
  })
  router.patch('/servicos/:id', config.origin, config.authenticate, config.admin, async (req, res) => {
    const data = z.strictObject({ ativo: z.boolean() }).parse(req.body)
    if (!await config.store.setEnabled(id.parse(req.params.id), data.ativo)) {
      res.status(404).json({ status: false, mensagem: 'Serviço não encontrado.', resultado: [] })
      return
    }
    await config.changed()
    res.json({ status: true, mensagem: 'Serviço atualizado.', resultado: [] })
  })
  return router
}
