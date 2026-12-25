import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import type { probe } from '../services/probe.js'

export type Check = Awaited<ReturnType<typeof probe>>
export type Service = RowDataPacket & { id: number; nome: string; url: string; ativo: number; estado: string }

export function monitorStore(pool: Pool) {
  return {
    async dashboard() {
      const [services] = await pool.query<Service[]>('SELECT id,nome,estado,ativo FROM TblServico ORDER BY nome LIMIT 100')
      const [[summary]] = await pool.query<RowDataPacket[]>(`SELECT COUNT(*) total,
        ROUND(AVG(disponivel)*100,2) disponibilidade, ROUND(AVG(latenciaMs),0) latencia
        FROM TblVerificacao WHERE verificadaEm >= UTC_TIMESTAMP(3) - INTERVAL 24 HOUR`)
      const [history] = await pool.query<RowDataPacket[]>(`SELECT s.nome, v.disponivel,v.latenciaMs,v.codigoHttp,
        DATE_FORMAT(v.verificadaEm,'%Y-%m-%dT%H:%i:%sZ') horario
        FROM TblVerificacao v JOIN TblServico s ON s.id=v.servicoId ORDER BY v.id DESC LIMIT 100`)
      const [incidents] = await pool.query<RowDataPacket[]>(`SELECT i.id,s.nome,
        DATE_FORMAT(i.abertoEm,'%Y-%m-%dT%H:%i:%sZ') abertoEm,
        DATE_FORMAT(i.recuperadoEm,'%Y-%m-%dT%H:%i:%sZ') recuperadoEm
        FROM TblIncidente i JOIN TblServico s ON s.id=i.servicoId ORDER BY i.id DESC LIMIT 50`)
      return { services, summary, history: history.reverse(), incidents }
    },
    async services() {
      const [rows] = await pool.query<Service[]>('SELECT id,nome,url,estado,ativo FROM TblServico ORDER BY id DESC LIMIT 100')
      return rows
    },
    async create(name: string, url: string) {
      const [result] = await pool.execute<ResultSetHeader>('INSERT INTO TblServico (nome,url) VALUES (?,?)', [name, url])
      return result.insertId
    },
    async setEnabled(id: number, enabled: boolean) {
      const [result] = await pool.execute<ResultSetHeader>('UPDATE TblServico SET ativo=? WHERE id=?', [enabled, id])
      return result.affectedRows !== 0
    },
    async due(allowed: string[]) {
      const [rows] = await pool.query<Service[]>(`SELECT id,nome,url,ativo,estado FROM TblServico
        WHERE ativo=TRUE AND url IN (?) AND
        (ultimaVerificacao IS NULL OR ultimaVerificacao <= UTC_TIMESTAMP(3) - INTERVAL 60 SECOND)
        ORDER BY ultimaVerificacao,id LIMIT 4`, [allowed])
      return rows
    },
    async record(id: number, check: Check) {
      const db = await pool.getConnection()
      try {
        await db.beginTransaction()
        const [[service]] = await db.execute<Service[]>(
          'SELECT ativo,estado FROM TblServico WHERE id=? FOR UPDATE', [id])
        if (!service?.ativo) { await db.rollback(); return false }
        const next = check.available ? 'disponivel' : 'indisponivel'
        await db.execute(`INSERT INTO TblVerificacao (servicoId,disponivel,latenciaMs,codigoHttp,verificadaEm)
          VALUES (?,?,?,?,UTC_TIMESTAMP(3))`, [id, check.available, check.latency, check.code])
        if (!check.available && service.estado !== 'indisponivel') {
          await db.execute('INSERT INTO TblIncidente (servicoId,abertoEm) VALUES (?,UTC_TIMESTAMP(3))', [id])
        }
        if (check.available && service.estado === 'indisponivel') {
          await db.execute('UPDATE TblIncidente SET recuperadoEm=UTC_TIMESTAMP(3) WHERE servicoId=? AND recuperadoEm IS NULL', [id])
        }
        await db.execute('UPDATE TblServico SET estado=?,ultimaVerificacao=UTC_TIMESTAMP(3) WHERE id=?', [next, id])
        await db.commit()
        return true
      } catch (error) {
        await db.rollback()
        throw error
      } finally { db.release() }
    },
  }
}
export type MonitorStore = ReturnType<typeof monitorStore>
