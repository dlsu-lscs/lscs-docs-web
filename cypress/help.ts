export const signIn = (who: 'ana' | 'head') =>
  cy.task<string>('session', who).then((cookie) => {
    const [name = '', value = ''] = cookie.split('=', 2);
    cy.setCookie(name, value);
  });

/** A button does nothing until React has attached to it, so wait for that before clicking. */
export const clickWhenReady = (button: string) =>
  (button.includes('[') ? cy.get(button) : cy.contains('button', button))
    .should(($button) => {
      const keys = Object.keys($button[0] ?? {});
      expect(keys.some((key) => key.startsWith('__reactProps'))).to.equal(true);
    })
    .click();
