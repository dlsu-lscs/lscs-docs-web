// Needs the API to be running with its sample content.
import { clickWhenReady, signIn } from '../help';

it('signed-out people see only the sign-in page, which remembers where they were going', () => {
  cy.visit('/manuals/backend');
  cy.location('pathname').should('eq', '/sign-in');
  cy.contains('Sample Backend').should('not.exist');
  cy.intercept('POST', '/api/auth/sign-in/social', { statusCode: 500, body: {} }).as('start');
  clickWhenReady('Continue with Google');
  cy.wait('@start').its('request.body.callbackURL').should('eq', '/manuals/backend');
  cy.contains('We couldn’t reach LSCS Docs').should('be.visible');
  for (const path of ['/api/v1/pages', '/api/v1/page?path=/', '/api/v1/search?q=sample']) {
    cy.request({ url: path, failOnStatusCode: false }).its('status').should('eq', 401);
  }
});

it('a made-up cookie doesn’t get anyone in', () => {
  cy.setCookie('lscs-docs.session_token', 'made-up.signature');
  cy.visit('/');
  cy.location('pathname').should('eq', '/sign-in');
});

it('someone who isn’t a member is told what to do', () => {
  cy.visit('/sign-in?error=not_a_member');
  cy.contains('ask your head').should('be.visible');
});

it('members can’t see a heads-only page, and heads can', () => {
  cy.viewport(1280, 800);
  signIn('ana');
  cy.visit('/heads', { failOnStatusCode: false });
  cy.contains('Page not found').should('be.visible');
  cy.get('nav[aria-label="Main"]').should('not.contain', 'Heads only');
  // What the server sent, not only what's drawn.
  cy.request('/').its('body').should('not.contain', 'Heads only');

  signIn('head');
  cy.visit('/');
  cy.get('nav[aria-label="Main"]').contains('a', 'Heads only').click();
  cy.contains('Only heads can open this page').should('be.visible');
});

it('signing out ends the session', () => {
  cy.viewport(1280, 800);
  signIn('ana');
  cy.visit('/');
  cy.getCookie('lscs-docs.session_token').then((cookie) => {
    clickWhenReady('button[aria-label="Sign out"]');
    cy.location('pathname').should('eq', '/sign-in');
    // The old cookie is refused too, not only removed from the browser.
    cy.setCookie('lscs-docs.session_token', cookie?.value ?? '');
    cy.request({ url: '/api/v1/pages', failOnStatusCode: false }).its('status').should('eq', 401);
  });
});
