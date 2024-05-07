import { get } from "http";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";


export const moduleRouter = createTRPCRouter({

    editModule: publicProcedure
        .input(z.object({ id: z.string(), title: z.string().min(1), description: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const updatedModule = await ctx.db.module.update({
                where: { id: input.id },
                data: {
                    title: input.title,
                    description: input.description,
                },
            });

            return updatedModule;
        }),

    getTitleFromModuleId: publicProcedure  
        .input(z.object({ moduleId: z.string() }))
        .query(async ({ ctx, input }) => {
            const learningModule = await ctx.db.module.findUnique({
                where: { id: input.moduleId },
            });

            if (!learningModule) {
                throw new Error("Module not found");
            }

            return learningModule.title;
        }),

        getWikiFromModuleId: publicProcedure  
        .input(z.object({ moduleId: z.string() }))
        .query(async ({ ctx, input }) => {
            const learningModule = await ctx.db.module.findUnique({
                where: { id: input.moduleId },
            });

            if (!learningModule) {
                throw new Error("Module not found");
            }

            return learningModule.wikiId;
        }),

    getModules: publicProcedure
        .query(async ({ ctx }) => {
            const modules = await ctx.db.module.findMany();
            return modules;
        }),

    createQuestion: publicProcedure
        .input(z.object({
            question: z.string().min(1), answer: z.string().min(1), type: z.enum(["MCQ", "True_False", "Fill_in_the_blanks"]), explanation: z.string().min(1), originPath: z.string().min(1)
        }))
        .mutation(async ({ ctx, input }) => {
            const question = await ctx.db.question.create({
                data: {
                    question: input.question,
                    answer: input.answer,
                    type: input.type,
                    explanation: input.explanation,
                    originPath: input.originPath
                },
            });
            return question;
        }),

    getQuestionsFromModule: publicProcedure
        .input(z.object({ moduleId: z.string() }))
        .query(async ({ ctx, input }) => {

            const questions = await ctx.db.question.findMany({
                where: { modules: { some: { id: input.moduleId } } },
            });

            return questions;
        }),

    getAnswerFromQuestion: publicProcedure
        .input(z.object({ questionId: z.string() }))
        .query(async ({ ctx, input }) => {
            const question = await ctx.db.question.findUnique({
                where: { id: input.questionId },
            });

            if (!question) {
                throw new Error("Question not found");
            }

            return question.answer;
        }),

    createModule: publicProcedure
        .input(z.object({ title: z.string().min(1), wikiId: z.string().min(1), description: z.string().min(1)}))
        .mutation(async ({ ctx, input }) => {
            const newModule = await ctx.db.module.create({
                data: {
                    title: input.title,
                    wikiId: input.wikiId,
                    description: input.description
                },
            });

            return newModule;
        }),

});