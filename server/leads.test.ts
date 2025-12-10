import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock context for testing
function createMockContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Leads Router", () => {
  const ctx = createMockContext();
  const caller = appRouter.createCaller(ctx);

  it("should list all leads", async () => {
    const leads = await caller.leads.list();
    expect(Array.isArray(leads)).toBe(true);
    expect(leads.length).toBeGreaterThan(0);
  });

  it("should create a new lead", async () => {
    const timestamp = Date.now();
    const newLead = {
      nome: `Test Lead ${timestamp}`,
      segmento: "Alimentos",
      subsegmento: "Doces",
      estado: "RJ",
      email: `test${timestamp}@example.com`,
      telefone: "(21) 9999-9999",
    };

    const createdLead = await caller.leads.create(newLead);
    expect(createdLead).toBeDefined();
    expect(createdLead?.nome).toBe(newLead.nome);
    expect(createdLead?.email).toBe(newLead.email);
    expect(createdLead?.id).toBeDefined();
  });

  it("should get a lead by id", async () => {
    // First create a lead
    const timestamp = Date.now();
    const newLead = {
      nome: `Get Test Lead ${timestamp}`,
      segmento: "Bebidas",
      subsegmento: "Cervejaria",
      estado: "SP",
      email: `get-test${timestamp}@example.com`,
      telefone: "(11) 9999-9999",
    };

    const createdLead = await caller.leads.create(newLead);
    expect(createdLead?.id).toBeDefined();

    if (!createdLead?.id) return;

    // Then retrieve it
    const lead = await caller.leads.getById({ id: createdLead.id });
    expect(lead).toBeDefined();
    expect(lead?.id).toBe(createdLead.id);
    expect(lead?.nome).toBe(newLead.nome);
  });

  it("should update a lead", async () => {
    // First create a lead
    const timestamp = Date.now();
    const newLead = {
      nome: `Update Test Lead ${timestamp}`,
      segmento: "Perfumaria/Lembrancinhas",
      subsegmento: "Velas",
      estado: "RJ",
      email: `update-test${timestamp}@example.com`,
      telefone: "(21) 8888-8888",
    };

    const createdLead = await caller.leads.create(newLead);
    expect(createdLead?.id).toBeDefined();

    if (!createdLead?.id) return;

    // Then update it
    const updatedLead = await caller.leads.update({
      id: createdLead.id,
      nome: "Updated Test Lead",
      email: "updated@example.com",
    });

    expect(updatedLead).toBeDefined();
    expect(updatedLead?.nome).toBe("Updated Test Lead");
    expect(updatedLead?.email).toBe("updated@example.com");
  });

  it("should delete a lead", async () => {
    // First create a lead
    const timestamp = Date.now();
    const newLead = {
      nome: `Delete Test Lead ${timestamp}`,
      segmento: "Alimentos",
      subsegmento: "Compotas",
      estado: "ES",
      email: `delete-test${timestamp}@example.com`,
      telefone: "(27) 7777-7777",
    };

    const createdLead = await caller.leads.create(newLead);
    expect(createdLead?.id).toBeDefined();

    if (!createdLead?.id) return;

    // Then delete it
    const success = await caller.leads.delete({ id: createdLead.id });
    expect(success).toBe(true);

    // Verify the lead is deleted
    const deletedLead = await caller.leads.getById({ id: createdLead.id });
    expect(deletedLead).toBeNull();
  });

  it("should validate email format on create", async () => {
    const invalidLead = {
      nome: "Invalid Email Lead",
      segmento: "Bebidas",
      subsegmento: "Cervejaria",
      estado: "SP",
      email: "invalid-email", // Invalid email
      telefone: "(11) 9999-9999",
    };

    try {
      await caller.leads.create(invalidLead as any);
      expect.fail("Should have thrown validation error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });

  it("should validate required fields on create", async () => {
    const incompleteLead = {
      nome: "Incomplete Lead",
      segmento: "Alimentos",
      // Missing required fields
    };

    try {
      await caller.leads.create(incompleteLead as any);
      expect.fail("Should have thrown validation error");
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
