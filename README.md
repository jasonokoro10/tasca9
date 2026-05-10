# Tasca 9: JWT Avançat + Jerarquia de Rols 🔐

Sistema d'autenticació i autorització professional desenvolupat amb Node.js, Express i MongoDB.

## 🚀 Característiques principals
- **JWT Avançat**: Flux d'Access Token (15 min) i Refresh Token (7 dies).
- **Blacklist de Tokens**: Seguretat robusta per a logouts i revocacions.
- **Jerarquia de Rols**: Herència recursiva de permisos (SUPER_ADMIN > ADMIN > MANAGER > USER > VIEWER).
- **Delegació de Permisos**: Atorgament temporal de permisos entre usuaris amb expiració automàtica via Cron Job.
- **Auditoria Avançada**: Registre detallat d'accions, canvis (diff), IP i temps de resposta.
- **Rate Limiting**: Protecció contra abusos amb límits dinàmics per rol usant Redis.
- **Recuperació de Contrasenya**: Flux segur amb tokens d'un sol ús i enviament d'email.

## 🛠️ Tecnologies
- **Backend**: Node.js, Express.
- **Base de dades**: MongoDB (Mongoose), Redis (Rate limiting).
- **Seguretat**: JWT, Bcrypt, Helmet, CORS, Express-Validator.
- **Testing**: Jest, Supertest.

## 📦 Instal·lació i Ús

1. Instal·lar dependències:
   ```bash
   npm install
   ```
2. Configurar variables d'entorn al `.env`:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/tasca9
   REDIS_URL=redis://localhost:6379
   ACCESS_TOKEN_SECRET=...
   REFRESH_TOKEN_SECRET=...
   ```
3. Executar el Seed per crear la jerarquia inicial:
   ```bash
   npm run seed
   ```
4. Iniciar en mode desenvolupament:
   ```bash
   npm run dev
   ```

## 📖 API Endpoints principals

### Auth
- `POST /api/auth/login`: Login i obtenció de tokens.
- `POST /api/auth/refresh`: Renovació de l'Access Token.
- `POST /api/auth/logout`: Revocació de tokens (Blacklist).
- `POST /api/auth/forgot-password`: Sol·licitud de recuperació.

### Roles & Permisos
- `GET /api/roles/:id/hierarchy`: Veure l'arbre de herència.
- `GET /api/roles/:id/permissions`: Veure tots els permisos (propis + heredats).

### Delegacions
- `POST /api/delegations`: Crear delegació temporal.
- `GET /api/delegations/my`: Veure les meves delegacions actives.

## 🧪 Testing
Executar la suite de tests:
```bash
npm test
```
