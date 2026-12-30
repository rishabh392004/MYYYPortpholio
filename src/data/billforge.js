export const billforge = {
  id: 'billforge',
  title: 'BillForge',
  subtitle: 'Multi-tenant SaaS subscription & usage billing platform',
  repoUrl: 'https://github.com/rishabh392004/BillForge',
  timeframe: 'November – December 2026',
  status: 'Active development',
  stack: [
    'TypeScript',
    'Express 5',
    'PostgreSQL',
    'Prisma 8',
    'Redis 6',
    'Zod 4',
    'Next.js 16',
    'React 19',
    'Tailwind CSS v4',
    'Recharts',
  ],
  problem: {
    summary:
      'Small SaaS teams need isolated multi-tenant billing primitives—organizations, API credentials, plans, customers, and subscriptions—without giving up explicit control over token security, price history, and tenant boundaries.',
    painPoints: [
      'Naive token issuance endpoints mint duplicate tokens under concurrent load (stampede risk) or store raw secrets in the database.',
      'Editing a plan price in place silently alters historical or active customer subscriptions unless prices are snapshotted at subscription creation.',
      'Forgetting an organizationId predicate in any CRUD query leaks data across tenants.',
    ],
    goal:
      'Build a monorepo billing service where every protected query is scoped to a verified API client’s organizationId, tokens are cached safely in Redis with distributed locking, and the management dashboard compiles to a static Next.js export served directly from Express.',
  },
  architecture: {
    caption:
      'Request flow from client applications and the Next.js dashboard through the Express 5 API, Redis token/lock layer, and PostgreSQL relational store.',
    layers: [
      {
        name: 'Client & Dashboard Layer',
        details:
          'Next.js 16 (React 19 + Recharts) management views for overview, plans, customers, subscriptions, and API credentials, plus external server-to-server callers.',
      },
      {
        name: 'Express 5 API Gateway',
        details:
          'Zod 4 request validation, auth middleware resolving Bearer token hashes to req.organizationId, and static serving of the Next.js out/ export.',
      },
      {
        name: 'Redis 6 Coordination Layer',
        details:
          'Caches active Bearer tokens (1-hour TTL) under billforge:token:{apiClientId} and guards concurrent issuance with SET NX EX 20 distributed locks and an atomic Lua unlock script.',
      },
      {
        name: 'PostgreSQL + Prisma 8',
        details:
          'Contract-first relational schema storing organizations, hashed API client secrets, hashed access tokens with expiry/revocation, plans, customers, and subscriptions.',
      },
    ],
    endpoints: [
      { method: 'GET', path: '/api/health', auth: 'Public', purpose: 'Service liveness check' },
      {
        method: 'POST',
        path: '/api/organizations',
        auth: 'Public',
        purpose: 'Register tenant and return one-time bf_client_* / bf_secret_* credentials',
      },
      {
        method: 'POST',
        path: '/api/auth/token',
        auth: 'Client creds',
        purpose: 'Verify SHA-256 secret (timingSafeEqual) and issue cached 1-hour Bearer token',
      },
      {
        method: 'GET / POST / PATCH',
        path: '/api/plans',
        auth: 'Bearer',
        purpose: 'List, create, inspect, and update tenant-scoped billing plans',
      },
      {
        method: 'GET / POST / PATCH',
        path: '/api/customers',
        auth: 'Bearer',
        purpose: 'Manage customers with unique email scoped per organization',
      },
      {
        method: 'GET / POST / PATCH',
        path: '/api/subscriptions',
        auth: 'Bearer',
        purpose: 'Create active subscriptions with price snapshot, inspect, or cancel (/:id/cancel)',
      },
    ],
  },
  dataModel: {
    intro:
      'Defined via contract-first Prisma 8 schema (backend/src/prisma/contract.prisma) with composite unique constraints and foreign-key indexes enforcing tenant boundaries.',
    entities: [
      {
        name: 'Organization',
        purpose: 'Root tenant boundary owning API clients, plans, customers, and subscriptions.',
        fields: [
          { name: 'id', type: 'Int (PK)', note: 'autoincrement' },
          { name: 'name', type: 'String', note: 'required' },
          { name: 'createdAt', type: 'DateTime', note: 'default now()' },
        ],
        constraints: ['1:N ApiClient, Plan, Customer, Subscription'],
      },
      {
        name: 'ApiClient',
        purpose: 'Machine credentials issued once per organization registration.',
        fields: [
          { name: 'id', type: 'Int (PK)', note: 'autoincrement' },
          { name: 'clientId', type: 'String', note: 'unique (bf_client_*)' },
          { name: 'clientSecretHash', type: 'String', note: 'SHA-256 hex' },
          { name: 'active', type: 'Boolean', note: 'default true' },
          { name: 'organizationId', type: 'Int (FK)', note: 'indexed' },
        ],
        constraints: ['UNIQUE(clientId)', 'INDEX(organizationId)'],
      },
      {
        name: 'AccessToken',
        purpose: 'Hashed Bearer tokens with explicit expiration and revocation timestamp.',
        fields: [
          { name: 'id', type: 'Int (PK)', note: 'autoincrement' },
          { name: 'tokenHash', type: 'String', note: 'unique SHA-256 hex' },
          { name: 'apiClientId', type: 'Int (FK)', note: 'indexed' },
          { name: 'expiresAt', type: 'DateTime', note: 'indexed (1h TTL)' },
          { name: 'revokedAt', type: 'DateTime?', note: 'null until revoked' },
        ],
        constraints: ['UNIQUE(tokenHash)', 'INDEX(apiClientId), INDEX(expiresAt)'],
      },
      {
        name: 'Plan',
        purpose: 'Recurring base pricing plus optional included units and overage unit rate.',
        fields: [
          { name: 'id', type: 'Int (PK)', note: 'autoincrement' },
          { name: 'name', type: 'String', note: 'unique per org' },
          { name: 'monthlyPrice', type: 'Int', note: 'default currency INR' },
          { name: 'includedUnits', type: 'Int', note: 'default 0' },
          { name: 'usagePrice', type: 'Int', note: 'default 0' },
          { name: 'active', type: 'Boolean', note: 'default true' },
          { name: 'organizationId', type: 'Int? (FK)', note: 'legacy nullable' },
        ],
        constraints: ['UNIQUE(organizationId, name)', 'INDEX(organizationId)'],
      },
      {
        name: 'Customer',
        purpose: 'Billable customer record isolated per organization.',
        fields: [
          { name: 'id', type: 'Int (PK)', note: 'autoincrement' },
          { name: 'name', type: 'String', note: 'required' },
          { name: 'email', type: 'String', note: 'unique per org' },
          { name: 'organizationId', type: 'Int? (FK)', note: 'legacy nullable' },
        ],
        constraints: ['UNIQUE(organizationId, email)', 'INDEX(organizationId)'],
      },
      {
        name: 'Subscription',
        purpose: 'Links customer and plan with immutable snapshotted price and billing window.',
        fields: [
          { name: 'id', type: 'Int (PK)', note: 'autoincrement' },
          { name: 'customerId', type: 'Int (FK)', note: 'indexed' },
          { name: 'planId', type: 'Int (FK)', note: 'indexed' },
          { name: 'organizationId', type: 'Int (FK)', note: 'indexed' },
          { name: 'status', type: 'String', note: 'default ACTIVE' },
          { name: 'monthlyPrice', type: 'Int', note: 'snapshotted' },
          { name: 'currency', type: 'String', note: 'default INR' },
          { name: 'currentPeriodStart / End', type: 'DateTime', note: '1-month period' },
        ],
        constraints: ['INDEX(customerId, planId, status, organizationId)'],
      },
    ],
  },
  decisions: [
    {
      title: 'Hashed credentials + constant-time comparison',
      detail:
        'Client secrets (bf_secret_*) are displayed once during organization creation and never stored in plaintext. Both secrets and random 32-byte access tokens are hashed with SHA-256 and compared via crypto.timingSafeEqual to reduce timing-attack exposure.',
    },
    {
      title: 'Redis distributed lock with Lua atomic unlock',
      detail:
        'Before minting a token, generateAccessToken checks Redis cache, acquires billforge:token-lock:{apiClientId} with SET NX EX 20 and a UUID owner token, performs a double-check read, and releases the lock using a Lua script that deletes only if the owner value matches.',
    },
    {
      title: 'Compensating revocation on cache failure',
      detail:
        'If storing the newly issued token in Redis fails after the PostgreSQL insert succeeds, the service immediately sets revokedAt on that AccessToken row rather than leaving an uncached orphan token active.',
    },
    {
      title: 'Price snapshotting at subscription creation',
      detail:
        'Subscriptions copy monthlyPrice and currency from Plan when created, protecting existing subscribers from retroactive price changes when a tenant updates plan pricing.',
    },
    {
      title: 'Single-process production serving',
      detail:
        'Express detects and serves the static Next.js export (frontend/my-app/out) alongside /api/* routes, keeping local startup and single-container deployment simple.',
    },
  ],
  tradeoffs: [
    {
      area: 'Immediate revocation vs. DB read load',
      detail:
        'auth.middleware.ts validates the token hash, revocation timestamp, expiry (via Temporal.Instant), and ApiClient.active against PostgreSQL on every request. This guarantees instant revocation at the cost of an extra database query per call.',
    },
    {
      area: 'Simple polling on lock contention',
      detail:
        'Requests that lose the Redis token lock poll up to 30 times at 100ms intervals. It avoids extra pub/sub infrastructure, though heavy burst traffic holds HTTP connections open during regeneration.',
    },
    {
      area: 'Legacy nullable tenant foreign keys',
      detail:
        'Plan.organizationId and Customer.organizationId remain Int? in contract.prisma from an earlier migration before multi-tenancy was required. Controllers strictly filter by req.organizationId, but tightening the schema to non-null is a follow-up cleanup.',
    },
    {
      area: 'No automated test suite yet',
      detail:
        'The backend package.json test script is still unconfigured. Integration tests covering token locking, tenant isolation, and usage-event metering are the next milestone.',
    },
  ],
  currentStatus: {
    phase: 'Core multi-tenant platform implemented (last pushed Dec 29, 2026)',
    done: [
      'Organization registration with one-time API credentials',
      'Redis-cached Bearer token issuance with distributed locking and compensating rollback',
      'Tenant-scoped CRUD for plans, customers, and subscriptions (create, list, inspect, cancel)',
      'Next.js 16 dashboard with overview, plans, customers, subscriptions, analytics, and credentials views',
    ],
    next: [
      'Automated integration test suite for auth, lock contention, and tenant isolation',
      'Usage-event ingestion endpoint and overage billing calculation',
      'Non-null enforcement for Plan.organizationId and Customer.organizationId',
    ],
  },
};
