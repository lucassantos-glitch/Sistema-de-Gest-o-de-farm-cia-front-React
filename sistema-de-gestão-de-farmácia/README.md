<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Sistema de Gestão de Farmácia - Front-end

Front-end em React + TypeScript conectado a um back-end Java.

## Configuração de Conectividade com Back-end

### URL do Back-end
- **URL Padrão:** `http://localhost:8080`
- **Configuração:** [services/api.ts](services/api.ts)

O front-end se comunica com o back-end via Axios com as seguintes features:
- ✅ Autenticação via Bearer Token (JWT)
- ✅ Interceptadores de requisição/resposta
- ✅ Tratamento automático de tokens expirados (status 401)

### Endpoints Utilizados
- `POST /auth/login` - Autenticação de usuários
- `GET /api/medicamentos` - Lista de medicamentos
- `GET /api/vendas` - Histórico de vendas
- `GET /api/clientes` - Lista de clientes
- E outros conforme necessário

## Run Locally

**Prerequisites:**  
- Node.js (v16+)
- Back-end Java rodando em `http://localhost:8080`

### Passos para executar:

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key

3. **Importante:** Certifique-se que o back-end Java está rodando antes de iniciar o front-end

4. Run the app:
   ```bash
   npm run dev
   ```
   O app será acessível em `http://localhost:3000`

## 🔗 Status de Conectividade com Back-end

### ✅ O que está FUNCIONANDO:
- **Servidor Back-end:** Online em `http://localhost:8080`
- **CORS:** Configurado corretamente
- **Autenticação:** Login funcionando 100% (retorna JWT)
- **Front-end:** Pronto para consumir dados

### ❌ O que precisa fazer no Back-end:
- Implementar controllers REST para:
  - `/api/medicamentos`
  - `/api/vendas`
  - `/api/clientes`
  - `/api/categorias`
  - `/api/estoque`
  - `/api/alertas`
- Conectar com banco de dados

**Relatório completo:** Veja [CONNECTIVITY_REPORT.md](CONNECTIVITY_REPORT.md)

### 🧪 Testar Conectividade

```bash
# Teste básico
npx ts-node testConnection.ts

# Teste completo com banco de dados
npx ts-node testDatabaseConnection.ts

# Diagnóstico detalhado
npx ts-node diagnosticBackend.ts
```
