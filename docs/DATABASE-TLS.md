# TLS local

O script `Initialize-Local.ps1` reutiliza o gerador de CA do Starter. O certificado valida `mysql` dentro do Compose e `localhost` no host. `api/db-config.ts` configura a CA e exige identidade verificável. As chaves ficam na pasta de trabalho ignorada pelo Git. Para verificar o banco, consulte `/api/health` e execute a integração local. Cada projeto deve conservar CA, schema e usuários próprios.
