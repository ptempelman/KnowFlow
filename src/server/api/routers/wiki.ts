import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";


export const wikiRouter = createTRPCRouter({

    createWiki: publicProcedure
        .input(z.object({ name: z.string().min(1), content: z.string() }))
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

    getWikiContent: publicProcedure
        .input(z.object({ id: z.number() }))
        .query(async ({ ctx, input }) => {
            const wiki = await ctx.db.wiki.findUnique({
                where: { id: input.id }
            });
            return { title: wiki?.title, content: wiki?.content };
        }),

    createDocText: publicProcedure
        .input(z.object({ wikiId: z.number(), text: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const docText = await ctx.db.docText.create({
                data: {
                    wikiId: input.wikiId,
                    content: input.text
                }
            });
            return docText;
        }),


});