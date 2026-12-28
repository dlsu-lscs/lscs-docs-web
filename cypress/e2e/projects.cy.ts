// Needs the API to be running with its sample content.
import { clickWhenReady, signIn } from '../help';

beforeEach(() => {
  signIn('ana');
});

it('shows status and type for each project, and opens the rest', () => {
  cy.visit('/');
  clickWhenReady('Toggle Sidebar');
  cy.get('nav[aria-label="Main"]').contains('a', 'Projects').click();
  cy.contains('h1', 'Projects').should('be.visible');
  cy.contains('summary', 'Sample Shop').should('contain', 'Live').and('contain', 'App');
  cy.contains('a', 'sample-shop-api').should('not.be.visible');
  cy.contains('summary', 'Sample Shop').click();
  cy.contains('a', 'sample-shop-api').should('be.visible');
  cy.contains('summary', 'Sample Planner').click();
  cy.get('#sample-planner').should('contain', 'Private').and('contain', 'Not set');
});

it('filters by status and type, and keeps them in the address', () => {
  cy.visit('/projects');
  cy.contains('Sample Fair').should('not.exist');
  clickWhenReady('Archived');
  cy.contains('Sample Fair').should('be.visible');
  cy.contains('Sample Shop').should('not.exist');
  cy.location('search').should('eq', '?status=Archived');
  cy.reload();
  cy.contains('Sample Fair').should('be.visible');
  clickWhenReady('Current');
  cy.get('select[aria-label="Type"]').select('Service');
  cy.contains('Sample Login').should('be.visible');
  cy.contains('Sample Shop').should('not.exist');
  cy.get('input[aria-label="Filter by name or repo"]').type('zzzz');
  cy.contains('button', 'Clear the filters').click();
  cy.contains('Sample Shop').should('be.visible');
});

it('search opens the project, even an older one and from the same page', () => {
  cy.visit('/projects');
  for (const [word, id] of [
    ['fair', 'sample-fair-2019'],
    ['planner', 'sample-planner'],
  ] as const) {
    clickWhenReady('Search');
    cy.get('input[aria-label="Search the docs"]').type(`${word}{enter}`);
    cy.get(`#${id} details`).should('have.attr', 'open');
    cy.get(`#${id} dl`).should('be.visible');
  }
});

it('members can’t edit', () => {
  cy.visit('/projects?project=sample-shop');
  cy.get('#sample-shop dl').should('be.visible');
  cy.contains('button', 'Edit').should('not.exist');
  cy.contains('button', 'Add project').should('not.exist');
});

it('heads add a project, then change its status and type', () => {
  const name = `Test ${Date.now()}`;
  signIn('head');
  cy.visit('/projects');
  clickWhenReady('Add project');
  cy.get('form[aria-label="Add a project"]').within(() => {
    cy.contains('label', 'Name').click();
    cy.focused().type('Sample Shop');
    cy.contains('label', 'What it is').click();
    cy.focused().type('Made by a test');
    cy.contains('button', 'Save').click();
    // The name is taken, and what was typed stays.
    cy.contains('already has that name').should('be.visible');
    cy.get('[name=name]').clear().type(name);
    cy.contains('button', 'Save').click();
  });
  cy.contains(`Saved. ${name} is listed under Ongoing.`).should('exist');
  cy.contains('li', name).should('contain', 'by Hana Sample').contains('button', 'Edit').click();
  cy.get('form select[name=status]').select('On hold');
  cy.get('form select[name=type]').select('Service');
  cy.get('form').contains('button', 'Save').click();
  cy.get('section[aria-label="On hold"]').contains('li', name).as('row');
  cy.get('@row').should('contain', 'Service').and('contain', 'Made by a test');
  cy.get('@row').find('dl').should('be.visible');
  cy.reload();
  cy.get('section[aria-label="On hold"]').should('contain', name);
});

it('a failed save keeps what was typed', () => {
  signIn('head');
  cy.visit('/projects?project=sample-shop');
  cy.intercept('PATCH', '/api/v1/projects/*', { statusCode: 500 });
  clickWhenReady('#sample-shop div > button[data-slot="button"]');
  cy.get('form [name=notes]').clear().type('Do not lose this');
  cy.get('form').contains('button', 'Save').click();
  cy.contains('We couldn’t save that.').should('be.visible');
  cy.get('form [name=notes]').should('have.value', 'Do not lose this');
});
