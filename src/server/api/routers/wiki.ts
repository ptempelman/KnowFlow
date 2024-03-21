import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";


export const wikiRouter = createTRPCRouter({

    createWiki: publicProcedure
        .input(z.object({ name: z.string().min(1), content: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const wiki = await ctx.db.wiki.create({
                data: {
                    title: input.name,
                    content: input.content
                }
            });
            return wiki;
        }),

    updateWiki: publicProcedure
        .input(z.object({ id: z.number(), name: z.string().min(1), content: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const wiki = await ctx.db.wiki.update({
                where: { id: input.id },
                data: {
                    title: input.name,
                    content: input.content
                }
            });
            return wiki;
        }),

});