import axios from 'axios';
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

type DocText = {
    content: string;
};

type QueryOptions = {
    where?: Record<string, unknown>;
    orderBy?: Record<string, 'asc' | 'desc'>;
    skip?: number;
    take?: number;
};


type Context = {
    db: {
        docText: {
            findMany: (query: QueryOptions) => Promise<DocText[]>;
        };
    };
};

interface OpenAIResponse {
    choices: Array<{
        message: {
            content: string;
        };
    }>;
}

async function getDocTexts(ctx: Context, wikiId: number): Promise<string> {
    const docTexts = await ctx.db.docText.findMany({
        where: { wikiId }
    });

    const text = docTexts.map(docText => docText.content).join(' ');
    console.log("collected text?", text);
    console.log("wikiId searched for", wikiId);
    return text;
}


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
        .input(z.object({ wikiId: z.number(), text: z.string().min(1), title: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const docText = await ctx.db.docText.create({
                data: {
                    wikiId: input.wikiId,
                    content: input.text,
                    title: input.title
                }
            });
            return docText;
        }),

    getDocTextsFromWiki: publicProcedure
        .input(z.object({ wikiId: z.number() }))
        .query(async ({ ctx, input }) => {
            return await getDocTexts(ctx, input.wikiId);
        }),

    generateWiki: publicProcedure
        .input(z.object({ wikiId: z.number() }))
        .mutation(async ({ ctx, input }) => {
            const prompt = `Below, you will see the contents of many PDF documents. From those, extract all the factual information. Include information that could be useful for other employees to learn, keeping more information in is better. Structure and return information in a .json format, where you use only the following keys: "header", "content" (under header), "subheader", and "paragraph" (under subheader), so do NOT create any keys for documents, just group content from all documents in the way you think is best. The JSON structure should be an array of objects, each with its own header and content. For paragraphs, do NOT create lists, just a long string please.`;
            const allText = await getDocTexts(ctx, input.wikiId);
            console.log("here2", allText);

            const response = await axios.post<OpenAIResponse>(
                'https://api.openai.com/v1/chat/completions',
                {
                    model: 'gpt-4',
                    messages: [{ role: 'user', content: prompt + "\n \n" + allText }],
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                    },
                }
            );

            return response.data.choices[0].message.content;
        }),
});