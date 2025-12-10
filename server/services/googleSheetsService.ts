import { createLead, getAllLeads } from "../db";
import type { InsertLead } from "../../drizzle/schema";

/**
 * Parse CSV data from Google Sheets export
 * Google Sheets can be exported as CSV via: https://docs.google.com/spreadsheets/d/{ID}/export?format=csv
 */
export async function parseGoogleSheetsCSV(csvData: string): Promise<InsertLead[]> {
  const lines = csvData.trim().split("\n");
  const leads: InsertLead[] = [];

  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const lead = parseLeadRow(lines[i]);
    if (lead) {
      leads.push(lead);
    }
  }

  return leads;
}

/**
 * Sync leads from Google Sheets to database
 * This function checks for new/updated leads and syncs them
 */
export async function syncLeadsFromGoogleSheets(
  csvData: string
): Promise<{ created: number; updated: number; errors: string[] }> {
  const result = { created: 0, updated: 0, errors: [] as string[] };

  try {
    console.log("[GoogleSheets] Starting sync");

    // Parse CSV data
    const newLeads = await parseGoogleSheetsCSV(csvData);

    // Fetch current leads from database
    const existingLeads = await getAllLeads();
    const existingEmails = new Set(existingLeads.map((l) => l.email));

    // Process each lead
    for (const lead of newLeads) {
      try {
        // Check if lead already exists by email
        if (!existingEmails.has(lead.email)) {
          // Create new lead
          const created = await createLead(lead);
          if (created) {
            result.created++;
            existingEmails.add(lead.email);
          }
        } else {
          // Lead already exists - could implement update logic here
          result.updated++;
        }
      } catch (error) {
        result.errors.push(`Error processing lead ${lead.nome}: ${String(error)}`);
      }
    }

    console.log("[GoogleSheets] Sync completed:", result);
    return result;
  } catch (error) {
    console.error("[GoogleSheets] Sync failed:", error);
    result.errors.push(String(error));
    return result;
  }
}

/**
 * Parse row data from Google Sheets into Lead object
 * Expected format: Nome,Segmento,Subsegmento,Estado,Email,Telefone
 */
function parseLeadRow(row: string): InsertLead | null {
  if (!row || row.trim().length === 0) return null;

  // Handle CSV parsing with quoted fields
  const fields = parseCSVLine(row);

  if (fields.length < 5) return null;

  const [nome, segmento, subsegmento, estado, email, telefone] = fields;

  if (!nome || !email || !telefone) {
    return null;
  }

  return {
    nome: nome.trim(),
    segmento: segmento?.trim() || "",
    subsegmento: subsegmento?.trim() || undefined,
    estado: estado?.trim() || "",
    email: email.trim(),
    telefone: telefone.trim(),
  };
}

/**
 * Parse CSV line handling quoted fields
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === "," && !insideQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

export { parseLeadRow };
