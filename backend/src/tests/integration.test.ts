import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { buildApp, type BuiltApp } from '../app.js';
import type { PublicUser, TicketRecord } from '../types/domain.js';
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME } from '../utils/cookies.js';

interface SessionJar {
  cookieHeader: string;
  sessionCookie: string;
  csrfToken: string;
  user: PublicUser;
}

interface InjectCookie {
  name: string;
  value: string;
  httpOnly?: boolean;
  sameSite?: string;
}

function extractCookie(cookies: InjectCookie[], cookieName: string): InjectCookie | undefined {
  return cookies.find((cookie) => cookie.name === cookieName);
}

function buildCookieHeader(sessionCookie: string, csrfToken: string): string {
  return `${SESSION_COOKIE_NAME}=${sessionCookie}; ${CSRF_COOKIE_NAME}=${csrfToken}`;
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

  const sessionCookie = extractCookie(response.cookies as InjectCookie[], SESSION_COOKIE_NAME);
  const csrfCookie = extractCookie(response.cookies as InjectCookie[], CSRF_COOKIE_NAME);
  assert.ok(sessionCookie && sessionCookie.value.length > 0, 'Session cookie must be set');
  assert.equal(sessionCookie.httpOnly, true, 'Session cookie must be HttpOnly');
  assert.ok(csrfCookie && csrfCookie.value.length > 0, 'CSRF cookie must be set');

  const body = response.json() as {
    data: { user: PublicUser; csrfToken: string };
  };
  assert.equal(body.data.csrfToken, csrfCookie.value);
  assert.equal('password_hash' in (body.data.user as object), false);
  assert.equal('token' in (body.data as object), false);

  return {
    cookieHeader: buildCookieHeader(sessionCookie.value, csrfCookie.value),
    sessionCookie: sessionCookie.value,
    csrfToken: csrfCookie.value,
    user: body.data.user,
  };
}

describe('SmartSupport Backend — Phase 3 Part 1 Integration Tests', () => {
  let built: BuiltApp;
  let sophie: SessionJar;
  let karim: SessionJar;
  let lucas: SessionJar;
  let claire: SessionJar;

  const createdUserIds: number[] = [];
  const createdTicketIds: number[] = [];

  before(async () => {
    built = await buildApp({
      configOverrides: {
        NODE_ENV: 'test',
        AI_PROVIDER: 'mock',
        RATE_LIMIT_GLOBAL_MAX: '1000',
        RATE_LIMIT_LOGIN_MAX: '50',
      },
      logger: false,
    });

    sophie = await loginAs(
      built,
      '  SOPHIE.MARTIN@atelier-lumiere.fr  ',
      'ClientLumiere2026!'
    );
    karim = await loginAs(
      built,
      'karim.benali@clinique-rive-gauche.fr',
      'ClientClinique2026!'
    );
    lucas = await loginAs(
      built,
      'lucas.moreau@techsolutions.fr',
      'TechLucas2026!'
    );
    claire = await loginAs(
      built,
      'claire.dubois@techsolutions.fr',
      'TechClaire2026!'
    );
  });

  after(async () => {
    if (!built) {
      return;
    }

    const client = await built.pool.connect();
    try {
      await client.query('BEGIN');
      if (createdTicketIds.length > 0) {
        // Temporarily disable immutability trigger inside this teardown transaction only.
        await client.query('ALTER TABLE message DISABLE TRIGGER trg_message_immutable');
        await client.query(
          'DELETE FROM message WHERE id_ticket = ANY($1::int[])',
          [createdTicketIds]
        );
        await client.query('ALTER TABLE message ENABLE TRIGGER trg_message_immutable');
        await client.query(
          'DELETE FROM ticket WHERE id_ticket = ANY($1::int[])',
          [createdTicketIds]
        );
      }
      if (createdUserIds.length > 0) {
        await client.query(
          'DELETE FROM utilisateur WHERE id_utilisateur = ANY($1::int[])',
          [createdUserIds]
        );
      }
      await client.query(
        `SELECT setval(pg_get_serial_sequence('message', 'id_message'), COALESCE((SELECT MAX(id_message) FROM message), 1), true)`
      );
      await client.query(
        `SELECT setval(pg_get_serial_sequence('ticket', 'id_ticket'), COALESCE((SELECT MAX(id_ticket) FROM ticket), 1), true)`
      );
      await client.query(
        `SELECT setval(pg_get_serial_sequence('utilisateur', 'id_utilisateur'), COALESCE((SELECT MAX(id_utilisateur) FROM utilisateur), 1), true)`
      );
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
      await built.app.close();
    }
  });

  it('GET /api/health returns 200 and connected database status', async () => {
    const response = await built.app.inject({
      method: 'GET',
      url: '/api/health',
    });

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), {
      data: {
        status: 'ok',
        database: 'connected',
      },
    });
  });

  it('returns identical generic 401 for unknown email and wrong password', async () => {
    const wrongPasswordResponse = await built.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'sophie.martin@atelier-lumiere.fr',
        password: 'WrongPassword123!',
      },
    });

    const unknownEmailResponse = await built.app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'nobody@does-not-exist.fr',
        password: 'WrongPassword123!',
      },
    });

    assert.equal(wrongPasswordResponse.statusCode, 401);
    assert.equal(unknownEmailResponse.statusCode, 401);
    assert.deepEqual(wrongPasswordResponse.json(), unknownEmailResponse.json());
    assert.deepEqual(wrongPasswordResponse.json(), {
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Email ou mot de passe incorrect.',
      },
    });
  });

  it('enforces strict rate limiting (429) on POST /api/auth/login', async () => {
    const rateLimitedApp = await buildApp({
      configOverrides: {
        NODE_ENV: 'test',
        RATE_LIMIT_LOGIN_MAX: '3',
        RATE_LIMIT_LOGIN_WINDOW_MS: '60000',
      },
      logger: false,
    });

    try {
      for (let attempt = 1; attempt <= 3; attempt += 1) {
        const res = await rateLimitedApp.app.inject({
          method: 'POST',
          url: '/api/auth/login',
          payload: { email: 'unknown@test.fr', password: 'WrongPassword123!' },
        });
        assert.equal(res.statusCode, 401);
      }

      const blockedResponse = await rateLimitedApp.app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'unknown@test.fr', password: 'WrongPassword123!' },
      });
      assert.equal(blockedResponse.statusCode, 429);
      assert.equal(blockedResponse.json().error.code, 'RATE_LIMIT_EXCEEDED');
    } finally {
      await rateLimitedApp.app.close();
    }
  });

  it('registers CLIENT account, ignores forced role, rejects duplicates and whitespace-only company', async () => {
    const blankCompanyResponse = await built.app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: 'blank.company@example.fr',
        password: 'ValidPassword2026!',
        nom_entreprise: '  \t\n  ',
      },
    });
    assert.equal(blankCompanyResponse.statusCode, 400);

    const uniqueEmail = `phase3.test.${Date.now()}@example.fr`;
    const registerResponse = await built.app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: `  ${uniqueEmail.toUpperCase()}  `,
        password: 'ValidPassword2026!',
        nom_entreprise: '  Entreprise Test Phase 3  ',
        role: 'TECHNICIAN',
        telephone: '0600000000',
      },
    });

    assert.equal(registerResponse.statusCode, 201);
    const createdBody = registerResponse.json() as {
      data: { user: PublicUser; csrfToken: string };
    };
    createdUserIds.push(createdBody.data.user.id_utilisateur);

    assert.equal(createdBody.data.user.role, 'CLIENT');
    assert.equal(createdBody.data.user.email, uniqueEmail);
    assert.equal(createdBody.data.user.nom_entreprise, 'Entreprise Test Phase 3');
    assert.equal(createdBody.data.user.nom, null);
    assert.equal(createdBody.data.user.prenom, null);
    assert.equal('password_hash' in (createdBody.data.user as object), false);

    const duplicateNewResponse = await built.app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: uniqueEmail.toUpperCase(),
        password: 'AnotherPassword2026!',
        nom_entreprise: 'Autre Entreprise',
      },
    });
    assert.equal(duplicateNewResponse.statusCode, 409);

    const duplicateSeedResponse = await built.app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: {
        email: '  SOPHIE.MARTIN@atelier-lumiere.fr ',
        password: 'AnotherPassword2026!',
        nom_entreprise: 'Doublon Seed',
      },
    });
    assert.equal(duplicateSeedResponse.statusCode, 409);
  });

  it('handles /api/users/me and /api/auth/logout with and without session', async () => {
    const unauthMe = await built.app.inject({
      method: 'GET',
      url: '/api/users/me',
    });
    assert.equal(unauthMe.statusCode, 401);

    const authMe = await built.app.inject({
      method: 'GET',
      url: '/api/users/me',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(authMe.statusCode, 200);
    assert.equal(authMe.json().data.user.email, 'sophie.martin@atelier-lumiere.fr');
    assert.equal(authMe.json().data.csrfToken, sophie.csrfToken);

    const unauthLogout = await built.app.inject({
      method: 'POST',
      url: '/api/auth/logout',
    });
    assert.equal(unauthLogout.statusCode, 200);
    assert.deepEqual(unauthLogout.json(), { data: { loggedOut: true } });

    const tempSession = await loginAs(
      built,
      'contact@nordlogistique.fr',
      'ClientNord2026!'
    );

    const logoutWithoutCsrf = await built.app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: { cookie: tempSession.cookieHeader },
    });
    assert.equal(logoutWithoutCsrf.statusCode, 403);

    const logoutWithCsrf = await built.app.inject({
      method: 'POST',
      url: '/api/auth/logout',
      headers: {
        cookie: tempSession.cookieHeader,
        'x-csrf-token': tempSession.csrfToken,
      },
    });
    assert.equal(logoutWithCsrf.statusCode, 200);
    const clearedSession = extractCookie(
      logoutWithCsrf.cookies as InjectCookie[],
      SESSION_COOKIE_NAME
    );
    assert.equal(clearedSession?.value, '');
  });

  it('rejects authenticated mutations without valid X-CSRF-Token', async () => {
    const missingCsrf = await built.app.inject({
      method: 'POST',
      url: '/api/tickets',
      headers: { cookie: sophie.cookieHeader },
      payload: {
        titre: 'Test CSRF manquant',
        description: 'Description valide',
        id_produit: 1,
      },
    });
    assert.equal(missingCsrf.statusCode, 403);
    assert.equal(missingCsrf.json().error.code, 'CSRF_INVALID');

    const wrongCsrf = await built.app.inject({
      method: 'POST',
      url: '/api/tickets',
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': 'invalid-csrf-token',
      },
      payload: {
        titre: 'Test CSRF invalide',
        description: 'Description valide',
        id_produit: 1,
      },
    });
    assert.equal(wrongCsrf.statusCode, 403);
    assert.equal(wrongCsrf.json().error.code, 'CSRF_INVALID');
  });

  it('serves GET /api/categories to both roles and distinguishes product versions', async () => {
    for (const userJar of [sophie, lucas]) {
      const catResponse = await built.app.inject({
        method: 'GET',
        url: '/api/categories',
        headers: { cookie: userJar.cookieHeader },
      });
      assert.equal(catResponse.statusCode, 200);
      const categories = catResponse.json().data as Array<{ id_categorie: number; libelle: string }>;
      assert.equal(categories.length, 3);
      assert.deepEqual(
        categories.map((category) => category.libelle).sort(),
        ['Bug', "Demande d'information", 'Facturation'].sort()
      );
    }

    const productsResponse = await built.app.inject({
      method: 'GET',
      url: '/api/products',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(productsResponse.statusCode, 200);
    const products = productsResponse.json().data as Array<{
      id_produit: number;
      nom: string;
      version: string | null;
    }>;
    assert.equal(products.length, 6);

    const cloudErpVersions = products
      .filter((product) => product.nom === 'CloudERP')
      .map((product) => product.version);
    assert.deepEqual(cloudErpVersions, ['1.0', '1.0.0']);

    const nullVersionProducts = products.filter((product) => product.version === null);
    assert.equal(nullVersionProducts.length, 2);

    const firstProductId = products[0]!.id_produit;
    const singleProductResponse = await built.app.inject({
      method: 'GET',
      url: `/api/products/${firstProductId}`,
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(singleProductResponse.statusCode, 200);
    assert.equal(singleProductResponse.json().data.id_produit, firstProductId);

    const missingProductResponse = await built.app.inject({
      method: 'GET',
      url: '/api/products/999999',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(missingProductResponse.statusCode, 404);
  });

  it('enforces exact GET /api/tickets/stats counters for CLIENT and TECHNICIAN', async () => {
    const sophieStatsResponse = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/stats',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(sophieStatsResponse.statusCode, 200);
    assert.deepEqual(sophieStatsResponse.json(), {
      data: {
        total: 4,
        ouvert: 2,
        en_cours: 1,
        ferme: 1,
      },
    });

    const lucasStatsResponse = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/stats',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(lucasStatsResponse.statusCode, 200);
    assert.deepEqual(lucasStatsResponse.json(), {
      data: {
        disponibles: 4,
        mes_en_cours: 2,
        mes_traites: 1,
        critiques_a_traiter: 2,
      },
    });
  });

  it('isolates CLIENT tickets, forbids urgency filters, and returns identical 404', async () => {
    const listResponse = await built.app.inject({
      method: 'GET',
      url: '/api/tickets',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(listResponse.statusCode, 200);
    const body = listResponse.json() as {
      data: TicketRecord[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    };
    assert.equal(body.meta.total, 4);
    assert.ok(body.data.every((ticket) => ticket.id_client === sophie.user.id_utilisateur));

    const forbiddenPriority = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?priorite=CRITIQUE',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(forbiddenPriority.statusCode, 403);

    const forbiddenUnrated = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?unrated=true',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(forbiddenUnrated.statusCode, 403);

    const unclassifiedResponse = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?unclassified=true',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(unclassifiedResponse.statusCode, 200);
    assert.equal(unclassifiedResponse.json().meta.total, 1);

    const searchByNumber = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?search=1',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(searchByNumber.statusCode, 200);
    // Ticket #1 belongs to Karim and must never appear in Sophie's search results.
    assert.ok(
      (searchByNumber.json().data as TicketRecord[]).every((ticket) => ticket.id_ticket !== 1)
    );

    const forbiddenTicket = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/1',
      headers: { cookie: sophie.cookieHeader },
    });
    const missingTicket = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/999999',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(forbiddenTicket.statusCode, 404);
    assert.equal(missingTicket.statusCode, 404);
    assert.deepEqual(forbiddenTicket.json(), missingTicket.json());

    const forbiddenMessages = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/5/messages',
      headers: { cookie: sophie.cookieHeader },
    });
    const missingMessages = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/999999/messages',
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(forbiddenMessages.statusCode, 404);
    assert.deepEqual(forbiddenMessages.json(), missingMessages.json());
  });

  it('isolates TECHNICIAN tickets and applies combined filters and sort whitelist', async () => {
    const availableResponse = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?view=available',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(availableResponse.statusCode, 200);
    assert.equal(availableResponse.json().meta.total, 4);

    const assignedResponse = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?view=assigned',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(assignedResponse.statusCode, 200);
    assert.deepEqual(
      (assignedResponse.json().data as TicketRecord[]).map((t) => t.id_ticket).sort(),
      [5, 7]
    );

    const closedResponse = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?view=closed',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(closedResponse.statusCode, 200);
    assert.deepEqual(
      (closedResponse.json().data as TicketRecord[]).map((t) => t.id_ticket),
      [8]
    );

    // Claire's EN_COURS (#6) and FERME (#9) must return identical 404 to non-existent ticket.
    const claireInProgress = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/6',
      headers: { cookie: lucas.cookieHeader },
    });
    const claireClosed = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/9',
      headers: { cookie: lucas.cookieHeader },
    });
    const missingTicket = await built.app.inject({
      method: 'GET',
      url: '/api/tickets/999999',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(claireInProgress.statusCode, 404);
    assert.equal(claireClosed.statusCode, 404);
    assert.deepEqual(claireInProgress.json(), missingTicket.json());
    assert.deepEqual(claireClosed.json(), missingTicket.json());

    const combinedFilter = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?view=available&unclassified=true&unrated=true',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(combinedFilter.statusCode, 200);
    assert.deepEqual(
      (combinedFilter.json().data as TicketRecord[]).map((t) => t.id_ticket),
      [2]
    );

    const invalidSort = await built.app.inject({
      method: 'GET',
      url: '/api/tickets?sort=id_ticket;DROP%20TABLE%20ticket',
      headers: { cookie: lucas.cookieHeader },
    });
    assert.equal(invalidSort.statusCode, 400);
  });

  it('runs full ticket lifecycle: create, atomic concurrent CLAIM, messages, RELEASE, classification, CLOSE', async () => {
    // 1. Technician cannot create tickets
    const techCreate = await built.app.inject({
      method: 'POST',
      url: '/api/tickets',
      headers: {
        cookie: lucas.cookieHeader,
        'x-csrf-token': lucas.csrfToken,
      },
      payload: {
        titre: 'Interdit',
        description: 'Un technicien ne crée pas de ticket.',
        id_produit: 1,
      },
    });
    assert.equal(techCreate.statusCode, 403);

    // 2. Non-existent product returns 404
    const missingProduct = await built.app.inject({
      method: 'POST',
      url: '/api/tickets',
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': sophie.csrfToken,
      },
      payload: {
        titre: 'Produit absent',
        description: 'Description valide',
        id_produit: 999999,
      },
    });
    assert.equal(missingProduct.statusCode, 404);

    // 3. Sophie creates ticket (forced id_client pointing to Karim must be ignored)
    const createResponse = await built.app.inject({
      method: 'POST',
      url: '/api/tickets',
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': sophie.csrfToken,
      },
      payload: {
        titre: '  Test cycle de vie Phase 3  ',
        description: 'Description de test complète pour vérification atomique.',
        id_produit: 1,
        id_client: karim.user.id_utilisateur,
      },
    });
    assert.equal(createResponse.statusCode, 201);
    const createdTicket = createResponse.json().data as TicketRecord;
    createdTicketIds.push(createdTicket.id_ticket);

    assert.equal(createdTicket.id_client, sophie.user.id_utilisateur);
    assert.equal(createdTicket.titre, 'Test cycle de vie Phase 3');
    assert.equal(createdTicket.statut, 'OUVERT');
    assert.equal(createdTicket.id_technicien, null);
    assert.equal(createdTicket.id_categorie, null);
    assert.equal(createdTicket.priorite, null);
    assert.equal(createdTicket.ai_classification_status, 'EN_COURS');
    assert.equal(createdTicket.ai_classification_version, 0);

    // Wait for background mock triage to complete, then verify it reached TERMINE.
    await built.aiService.waitForPendingClassifications();
    const afterTriageResponse = await built.app.inject({
      method: 'GET',
      url: `/api/tickets/${createdTicket.id_ticket}`,
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(afterTriageResponse.statusCode, 200);
    assert.equal(afterTriageResponse.json().data.ai_classification_status, 'TERMINE');

    // Reset classification fields on this temporary ticket to verify partial manual update below.
    await built.pool.query(
      `UPDATE ticket
       SET id_categorie = NULL,
           priorite = NULL,
           ai_classification_status = 'NON_DEMARRE',
           ai_classification_version = 0,
           ai_classification_started_at = NULL
       WHERE id_ticket = $1`,
      [createdTicket.id_ticket]
    );

    // 4. Messages forbidden while OUVERT
    const messageOnOpen = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': sophie.csrfToken,
      },
      payload: { contenu: 'Trop tôt !' },
    });
    assert.equal(messageOnOpen.statusCode, 409);

    // 5. Concurrent CLAIM: exactly one 200 and one 409
    const [claimLucas, claimClaire] = await Promise.all([
      built.app.inject({
        method: 'PATCH',
        url: `/api/tickets/${createdTicket.id_ticket}/assignment`,
        headers: {
          cookie: lucas.cookieHeader,
          'x-csrf-token': lucas.csrfToken,
        },
        payload: { action: 'CLAIM' },
      }),
      built.app.inject({
        method: 'PATCH',
        url: `/api/tickets/${createdTicket.id_ticket}/assignment`,
        headers: {
          cookie: claire.cookieHeader,
          'x-csrf-token': claire.csrfToken,
        },
        payload: { action: 'CLAIM' },
      }),
    ]);

    const claimStatuses = [claimLucas.statusCode, claimClaire.statusCode].sort((a, b) => a - b);
    assert.deepEqual(claimStatuses, [200, 409]);

    const winner = claimLucas.statusCode === 200 ? lucas : claire;
    const loser = claimLucas.statusCode === 200 ? claire : lucas;

    // 6. Direct EN_COURS -> EN_COURS reassignment is impossible
    const secondClaim = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/assignment`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { action: 'CLAIM' },
    });
    assert.equal(secondClaim.statusCode, 409);

    // 7. Messages: authorized participants succeed, unauthorized fail with 404, unvalidated AI fails with 400
    const clientMessage = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': sophie.csrfToken,
      },
      payload: { contenu: 'Bonjour, merci pour la prise en charge.' },
    });
    assert.equal(clientMessage.statusCode, 201);

    const otherClientMessage = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: karim.cookieHeader,
        'x-csrf-token': karim.csrfToken,
      },
      payload: { contenu: 'Intrusion client' },
    });
    assert.equal(otherClientMessage.statusCode, 404);

    const loserTechMessage = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { contenu: 'Intrusion technicien' },
    });
    assert.equal(loserTechMessage.statusCode, 404);

    const unvalidatedAiMessage = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: winner.cookieHeader,
        'x-csrf-token': winner.csrfToken,
      },
      payload: {
        contenu: 'Réponse IA non validée',
        source: 'AI_ASSISTED',
        validated: false,
      },
    });
    assert.equal(unvalidatedAiMessage.statusCode, 400);

    const validatedAiMessage = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: winner.cookieHeader,
        'x-csrf-token': winner.csrfToken,
      },
      payload: {
        contenu: 'Réponse IA relue et validée.',
        source: 'AI_ASSISTED',
        validated: true,
      },
    });
    assert.equal(validatedAiMessage.statusCode, 201);

    // 8. RELEASE requires confirmed: true and preserves messages
    const unconfirmedRelease = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/assignment`,
      headers: {
        cookie: winner.cookieHeader,
        'x-csrf-token': winner.csrfToken,
      },
      payload: { action: 'RELEASE', confirmed: false },
    });
    assert.equal(unconfirmedRelease.statusCode, 400);

    const confirmedRelease = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/assignment`,
      headers: {
        cookie: winner.cookieHeader,
        'x-csrf-token': winner.csrfToken,
      },
      payload: { action: 'RELEASE', confirmed: true },
    });
    assert.equal(confirmedRelease.statusCode, 200);
    assert.equal(confirmedRelease.json().data.statut, 'OUVERT');
    assert.equal(confirmedRelease.json().data.id_technicien, null);

    const messagesAfterRelease = await built.app.inject({
      method: 'GET',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: { cookie: sophie.cookieHeader },
    });
    assert.equal(messagesAfterRelease.statusCode, 200);
    assert.equal(messagesAfterRelease.json().data.length, 2);

    const sendAfterRelease = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': sophie.csrfToken,
      },
      payload: { contenu: 'Nouveau message après libération' },
    });
    assert.equal(sendAfterRelease.statusCode, 409);

    // 9. Reclaim by the other technician succeeds
    const reclaimResponse = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/assignment`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { action: 'CLAIM' },
    });
    assert.equal(reclaimResponse.statusCode, 200);
    assert.equal(reclaimResponse.json().data.id_technicien, loser.user.id_utilisateur);

    // 10. Simulate an in-flight AI classification then apply partial manual correction
    await built.pool.query(
      `UPDATE ticket
       SET ai_classification_status = 'EN_COURS',
           ai_classification_started_at = CURRENT_TIMESTAMP
       WHERE id_ticket = $1`,
      [createdTicket.id_ticket]
    );

    const clientClassify = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/classification`,
      headers: {
        cookie: sophie.cookieHeader,
        'x-csrf-token': sophie.csrfToken,
      },
      payload: { priorite: 'CRITIQUE' },
    });
    assert.equal(clientClassify.statusCode, 403);

    const wrongTechClassify = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/classification`,
      headers: {
        cookie: winner.cookieHeader,
        'x-csrf-token': winner.csrfToken,
      },
      payload: { priorite: 'CRITIQUE' },
    });
    assert.equal(wrongTechClassify.statusCode, 404);

    const emptyClassify = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/classification`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: {},
    });
    assert.equal(emptyClassify.statusCode, 400);

    const partialClassify = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/classification`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { priorite: 'CRITIQUE' },
    });
    assert.equal(partialClassify.statusCode, 200);
    const classifiedTicket = partialClassify.json().data as TicketRecord;
    assert.equal(classifiedTicket.priorite, 'CRITIQUE');
    assert.equal(classifiedTicket.id_categorie, null);
    assert.equal(classifiedTicket.ai_classification_version, 1);
    assert.equal(classifiedTicket.ai_classification_status, 'INVALIDE');

    // 11. Closure requires confirmed: true and locks ticket read-only
    const unconfirmedClose = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/status`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { statut: 'FERME', confirmed: false },
    });
    assert.equal(unconfirmedClose.statusCode, 400);

    const closeResponse = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/status`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { statut: 'FERME', confirmed: true },
    });
    assert.equal(closeResponse.statusCode, 200);
    const closedTicket = closeResponse.json().data as TicketRecord;
    assert.equal(closedTicket.statut, 'FERME');
    assert.equal(closedTicket.id_technicien, loser.user.id_utilisateur);
    assert.ok(closedTicket.date_cloture !== null);
    assert.ok(new Date(closedTicket.date_cloture).getTime() >= new Date(closedTicket.date_creation).getTime());

    const msgAfterClose = await built.app.inject({
      method: 'POST',
      url: `/api/tickets/${createdTicket.id_ticket}/messages`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { contenu: 'Après clôture' },
    });
    assert.equal(msgAfterClose.statusCode, 409);

    const releaseAfterClose = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/assignment`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { action: 'RELEASE', confirmed: true },
    });
    assert.equal(releaseAfterClose.statusCode, 409);

    const classifyAfterClose = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/classification`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { priorite: 'FAIBLE' },
    });
    assert.equal(classifyAfterClose.statusCode, 409);

    const reopenAttempt = await built.app.inject({
      method: 'PATCH',
      url: `/api/tickets/${createdTicket.id_ticket}/status`,
      headers: {
        cookie: loser.cookieHeader,
        'x-csrf-token': loser.csrfToken,
      },
      payload: { statut: 'EN_COURS', confirmed: true },
    });
    assert.equal(reopenAttempt.statusCode, 400);
  });
});
