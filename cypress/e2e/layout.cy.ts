// Works with any content, so it can also check the real pages.
import { signIn } from '../help';

const SIZES = { phone: 375, tablet: 768, desktop: 1280 };

for (const [name, width] of Object.entries(SIZES)) {
  it(`every page fits a ${name}, and every diagram is drawn`, () => {
    cy.viewport(width, 800);
    signIn('head');
    cy.request<{ href: string }[]>('/api/v1/pages').then(({ body: pages }) => {
      expect(pages).not.to.have.length(0);
      for (const href of ['/projects', ...pages.map((page) => page.href)]) {
        cy.visit(href);
        cy.get('h1').should('have.length', 1);
        // The first diagram also has to load Mermaid, which is slow on a busy computer.
        cy.get('.language-mermaid, pre:contains("flowchart")', { timeout: 15_000 }).should(
          'not.exist',
        );
        cy.document().then((doc) => {
          const { scrollWidth, clientWidth } = doc.documentElement;
          expect(scrollWidth, `${href} scrolls sideways`).to.be.at.most(clientWidth);
        });
      }
    });
  });
}
