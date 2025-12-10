import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getAllLeads, createLead, updateLead, deleteLead, getLeadById, getLeadsByDateRange } from "./db";
import { syncLeadsFromGoogleSheets } from "./services/googleSheetsService";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  leads: router({
    list: publicProcedure.query(async () => {
      return await getAllLeads();
    }),
    create: publicProcedure
      .input(
        z.object({
          nome: z.string(),
          segmento: z.string(),
          subsegmento: z.string().optional(),
          estado: z.string(),
          email: z.string().email(),
          telefone: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return await createLead(input);
      }),
    update: publicProcedure
      .input(
        z.object({
          id: z.number(),
          nome: z.string().optional(),
          segmento: z.string().optional(),
          subsegmento: z.string().optional(),
          estado: z.string().optional(),
          email: z.string().email().optional(),
          telefone: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await updateLead(id, data);
      }),
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await deleteLead(input.id);
      }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getLeadById(input.id);
      }),
    getByDateRange: publicProcedure
      .input(z.object({ startDate: z.date(), endDate: z.date() }))
      .query(async ({ input }) => {
        return await getLeadsByDateRange(input.startDate, input.endDate);
      }),
  }),

  googleSheets: router({
    sync: publicProcedure
      .input(z.object({ csvData: z.string() }))
      .mutation(async ({ input }) => {
        return await syncLeadsFromGoogleSheets(input.csvData);
      }),
  }),
});

export type AppRouter = typeof appRouter;
