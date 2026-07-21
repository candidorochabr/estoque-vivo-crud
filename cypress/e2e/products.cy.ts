describe("CRUD de produtos", () => {
  beforeEach(() => {
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.clear();
      },
    });
  });

  it("cadastra, busca, edita e exclui um produto", () => {
    cy.get("[data-cy=name]").type("Granola artesanal");
    cy.get("[data-cy=category]").type("Mercearia");
    cy.get("[data-cy=price]").type("24.90");
    cy.get("[data-cy=stock]").type("12");
    cy.get("[data-cy=save]").click();

    cy.contains("Granola artesanal").should("be.visible");
    cy.get("[data-cy=search]").type("Granola");
    cy.get("[data-cy=product-row]").should("have.length", 1).within(() => cy.get("[data-cy=edit]").click());

    cy.get("[data-cy=name]").clear().type("Granola premium");
    cy.get("[data-cy=save]").click();
    cy.contains("Granola premium").should("be.visible");

    cy.get("[data-cy=product-row]").within(() => cy.get("[data-cy=delete]").click());
    cy.get("[data-cy=confirm-delete]").click();
    cy.contains("Nenhum produto encontrado.").should("be.visible");
  });

  it("manté os dados após recarregar a página", () => {
    cy.get("[data-cy=name]").type("Produto persistente");
    cy.get("[data-cy=category]").type("Teste");
    cy.get("[data-cy=price]").type("10");
    cy.get("[data-cy=stock]").type("2");
    cy.get("[data-cy=save]").click();
    cy.reload();
    cy.contains("Produto persistente").should("be.visible");
  });
});
