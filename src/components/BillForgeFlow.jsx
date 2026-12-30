import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Play, RotateCcw } from 'lucide-react';

const NODES = {
  client: {
    id: 'client',
    step: '01',
    label: 'Next.js 16 Client',
    sub: 'frontend/my-app',
    file: 'frontend/my-app/components/Dashboard.tsx',
    role: 'Management dashboard (overview, plans, customers, subscriptions, credentials) and external API callers sending JSON requests over HTTPS.',
  },
  express: {
    id: 'express',
    step: '02',
    label: 'Express 5 API',
    sub: 'backend/src/server.ts',
    file: 'backend/src/server.ts',
    role: 'Routes /api/organizations, /api/auth, /api/plans, /api/customers, and /api/subscriptions, and serves the static Next.js out/ export.',
  },
  middleware: {
    id: 'middleware',
    step: '03',
    label: 'Auth & Zod',
    sub: 'auth.middleware.ts',
    file: 'backend/src/middleware/auth.middleware.ts',
    role: 'Validates request bodies with Zod 4, hashes incoming Bearer tokens with SHA-256, checks expiry and revocation, and attaches req.organizationId.',
  },
  redis: {
    id: 'redis',
    step: '04',
    label: 'Redis 6',
    sub: 'Token cache & SET NX lock',
    file: 'backend/src/services/token.service.ts',
    role: 'Caches active Bearer tokens (1h TTL) under billforge:token:{apiClientId} and prevents concurrent stampedes with SET NX EX 20 + Lua atomic unlock.',
  },
  postgres: {
    id: 'postgres',
    step: '05',
    label: 'PostgreSQL',
    sub: 'Prisma 8 ORM · Tenant-scoped',
    file: 'backend/src/prisma/contract.prisma',
    role: 'Contract-first relational store for Organization, ApiClient, AccessToken, Plan, Customer, and Subscription (with snapshotted price).',
  },
};

const TOP_TIER = [NODES.client, NODES.express, NODES.middleware];
const DATA_TIER = [NODES.redis, NODES.postgres];

const FLOWS = {
  token: {
    id: 'token',
    label: 'POST /api/auth/token',
    steps: [
      { nodeId: 'client', note: 'Sends clientId (bf_client_*) and secret (bf_secret_*).' },
      { nodeId: 'express', note: 'Dispatches to auth.controller.ts with Zod body validation.' },
      { nodeId: 'postgres', note: 'Fetches ApiClient hash and verifies secret with crypto.timingSafeEqual.' },
      { nodeId: 'redis', note: 'Checks cache; acquires SET NX EX 20 lock and stores 1h token.' },
      { nodeId: 'express', note: 'Returns Bearer token (revokes DB row if Redis cache write fails).' },
    ],
  },
  subscription: {
    id: 'subscription',
    label: 'GET /api/subscriptions',
    steps: [
      { nodeId: 'client', note: 'Calls endpoint with Authorization: Bearer <token> header.' },
      { nodeId: 'express', note: 'Matches protected route in subscription.routes.ts.' },
      { nodeId: 'middleware', note: 'SHA-256 hashes Bearer token and resolves req.organizationId.' },
      { nodeId: 'postgres', note: 'Queries subscriptions filtered strictly by organizationId.' },
      { nodeId: 'express', note: 'Responds 200 OK with tenant-isolated subscriptions and snapshotted prices.' },
    ],
  },
};

function NodeButton({ node, isCurrent, isSelected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`w-full min-w-0 text-left px-3.5 py-3 rounded-xl border transition-all duration-200 ${
        isCurrent
          ? 'border-accent bg-accent text-accent-fg shadow-sm'
          : isSelected
            ? 'border-accent bg-surface text-ink shadow-sm'
            : 'border-line bg-surface/95 text-ink hover:border-muted/50 hover:bg-subtle/70'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs sm:text-[13px] font-semibold leading-snug truncate">
          {node.label}
        </span>
        <span
          className={`font-mono text-[10px] shrink-0 tabular-nums ${
            isCurrent ? 'opacity-75' : 'text-muted'
          }`}
        >
          {node.step}
        </span>
      </div>
      <span
        className={`block font-mono text-[11px] mt-1 truncate ${
          isCurrent ? 'opacity-80' : 'text-muted'
        }`}
      >
        {node.sub}
      </span>
    </button>
  );
}

export function BillForgeFlow() {
  const [flowId, setFlowId] = useState('token');
  const [selectedNodeId, setSelectedNodeId] = useState('middleware');
  const [stepIndex, setStepIndex] = useState(-1);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const flow = FLOWS[flowId];
  const activeStep = stepIndex >= 0 ? flow.steps[stepIndex] : null;
  const inspectedNode = NODES[selectedNodeId] ?? NODES.client;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const stopAnimation = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRunning(false);
  };

  const handleReset = () => {
    stopAnimation();
    setStepIndex(-1);
  };

  const handleSendRequest = () => {
    stopAnimation();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const lastIndex = flow.steps.length - 1;
      setStepIndex(lastIndex);
      setSelectedNodeId(flow.steps[lastIndex].nodeId);
      return;
    }

    setRunning(true);
    let idx = 0;

    const advance = () => {
      setStepIndex(idx);
      setSelectedNodeId(flow.steps[idx].nodeId);
      if (idx < flow.steps.length - 1) {
        idx += 1;
        timerRef.current = setTimeout(advance, 650);
      } else {
        setRunning(false);
      }
    };

    advance();
  };

  const handleFlowSwitch = (nextFlowId) => {
    stopAnimation();
    setFlowId(nextFlowId);
    setStepIndex(-1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Choose BillForge request path"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-subtle border border-line"
        >
          {Object.values(FLOWS).map((item) => {
            const active = flowId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleFlowSwitch(item.id)}
                aria-pressed={active}
                className={`px-2.5 py-1.5 rounded-md font-mono text-[11px] sm:text-xs transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-surface text-ink border border-line shadow-sm'
                    : 'text-muted border border-transparent hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSendRequest}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-accent-fg bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{running ? 'Tracing...' : 'Send request'}</span>
          </button>
          {stepIndex >= 0 && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset request trace"
              className="inline-flex items-center justify-center p-2 rounded-lg border border-line bg-surface text-muted hover:text-ink transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Two-tier architecture matching BillForge's real request + storage flow */}
      <div className="rounded-xl border border-line/80 bg-canvas/75 bg-arch-dots p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:items-center gap-2">
          {TOP_TIER.map((node, index) => (
            <div key={node.id} className="flex items-center gap-2 lg:flex-1 min-w-0">
              <NodeButton
                node={node}
                isCurrent={activeStep?.nodeId === node.id}
                isSelected={selectedNodeId === node.id}
                onClick={() => setSelectedNodeId(node.id)}
              />
              {index < TOP_TIER.length - 1 && (
                <ChevronRight
                  className={`hidden lg:block w-4 h-4 shrink-0 transition-colors ${
                    activeStep?.nodeId === node.id ? 'text-ink' : 'text-muted/45'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 px-1">
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
          <span className="font-mono text-[10px] text-muted whitespace-nowrap">
            Cache &amp; persistence layer
          </span>
          <span className="h-px flex-1 bg-line" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {DATA_TIER.map((node) => (
            <NodeButton
              key={node.id}
              node={node}
              isCurrent={activeStep?.nodeId === node.id}
              isSelected={selectedNodeId === node.id}
              onClick={() => setSelectedNodeId(node.id)}
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-console-bg border border-console-line px-4 py-3.5 text-console-ink">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <span className="font-mono text-xs font-medium text-amber">
            {activeStep
              ? `Step ${stepIndex + 1}/${flow.steps.length} · ${inspectedNode.label}`
              : inspectedNode.label}
          </span>
          <span className="font-mono text-[11px] text-console-muted break-all">
            {inspectedNode.file}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-console-ink/90 leading-relaxed">
          {activeStep ? activeStep.note : inspectedNode.role}
        </p>
      </div>
    </div>
  );
}
