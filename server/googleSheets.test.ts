import { describe, expect, it } from "vitest";
import { parseGoogleSheetsCSV, syncLeadsFromGoogleSheets } from "./services/googleSheetsService";

describe("Google Sheets Integration", () => {
  describe("parseGoogleSheetsCSV", () => {
    it("should parse valid CSV data", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
Empresa A,Alimentos,Doces,RJ,empresa@a.com,(21) 9999-1111
Empresa B,Bebidas,Cervejaria,SP,empresa@b.com,(11) 9999-2222`;

      const leads = await parseGoogleSheetsCSV(csvData);

      expect(leads).toHaveLength(2);
      expect(leads[0].nome).toBe("Empresa A");
      expect(leads[0].segmento).toBe("Alimentos");
      expect(leads[0].email).toBe("empresa@a.com");
      expect(leads[1].nome).toBe("Empresa B");
    });

    it("should skip header row", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
Empresa A,Alimentos,Doces,RJ,empresa@a.com,(21) 9999-1111`;

      const leads = await parseGoogleSheetsCSV(csvData);

      expect(leads).toHaveLength(1);
      expect(leads[0].nome).toBe("Empresa A");
    });

    it("should handle empty subsegmento", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
Empresa A,Alimentos,,RJ,empresa@a.com,(21) 9999-1111`;

      const leads = await parseGoogleSheetsCSV(csvData);

      expect(leads).toHaveLength(1);
      expect(leads[0].subsegmento).toBeUndefined();
    });

    it("should skip incomplete rows", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
Empresa A,Alimentos,Doces,RJ,empresa@a.com,(21) 9999-1111
Incomplete Row,Alimentos`;

      const leads = await parseGoogleSheetsCSV(csvData);

      expect(leads).toHaveLength(1);
      expect(leads[0].nome).toBe("Empresa A");
    });

    it("should handle quoted fields with commas", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
"Empresa, Inc",Alimentos,Doces,RJ,empresa@a.com,(21) 9999-1111`;

      const leads = await parseGoogleSheetsCSV(csvData);

      expect(leads).toHaveLength(1);
      expect(leads[0].nome).toBe("Empresa, Inc");
    });

    it("should trim whitespace from fields", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
  Empresa A  ,  Alimentos  ,  Doces  ,  RJ  ,  empresa@a.com  ,  (21) 9999-1111  `;

      const leads = await parseGoogleSheetsCSV(csvData);

      expect(leads).toHaveLength(1);
      expect(leads[0].nome).toBe("Empresa A");
      expect(leads[0].segmento).toBe("Alimentos");
    });
  });

  describe("syncLeadsFromGoogleSheets", () => {
    it("should return sync result with created count", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
Empresa Sync Test,Alimentos,Doces,RJ,sync-test-${Date.now()}@test.com,(21) 9999-1111`;

      const result = await syncLeadsFromGoogleSheets(csvData);

      expect(result).toHaveProperty("created");
      expect(result).toHaveProperty("updated");
      expect(result).toHaveProperty("errors");
      expect(result.created).toBeGreaterThanOrEqual(0);
    });

    it("should handle empty CSV", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone`;

      const result = await syncLeadsFromGoogleSheets(csvData);

      expect(result.created).toBe(0);
      expect(result.updated).toBe(0);
    });

    it("should track errors for invalid rows", async () => {
      const csvData = `Nome,Segmento,Subsegmento,Estado,Email,Telefone
Invalid Row,Alimentos`;

      const result = await syncLeadsFromGoogleSheets(csvData);

      expect(Array.isArray(result.errors)).toBe(true);
    });
  });
});
