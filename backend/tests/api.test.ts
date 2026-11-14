// Tests simples de l'API (lecture seule : ils ne modifient pas la base).
// Lancer l'API d'abord (npm start), puis dans un autre terminal : npm test
import { test } from 'node:test';
import assert from 'node:assert';

const API = 'http://localhost:' + (process.env.PORT || 3000) + '/api';

test('la liste des paniers répond et contient des paniers', async () => {
  const reponse = await fetch(API + '/paniers');
  assert.strictEqual(reponse.status, 200);
  const paniers = await reponse.json();
  assert.ok(paniers.length > 0);
  // règle du projet : au moins -50 %
  for (const p of paniers) {
    assert.ok(p.prix <= p.ancien / 2, 'panier ' + p.id + ' à moins de -50 %');
  }
});

test('une fiche panier existe et une fiche inconnue renvoie 404', async () => {
  const ok = await fetch(API + '/paniers/1');
  assert.strictEqual(ok.status, 200);
  const inconnu = await fetch(API + '/paniers/99999');
  assert.strictEqual(inconnu.status, 404);
});

test('les commerces et les recettes répondent', async () => {
  const commerces = await fetch(API + '/commerces');
  assert.strictEqual(commerces.status, 200);
  const recettes = await fetch(API + '/recettes');
  assert.strictEqual(recettes.status, 200);
  assert.ok((await recettes.json()).length > 0);
});

test('connexion refusée avec un mauvais mot de passe', async () => {
  const reponse = await fetch(API + '/auth/connexion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'personne@exemple.tn', motDePasse: 'faux' })
  });
  assert.strictEqual(reponse.status, 401);
  const corps = await reponse.json();
  assert.ok(corps.erreur);
});

test('réserver sans être connecté est refusé', async () => {
  const reponse = await fetch(API + '/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ panierId: 1, quantite: 1 })
  });
  assert.strictEqual(reponse.status, 401);
});

test('l\'espace admin est protégé', async () => {
  const reponse = await fetch(API + '/admin/comptes');
  assert.strictEqual(reponse.status, 401);
});
