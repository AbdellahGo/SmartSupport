import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { buildApp, type BuiltApp } from '../app.js';
import { loadEnvironmentConfig } from '../config/env.js';
import { parseClassificationOutput, parseDraftOutput } from '../services/ai/aiOutputParser.js';
import {
  createAiProviderClient,
  type AiProviderClient,
} from '../services/ai/aiProviderClient.js';
import { sanitizeTextForAi } from '../services/ai/piiFilter.js';
import type { PublicUser, TicketRecord } from '../types/domain.js';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME } from '../utils/cookies.js';
import { AppError } from '../utils/errors.js';

interface SessionJar {
  cookieHeader: string;
  csrfToken: string;
  user: PublicUser;
}

interface InjectCookie {
  name: string;
  value: string;
}

async function loginAs(
  built: BuiltApp,
  email: string,
  password: string
): Promise<SessionJar> {
  const response = await built.app.inject({
    method: 'POST',
    url: '/api/auth/login',
    payload: { email, password },
  });
  assert.equal(response.statusCode, 200, `Login failed for ${email}: ${response.body}`);
  const cookies = response.cookies as InjectCookie[];
  const sessionCookie = cookies.find((cookie) => cookie.name === SESSION_COOKIE_NAME);
  const csrfCookie = cookies.find((cookie) => cookie.name === CSRF_COOKIE_NAME);
  assert.ok(sessionCookie && csrfCookie);

  const body = response.json() as { data: { user: PublicUser; csrfToken: string } };
  return {
    cookieHeader: `${SESSION_COOKIE_NAME}=${sessionCookie.value}; ${CSRF_COOKIE_NAME}=${csrfCookie.value}`,
    csrfToken: csrfCookie.value,
    user: body.data.user,
  };
}

describe('SmartSupport AI Module — Unit Tests', () => {
  it('masks emails, phones, IBANs, card numbers, and secrets while preserving business refs', () => {
    const raw =
      'Client jean.dupont@acme.fr tel 06 12 34 56 78 ou +33 1 42 68 55 00. ' +
      'IBAN FR76 3000 6000 0112 3456 7890 189, iban secondaire fr76 3000 6000 0112 3456 7890 189, carte 4532 0151 1283 0366. ' +
      'Header Bearer eyJhbGciOiJIUzI1NiJ9.abcdef api_key=sk-1234567890abcdef123456 password=MySecret! ' +
      'Facture #F-2026-118 produit CloudERP 1.0.0 erreur HTTP 500.';

    const sanitized = sanitizeTextForAi(raw);

    assert.equal(sanitized.includes('jean.dupont@acme.fr'), false);
    assert.equal(sanitized.includes('06 12 34 56 78'), false);
    assert.equal(sanitized.includes('+33 1 42 68 55 00'), false);
    assert.equal(sanitized.includes('FR76 3000'), false);
    assert.equal(sanitized.includes('fr76 3000'), false);
    assert.equal(sanitized.includes('4532 0151'), false);
    assert.equal(sanitized.includes('eyJhbGciOiJIUzI1NiJ9'), false);
    assert.equal(sanitized.includes('sk-1234567890abcdef123456'), false);
    assert.equal(sanitized.includes('MySecret!'), false);

    assert.ok(sanitized.includes('[EMAIL_MASQUE]'));
    assert.ok(sanitized.includes('[TEL_MASQUE]'));
    assert.ok(sanitized.includes('[PAIEMENT_MASQUE]'));
    assert.ok(sanitized.includes('[SECRET_MASQUE]'));
    assert.ok(sanitized.includes('#F-2026-118'));
    assert.ok(sanitized.includes('1.0.0'));
    assert.ok(sanitized.includes('500'));
  });

  it('parses valid classification JSON (raw, fenced, reasoning tags, smart apostrophe) and rejects invalid output', () => {
    assert.deepEqual(
      parseClassificationOutput('{"categorie":"Bug","priorite":"CRITIQUE"}'),
      { categorie: 'Bug', priorite: 'CRITIQUE' }
    );

    assert.deepEqual(
      parseClassificationOutput(
        '<think>Reasoning...</think>\n```json\n{"categorie":"Demande d\u2019information","priorite":"FAIBLE"}\n```'
      ),
      { categorie: "Demande d'information", priorite: 'FAIBLE' }
    );

    assert.throws(
      () => parseClassificationOutput('{"categorie":"Évolution","priorite":"FAIBLE"}'),
      (error: unknown) => error instanceof AppError && error.code === 'AI_INVALID_OUTPUT'
    );

    assert.throws(
      () => parseClassificationOutput('{"categorie":"Bug","priorite":"URGENT"}'),
      (error: unknown) => error instanceof AppError && error.code === 'AI_INVALID_OUTPUT'
    );

    assert.throws(
      () => parseClassificationOutput('not json at all'),
      (error: unknown) => error instanceof AppError && error.code === 'AI_INVALID_OUTPUT'
    );

    assert.equal(parseDraftOutput('<think>hmm</think>\nBonjour client.'), 'Bonjour client.');
    assert.throws(
      () => parseDraftOutput('   '),
      (error: unknown) => error instanceof AppError && error.code === 'AI_INVALID_OUTPUT'
    );
  });

  it('configures local (no Auth), openrouter (Bearer), google (x-goog-api-key), and maps HTTP/timeout errors', async () => {
    // 1. Local Magnitude: no Authorization header
    let capturedUrl = '';
    let capturedHeaders: Record<string, string> = {};
    const localConfig = loadEnvironmentConfig({
      AI_PROVIDER: 'local',
      LOCAL_AI_BASE_URL: 'http://127.0.0.1:10100/inference/v1',
      LOCAL_AI_MODEL: 'local-test-model',
    });
    const localClient = createAiProviderClient(localConfig, async (url, init) => {
      capturedUrl = String(url);
      capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: '{"categorie":"Facturation","priorite":"MOYEN"}' } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });
    const localResult = await localClient.classifyTicket({
      titre: 'Facture TVA',
      description: 'Taux incorrect',
      produitNom: 'FactuPro',
      produitVersion: '2.4',
    });
    assert.deepEqual(localResult, { categorie: 'Facturation', priorite: 'MOYEN' });
    assert.equal(capturedUrl, 'http://127.0.0.1:10100/inference/v1/chat/completions');
    assert.equal('Authorization' in capturedHeaders, false);

    // 2. OpenRouter: Bearer header + missing key guard
    const openrouterMissingKey = createAiProviderClient(
      loadEnvironmentConfig({
        AI_PROVIDER: 'openrouter',
        OPENROUTER_API_KEY: '',
        OPENROUTER_MODEL: 'some/model',
      })
    );
    await assert.rejects(
      () =>
        openrouterMissingKey.classifyTicket({
          titre: 'Test',
          description: 'Desc',
          produitNom: 'CloudERP',
          produitVersion: '1.0',
        }),
      (error: unknown) =>
        error instanceof AppError && error.statusCode === 503 && error.code === 'AI_UNAVAILABLE'
    );

    const openrouterClient = createAiProviderClient(
      loadEnvironmentConfig({
        AI_PROVIDER: 'openrouter',
        OPENROUTER_API_KEY: 'sk-test-fake-key-for-unit-test',
        OPENROUTER_MODEL: 'openai/gpt-oss-20b',
      }),
      async (_url, init) => {
        capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
        return new Response(JSON.stringify({ error: 'quota' }), { status: 429 });
      }
    );
    await assert.rejects(
      () =>
        openrouterClient.classifyTicket({
          titre: 'Test',
          description: 'Desc',
          produitNom: 'CloudERP',
          produitVersion: '1.0',
        }),
      (error: unknown) =>
        error instanceof AppError && error.statusCode === 429 && error.code === 'AI_QUOTA_EXCEEDED'
    );
    assert.equal(capturedHeaders.Authorization, 'Bearer sk-test-fake-key-for-unit-test');

    // 3. Google Gemini: x-goog-api-key header + timeout mapping
    const googleMissingKey = createAiProviderClient(
      loadEnvironmentConfig({
        AI_PROVIDER: 'google',
        GOOGLE_AI_API_KEY: '',
        GOOGLE_AI_MODEL: 'CHANGE_ME_GEMINI_MODEL_ID',
      })
    );
    await assert.rejects(
      () => googleMissingKey.generateDraft(
        { titre: 'T', description: 'D', produitNom: 'P', produitVersion: null },
        []
      ),
      (error: unknown) =>
        error instanceof AppError && error.statusCode === 503 && error.code === 'AI_UNAVAILABLE'
    );

    const googleClient = createAiProviderClient(
      loadEnvironmentConfig({
        AI_PROVIDER: 'google',
        GOOGLE_AI_API_KEY: 'fake-google-key',
        GOOGLE_AI_MODEL: 'gemini-2.5-flash',
      }),
      async (url, init) => {
        capturedUrl = String(url);
        capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
        return new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: 'Bonjour depuis Gemini.' }] } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    );
    const draft = await googleClient.generateDraft(
      { titre: 'T', description: 'D', produitNom: 'P', produitVersion: null },
      []
    );
    assert.equal(draft, 'Bonjour depuis Gemini.');
    assert.equal(
      capturedUrl,
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
    );
    assert.equal(capturedHeaders['x-goog-api-key'], 'fake-google-key');

    const timeoutClient = createAiProviderClient(
      loadEnvironmentConfig({
        AI_PROVIDER: 'local',
        LOCAL_AI_MODEL: 'local-test-model',
      }),
      async () => {
        const timeoutError = new Error('Timed out');
        timeoutError.name = 'TimeoutError';
        throw timeoutError;
      }
    );
    await assert.rejects(
      () =>
        timeoutClient.classifyTicket({
          titre: 'T',
          description: 'D',
          produitNom: 'P',
          produitVersion: null,
        }),
      (error: unknown) =>
        error instanceof AppError && error.statusCode === 504 && error.code === 'AI_TIMEOUT'
    );
  });
});

describe('SmartSupport AI Routes & Race Conditions — Integration Tests', () => {
  const createdTicketIds: number[] = [];

  async function cleanupTickets(built: BuiltApp, ticketIds: number[]): Promise<void> {
    if (ticketIds.length === 0) {
      return;
    }
    const client = await built.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('ALTER TABLE message DISABLE TRIGGER trg_message_immutable');
      await client.query('DELETE FROM message WHERE id_ticket = ANY($1::int[])', [ticketIds]);
      await client.query('ALTER TABLE message ENABLE TRIGGER trg_message_immutable');
      await client.query('DELETE FROM ticket WHERE id_ticket = ANY($1::int[])', [ticketIds]);
      await client.query(
        `SELECT setval(pg_get_serial_sequence('message', 'id_message'), COALESCE((SELECT MAX(id_message) FROM message), 1), true)`
      );
      await client.query(
        `SELECT setval(pg_get_serial_sequence('ticket', 'id_ticket'), COALESCE((SELECT MAX(id_ticket) FROM ticket), 1), true)`
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  let sharedBuilt: BuiltApp;
  let sophie: SessionJar;
  let lucas: SessionJar;
  let claire: SessionJar;

  before(async () => {
    sharedBuilt = await buildApp({
      configOverrides: {
        NODE_ENV: 'test',
        AI_PROVIDER: 'mock',
        RATE_LIMIT_GLOBAL_MAX: '1000',
        RATE_LIMIT_LOGIN_MAX: '50',
        RATE_LIMIT_AI_MAX: '50',
      },
      logger: false,
    });
    sophie = await loginAs(
      sharedBuilt,
      'sophie.martin@atelier-lumiere.fr',
      'ClientLumiere2026!'
    );
    lucas = await loginAs(sharedBuilt, 'lucas.moreau@techsolutions.fr', 'TechLucas2026!');
    claire = await loginAs(sharedBuilt, 'claire.dubois@techsolutions.fr', 'TechClaire2026!');
  });

  after(async () => {
    await sharedBuilt.aiService.waitForPendingClassifications();
    await cleanupTickets(sharedBuilt, createdTicketIds);
    await sharedBuilt.app.close();
  });

  it('POST /api/tickets returns 201 immediately in EN_COURS and finishes as TERMINE asynchronously', async () => {
    const createRes = await sharedBuilt.app.inject({
      method: 'POST',
      url: '/api/tickets',
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': sophie.csrfToken,
      },
      payload: {
        titre: 'Erreur 500 sur la facture mensuelle',
        description: 'Blocage critique lors de la génération PDF.',
        id_produit: 1,
      },
    });

    assert.equal(createRes.statusCode, 201);
    const created = createRes.json().data as TicketRecord;
    createdTicketIds.push(created.id_ticket);
    assert.equal(created.ai_classification_status, 'EN_COURS');

    await sharedBuilt.aiService.waitForPendingClassifications();

    const getRes = await sharedBuilt.app.inject({
      method: 'GET',
      url: `/api/tickets/${created.id_ticket}`,
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(getRes.statusCode, 200);
    const updated = getRes.json().data as TicketRecord;
    assert.equal(updated.ai_classification_status, 'TERMINE');
    assert.ok(updated.id_categorie !== null);
    assert.equal(updated.priorite, 'CRITIQUE');
  });

  it('ignores stale initial AI output when a human corrects classification mid-flight (RG-006)', async () => {
    let releaseAi!: () => void;
    const aiGate = new Promise<void>((resolve) => {
      releaseAi = resolve;
    });

    const delayedProvider: AiProviderClient = {
      providerName: 'mock',
      async classifyTicket() {
        await aiGate;
        return { categorie: 'Bug', priorite: 'CRITIQUE' };
      },
      async generateDraft() {
        return 'Brouillon test';
      },
    };

    const raceBuilt = await buildApp({
      configOverrides: { NODE_ENV: 'test', RATE_LIMIT_GLOBAL_MAX: '1000' },
      logger: false,
      aiProviderClient: delayedProvider,
    });

    try {
      const sophieRace = await loginAs(
        raceBuilt,
        'sophie.martin@atelier-lumiere.fr',
        'ClientLumiere2026!'
      );
      const lucasRace = await loginAs(
        raceBuilt,
        'lucas.moreau@techsolutions.fr',
        'TechLucas2026!'
      );

      const createRes = await raceBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets',
        headers: {
          cookie: sophieRace.cookieHeader,
          'x-csrf-token': sophieRace.csrfToken,
        },
        payload: {
          titre: 'Course correction humaine vs IA',
          description: 'Description de test',
          id_produit: 1,
        },
      });
      assert.equal(createRes.statusCode, 201);
      const ticket = createRes.json().data as TicketRecord;
      createdTicketIds.push(ticket.id_ticket);

      // Lucas claims the ticket while initial classification is still EN_COURS.
      const claimRes = await raceBuilt.app.inject({
        method: 'PATCH',
        url: `/api/tickets/${ticket.id_ticket}/assignment`,
        headers: {
          cookie: lucasRace.cookieHeader,
          'x-csrf-token': lucasRace.csrfToken,
        },
        payload: { action: 'CLAIM' },
      });
      assert.equal(claimRes.statusCode, 200);

      // Lucas applies a manual partial correction (priorite = FAIBLE), invalidating the in-flight run.
      const patchRes = await raceBuilt.app.inject({
        method: 'PATCH',
        url: `/api/tickets/${ticket.id_ticket}/classification`,
        headers: {
          cookie: lucasRace.cookieHeader,
          'x-csrf-token': lucasRace.csrfToken,
        },
        payload: { priorite: 'FAIBLE' },
      });
      assert.equal(patchRes.statusCode, 200);
      assert.equal(patchRes.json().data.ai_classification_status, 'INVALIDE');
      assert.equal(patchRes.json().data.ai_classification_version, 1);

      // Release the stale AI result (Bug / CRITIQUE) — it must be ignored completely.
      releaseAi();
      await raceBuilt.aiService.waitForPendingClassifications();

      const finalRes = await raceBuilt.app.inject({
        method: 'GET',
        url: `/api/tickets/${ticket.id_ticket}`,
        headers: { cookie: lucasRace.cookieHeader },
      });
      const finalTicket = finalRes.json().data as TicketRecord;
      assert.equal(finalTicket.priorite, 'FAIBLE');
      assert.equal(finalTicket.id_categorie, null);
      assert.equal(finalTicket.ai_classification_status, 'INVALIDE');
    } finally {
      releaseAi();
      await raceBuilt.app.close();
    }
  });

  it('enforces permissions, partial COALESCE retry, and error handling on POST /api/tickets/:id/ai/classify', async () => {
    let behavior: 'ok' | 'timeout' | 'quota' | 'unavailable' | 'invalid' = 'ok';
    const controllableProvider: AiProviderClient = {
      providerName: 'mock',
      async classifyTicket() {
        if (behavior === 'timeout') {
          throw new AppError(504, 'AI_TIMEOUT', 'Timeout test');
        }
        if (behavior === 'quota') {
          throw new AppError(429, 'AI_QUOTA_EXCEEDED', 'Quota test');
        }
        if (behavior === 'unavailable') {
          throw new AppError(503, 'AI_UNAVAILABLE', 'Unavailable test');
        }
        if (behavior === 'invalid') {
          throw new AppError(503, 'AI_INVALID_OUTPUT', 'Invalid output test');
        }
        return { categorie: 'Bug', priorite: 'CRITIQUE' };
      },
      async generateDraft() {
        return 'Brouillon.';
      },
    };

    const ctrlBuilt = await buildApp({
      configOverrides: { NODE_ENV: 'test', RATE_LIMIT_GLOBAL_MAX: '1000', RATE_LIMIT_AI_MAX: '50' },
      logger: false,
      aiProviderClient: controllableProvider,
    });

    try {
      const sophieCtrl = await loginAs(
        ctrlBuilt,
        'sophie.martin@atelier-lumiere.fr',
        'ClientLumiere2026!'
      );
      const lucasCtrl = await loginAs(
        ctrlBuilt,
        'lucas.moreau@techsolutions.fr',
        'TechLucas2026!'
      );
      const claireCtrl = await loginAs(
        ctrlBuilt,
        'claire.dubois@techsolutions.fr',
        'TechClaire2026!'
      );

      // Client forbidden on classify
      const clientRes = await ctrlBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets/5/ai/classify',
        headers: { cookie: sophieCtrl.cookieHeader, 'x-csrf-token': sophieCtrl.csrfToken },
      });
      assert.equal(clientRes.statusCode, 403);

      // Other technician gets 404 on Claire's ticket #6
      const otherTechRes = await ctrlBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets/6/ai/classify',
        headers: { cookie: lucasCtrl.cookieHeader, 'x-csrf-token': lucasCtrl.csrfToken },
      });
      assert.equal(otherTechRes.statusCode, 404);

      // OUVERT (#2) and FERME (#8) and complete EN_COURS (#5) return 409
      const openRes = await ctrlBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets/2/ai/classify',
        headers: { cookie: lucasCtrl.cookieHeader, 'x-csrf-token': lucasCtrl.csrfToken },
      });
      assert.equal(openRes.statusCode, 409);

      const closedRes = await ctrlBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets/8/ai/classify',
        headers: { cookie: lucasCtrl.cookieHeader, 'x-csrf-token': lucasCtrl.csrfToken },
      });
      assert.equal(closedRes.statusCode, 409);

      const completeRes = await ctrlBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets/5/ai/classify',
        headers: { cookie: lucasCtrl.cookieHeader, 'x-csrf-token': lucasCtrl.csrfToken },
      });
      assert.equal(completeRes.statusCode, 409);

      // Create temp ticket with initial failure, claim it, manually set Facturation (categorie=3), leave priorite=NULL
      behavior = 'unavailable';
      const createRes = await ctrlBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets',
        headers: { cookie: sophieCtrl.cookieHeader, 'x-csrf-token': sophieCtrl.csrfToken },
        payload: {
          titre: 'Test relance partielle',
          description: 'Description valide',
          id_produit: 1,
        },
      });
      const tempTicket = createRes.json().data as TicketRecord;
      createdTicketIds.push(tempTicket.id_ticket);
      await ctrlBuilt.aiService.waitForPendingClassifications();

      await ctrlBuilt.app.inject({
        method: 'PATCH',
        url: `/api/tickets/${tempTicket.id_ticket}/assignment`,
        headers: { cookie: claireCtrl.cookieHeader, 'x-csrf-token': claireCtrl.csrfToken },
        payload: { action: 'CLAIM' },
      });

      await ctrlBuilt.app.inject({
        method: 'PATCH',
        url: `/api/tickets/${tempTicket.id_ticket}/classification`,
        headers: { cookie: claireCtrl.cookieHeader, 'x-csrf-token': claireCtrl.csrfToken },
        payload: { id_categorie: 3 },
      });

      // Test all error mappings preserve existing categorie=3 and mark ECHEC
      for (const [mode, expectedStatus, expectedCode] of [
        ['timeout', 504, 'AI_TIMEOUT'],
        ['quota', 429, 'AI_QUOTA_EXCEEDED'],
        ['unavailable', 503, 'AI_UNAVAILABLE'],
        ['invalid', 503, 'AI_INVALID_OUTPUT'],
      ] as const) {
        behavior = mode;
        const errRes = await ctrlBuilt.app.inject({
          method: 'POST',
          url: `/api/tickets/${tempTicket.id_ticket}/ai/classify`,
          headers: { cookie: claireCtrl.cookieHeader, 'x-csrf-token': claireCtrl.csrfToken },
        });
        assert.equal(errRes.statusCode, expectedStatus);
        assert.equal(errRes.json().error.code, expectedCode);
      }

      // Now retry succeeds: must preserve id_categorie=3 (Facturation) and only fill priorite=CRITIQUE
      behavior = 'ok';
      const successRes = await ctrlBuilt.app.inject({
        method: 'POST',
        url: `/api/tickets/${tempTicket.id_ticket}/ai/classify`,
        headers: { cookie: claireCtrl.cookieHeader, 'x-csrf-token': claireCtrl.csrfToken },
      });
      assert.equal(successRes.statusCode, 200);
      const retried = successRes.json().data as TicketRecord;
      assert.equal(retried.id_categorie, 3);
      assert.equal(retried.priorite, 'CRITIQUE');
      assert.equal(retried.ai_classification_status, 'TERMINE');
    } finally {
      await ctrlBuilt.app.close();
    }
  });

  it('enforces permissions, no DB persistence, and rate limiting on POST /api/tickets/:id/ai/draft and register', async () => {
    const clientDraft = await sharedBuilt.app.inject({
      method: 'POST',
      url: '/api/tickets/5/ai/draft',
      headers: { cookie: sophie.cookieHeader, 'x-csrf-token': sophie.csrfToken },
    });
    assert.equal(clientDraft.statusCode, 403);

    const otherTechDraft = await sharedBuilt.app.inject({
      method: 'POST',
      url: '/api/tickets/6/ai/draft',
      headers: { cookie: lucas.cookieHeader, 'x-csrf-token': lucas.csrfToken },
    });
    assert.equal(otherTechDraft.statusCode, 404);

    const openDraft = await sharedBuilt.app.inject({
      method: 'POST',
      url: '/api/tickets/2/ai/draft',
      headers: { cookie: lucas.cookieHeader, 'x-csrf-token': lucas.csrfToken },
    });
    assert.equal(openDraft.statusCode, 409);

    const closedDraft = await sharedBuilt.app.inject({
      method: 'POST',
      url: '/api/tickets/8/ai/draft',
      headers: { cookie: lucas.cookieHeader, 'x-csrf-token': lucas.csrfToken },
    });
    assert.equal(closedDraft.statusCode, 409);

    const beforeMessages = await sharedBuilt.app.inject({
      method: 'GET',
      url: '/api/tickets/5/messages',
      headers: { cookie: lucas.cookieHeader },
    });
    const beforeCount = (beforeMessages.json().data as unknown[]).length;

    const okDraft = await sharedBuilt.app.inject({
      method: 'POST',
      url: '/api/tickets/5/ai/draft',
      headers: { cookie: lucas.cookieHeader, 'x-csrf-token': lucas.csrfToken },
    });
    assert.equal(okDraft.statusCode, 200);
    assert.equal(okDraft.json().data.provider, 'mock');
    assert.ok(typeof okDraft.json().data.draft === 'string' && okDraft.json().data.draft.length > 20);

    const afterMessages = await sharedBuilt.app.inject({
      method: 'GET',
      url: '/api/tickets/5/messages',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal((afterMessages.json().data as unknown[]).length, beforeCount);

    // Rate limit test for AI draft & public register
    const limitedBuilt = await buildApp({
      configOverrides: {
        NODE_ENV: 'test',
        AI_PROVIDER: 'mock',
        RATE_LIMIT_AI_MAX: '2',
        RATE_LIMIT_REGISTER_MAX: '2',
      },
      logger: false,
    });
    try {
      const lucasLimited = await loginAs(
        limitedBuilt,
        'lucas.moreau@techsolutions.fr',
        'TechLucas2026!'
      );
      for (let i = 0; i < 2; i += 1) {
        const res = await limitedBuilt.app.inject({
          method: 'POST',
          url: '/api/tickets/5/ai/draft',
          headers: {
            cookie: lucasLimited.cookieHeader,
            'x-csrf-token': lucasLimited.csrfToken,
          },
        });
        assert.equal(res.statusCode, 200);
      }
      const blockedDraft = await limitedBuilt.app.inject({
        method: 'POST',
        url: '/api/tickets/5/ai/draft',
        headers: {
          cookie: lucasLimited.cookieHeader,
          'x-csrf-token': lucasLimited.csrfToken,
        },
      });
      assert.equal(blockedDraft.statusCode, 429);

      for (let i = 0; i < 2; i += 1) {
        const res = await limitedBuilt.app.inject({
          method: 'POST',
          url: '/api/auth/register',
          payload: { email: 'invalid-email', password: 'short', nom_entreprise: '' },
        });
        assert.equal(res.statusCode, 400);
      }
      const blockedRegister = await limitedBuilt.app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: { email: 'invalid-email', password: 'short', nom_entreprise: '' },
      });
      assert.equal(blockedRegister.statusCode, 429);
    } finally {
      await limitedBuilt.app.close();
    }
  });
});
