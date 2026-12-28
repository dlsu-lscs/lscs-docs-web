// Needs the API to be running with its sample content.
import { clickWhenReady, signIn } from '../help';

it('finds a manual from the home page on a phone', () => {
  signIn('ana');
  cy.visit('/');
  clickWhenReady('Toggle Sidebar');
  cy.get('nav[aria-label="Main"]').contains('a', 'Backend').click();
  cy.location('pathname').should('eq', '/manuals/backend');
  cy.contains('h1', 'Sample Backend Manual').should('be.visible');
  cy.contains('a', 'releases').click();
  cy.location('href').should('match', /\/manuals\/release#rollback$/);
});

it('searches with the keyboard and opens the section', () => {
  signIn('ana');
  cy.visit('/');
  clickWhenReady('Search');
  cy.get('input[type="search"]').should('be.focused').type('zzzzqqqq');
  cy.contains('Nothing found').should('be.visible');
  // Enter right after typing still opens the result for what was typed.
  cy.get('input[type="search"]').clear().type('rollback{enter}');
  cy.location('href').should('match', /\/manuals\/release#rollback$/);
  cy.contains('h2', 'Rollback').should('be.visible');
});

it('says so when the search isn’t working, and recovers', () => {
  signIn('ana');
  cy.visit('/');
  cy.intercept('/api/v1/search*', { statusCode: 500 });
  clickWhenReady('Search');
  cy.get('input[type="search"]').type('restore');
  cy.contains('The search isn’t working right now.', { timeout: 20_000 }).should('be.visible');
  cy.intercept('/api/v1/search*', (request) => request.continue());
  cy.contains('button', 'Try again').click();
  cy.contains('Backups').should('be.visible');
});

it('shows a page for wrong addresses', () => {
  signIn('ana');
  cy.request({ url: '/manuals/nothing', failOnStatusCode: false }).its('status').should('eq', 404);
  cy.visit('/manuals/nothing', { failOnStatusCode: false });
  cy.contains('Page not found').should('be.visible');
});
