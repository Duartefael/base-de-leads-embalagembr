import { describe, expect, it } from "vitest";
import { getLeadsByDateRange } from "./db";

describe("Date Range Filtering", () => {
  it("should filter leads by date range", async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const leads = await getLeadsByDateRange(today, tomorrow);

    // Should return leads created today
    expect(Array.isArray(leads)).toBe(true);
    leads.forEach((lead) => {
      const leadDate = new Date(lead.createdAt);
      expect(leadDate >= today && leadDate < tomorrow).toBe(true);
    });
  });

  it("should return empty array for future date range", async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 100);

    const futureDate2 = new Date(futureDate);
    futureDate2.setDate(futureDate2.getDate() + 1);

    const leads = await getLeadsByDateRange(futureDate, futureDate2);

    expect(leads).toEqual([]);
  });

  it("should filter leads from last 7 days", async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const leads = await getLeadsByDateRange(sevenDaysAgo, tomorrow);

    expect(Array.isArray(leads)).toBe(true);
    leads.forEach((lead) => {
      const leadDate = new Date(lead.createdAt);
      expect(leadDate >= sevenDaysAgo && leadDate <= tomorrow).toBe(true);
    });
  });

  it("should filter leads from this month", async () => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 1);

    const leads = await getLeadsByDateRange(firstDay, lastDay);

    expect(Array.isArray(leads)).toBe(true);
    leads.forEach((lead) => {
      const leadDate = new Date(lead.createdAt);
      expect(leadDate >= firstDay && leadDate < lastDay).toBe(true);
    });
  });

  it("should filter leads from last month", async () => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth(), 1);

    const leads = await getLeadsByDateRange(firstDay, lastDay);

    expect(Array.isArray(leads)).toBe(true);
    leads.forEach((lead) => {
      const leadDate = new Date(lead.createdAt);
      expect(leadDate >= firstDay && leadDate < lastDay).toBe(true);
    });
  });

  it("should filter leads from this quarter", async () => {
    const today = new Date();
    const quarter = Math.floor(today.getMonth() / 3);
    const firstDay = new Date(today.getFullYear(), quarter * 3, 1);
    const lastDay = new Date(today.getFullYear(), (quarter + 1) * 3, 1);

    const leads = await getLeadsByDateRange(firstDay, lastDay);

    expect(Array.isArray(leads)).toBe(true);
    leads.forEach((lead) => {
      const leadDate = new Date(lead.createdAt);
      expect(leadDate >= firstDay && leadDate < lastDay).toBe(true);
    });
  });
});
