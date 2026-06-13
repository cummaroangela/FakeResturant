// cypress/e2e/fakerestaurant.cy.js
// 10 Test End-to-End per FakeRestaurant

const BASE_URL = "http://localhost:5173";
const TEST_EMAIL = "test_e2e@fakerestaurant.com";
const TEST_PASSWORD = "password123";
const TEST_USERNAME = "TestE2E";

// ─────────────────────────────────────────────
// TEST 1 — La pagina di login si carica
// ─────────────────────────────────────────────
describe("Test 1 - Pagina di Login", () => {
  it("Mostra il form di login con email, password e bottone", () => {
    cy.visit(BASE_URL);
    cy.contains("Accedi").should("be.visible");
    cy.get('input[type="email"]').should("be.visible");
    cy.get('input[type="password"]').should("be.visible");
    cy.get('button[type="submit"]').should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 2 — Registrazione nuovo utente
// ─────────────────────────────────────────────
describe("Test 2 - Registrazione", () => {
  it("Registra un nuovo utente con successo", () => {
    // Email unica ad ogni esecuzione per evitare duplicati
    const uniqueEmail = `test_e2e_${Date.now()}@fakerestaurant.com`;
    cy.visit(`${BASE_URL}/register`);
    cy.get('input[placeholder="Nome"]').type(TEST_USERNAME);
    cy.get('input[type="email"]').type(uniqueEmail);
    cy.get('input[type="password"]').type(TEST_PASSWORD);
    cy.get('button[type="submit"]').click();
    cy.contains("Registrazione completata", { timeout: 5000 }).should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 3 — Login con credenziali errate
// ─────────────────────────────────────────────
describe("Test 3 - Login con credenziali errate", () => {
  it("Mostra un messaggio di errore con credenziali sbagliate", () => {
    cy.visit(BASE_URL);
    cy.get('input[type="email"]').type("sbagliata@email.com");
    cy.get('input[type="password"]').type("passwordsbagliata");
    cy.get('button[type="submit"]').click();
    cy.get(".auth-error", { timeout: 5000 }).should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 4 — Login con credenziali corrette
// ─────────────────────────────────────────────
describe("Test 4 - Login corretto", () => {
  it("Effettua il login e reindirizza alla home", () => {
    cy.visit(BASE_URL);
    cy.get('input[type="email"]').type(TEST_EMAIL);
    cy.get('input[type="password"]').type(TEST_PASSWORD);
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 5000 }).should("include", "/home");
    cy.contains("FakeRestaurant").should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 5 — La home mostra i bottoni principali
// ─────────────────────────────────────────────
describe("Test 5 - Home Page", () => {
  beforeEach(() => {
    cy.visit(BASE_URL);
    cy.get('input[type="email"]').type(TEST_EMAIL);
    cy.get('input[type="password"]').type(TEST_PASSWORD);
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 5000 }).should("include", "/home");
  });

  it("Mostra i bottoni Esplora Ristoranti e Aggiungi Ristorante", () => {
    cy.contains("Esplora Ristoranti").should("be.visible");
    cy.contains("Aggiungi un Ristorante").should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 6 — Lista ristoranti visibile
// ─────────────────────────────────────────────
describe("Test 6 - Lista Ristoranti", () => {
  it("La pagina ristoranti è accessibile anche senza login", () => {
    cy.visit(`${BASE_URL}/restaurants`);
    cy.contains("Ristoranti").should("be.visible");
    cy.get('input[placeholder*="Cerca"]').should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 7 — Ricerca ristoranti per nome
// ─────────────────────────────────────────────
describe("Test 7 - Ricerca Ristoranti", () => {
  it("Filtra i ristoranti in base al testo inserito", () => {
    cy.visit(`${BASE_URL}/restaurants`);
    cy.get('input[placeholder*="Cerca"]').type("zzz_nessun_risultato");
    cy.contains("Nessun ristorante trovato", { timeout: 3000 }).should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 8 — Creazione nuovo ristorante
// ─────────────────────────────────────────────
describe("Test 8 - Creazione Ristorante", () => {
  let createdRestaurantId = null;

  beforeEach(() => {
    cy.visit(BASE_URL);
    cy.get('input[type="email"]').type(TEST_EMAIL);
    cy.get('input[type="password"]').type(TEST_PASSWORD);
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 5000 }).should("include", "/home");
  });

  it("Crea un nuovo ristorante e viene reindirizzato alla sua pagina", () => {
    cy.visit(`${BASE_URL}/add-restaurant`);
    cy.get('input[placeholder*="Trattoria"]').type("Ristorante Test E2E");
    cy.get("textarea").type("Un ristorante creato automaticamente dal test.");
    cy.get(".leaflet-container").click(200, 190);
    cy.wait(1500);
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 8000 }).should("include", "/restaurant/");
    cy.contains("Ristorante Test E2E").should("be.visible");

    // Salva l'ID del ristorante creato dall'URL
    cy.url().then((url) => {
      const id = url.split("/restaurant/")[1];
      createdRestaurantId = id;

      // Elimina il ristorante appena creato tramite API
      const token = localStorage.getItem("token");
      cy.request({
        method: "DELETE",
        url: `http://localhost:5000/api/restaurants/${id}`,
        headers: { Authorization: `Bearer ${token}` },
        failOnStatusCode: false,
      }).then((res) => {
        expect(res.status).to.eq(200);
      });
    });
  });
});

// ─────────────────────────────────────────────
// TEST 9 — Scrittura di una recensione
// ─────────────────────────────────────────────
describe("Test 9 - Scrittura Recensione", () => {
  beforeEach(() => {
    cy.visit(BASE_URL);
    cy.get('input[type="email"]').type(TEST_EMAIL);
    cy.get('input[type="password"]').type(TEST_PASSWORD);
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 5000 }).should("include", "/home");
  });

  it("Scrive una recensione su un ristorante esistente", () => {
    cy.visit(`${BASE_URL}/restaurants`);
    cy.get("article.restaurant-card", { timeout: 5000 })
      .first()
      .contains("Vedi")
      .click();
    cy.url().should("include", "/restaurant/");
    cy.get("textarea").type("Esperienza surreale: il cameriere parlava solo in binario.");
    cy.get("select").select("4");
    cy.contains("Invia recensione").click();
    cy.contains("Esperienza surreale", { timeout: 5000 }).should("be.visible");
  });
});

// ─────────────────────────────────────────────
// TEST 10 — Logout
// ─────────────────────────────────────────────
describe("Test 10 - Logout", () => {
  beforeEach(() => {
    cy.visit(BASE_URL);
    cy.get('input[type="email"]').type(TEST_EMAIL);
    cy.get('input[type="password"]').type(TEST_PASSWORD);
    cy.get('button[type="submit"]').click();
    cy.url({ timeout: 5000 }).should("include", "/home");
  });

  it("Effettua il logout e torna alla pagina di login", () => {
    cy.contains("Logout").click();
    cy.url({ timeout: 3000 }).should("eq", `${BASE_URL}/`);
    cy.contains("Accedi").should("be.visible");
  });
});








