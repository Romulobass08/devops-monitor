import { Resolver } from 'node:dns/promises'
import { request } from 'node:https'
import { isIP } from 'node:net'
import ipaddr from 'ipaddr.js'

export function authorizedUrl(value: string, allowed: ReadonlySet<string>) {
  if (value.length > 500 || !/^[\x21-\x7e]+$/.test(value) || /[\\?#]/.test(value)) return
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port || isIP(url.hostname) ||
        !url.hostname.includes('.') || url.hostname.endsWith('.') || !allowed.has(url.href)) return
    return url
  } catch { return }
}

export function publicIpv4(address: string) {
  return isIP(address) === 4 && ipaddr.parse(address).range() === 'unicast'
}

export async function probe(value: string, allowed: ReadonlySet<string>, timeoutMs = 5000) {
  const started = performance.now()
  const signal = AbortSignal.timeout(timeoutMs)
  try {
    const url = authorizedUrl(value, allowed)
    if (!url) throw new Error('Destino fora da lista')
    const resolver = new Resolver()
    const cancel = () => resolver.cancel()
    signal.addEventListener('abort', cancel, { once: true })
    const addresses = await resolver.resolve4(url.hostname)
      .finally(() => signal.removeEventListener('abort', cancel))
    if (addresses.length === 0 || addresses.some(address => !publicIpv4(address))) throw new Error('DNS recusado')
    const address = addresses[0]
    const code = await new Promise<number | null>((resolve, reject) => {
      const req = request(url, {
        method: 'GET', agent: false, family: 4, signal,
        lookup: (_host, _options, done) => done(null, address, 4),
      }, res => {
        resolve(res.statusCode ?? null)
        res.destroy()
      })
      req.once('error', reject)
      req.end()
    })
    return { available: code !== null && code >= 200 && code < 300, latency: Math.round(performance.now() - started), code }
  } catch {
    return { available: false, latency: Math.round(performance.now() - started), code: null }
  }
}
