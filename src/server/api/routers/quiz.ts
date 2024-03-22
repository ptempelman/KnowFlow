import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";


export const quizRouter = createTRPCRouter({

    createQuestion: publicProcedure
        .input(z.object({ question: z.string().min(1), answer: z.string().min(1), type: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const question = await ctx.db.question.create({
                data: {
                    question: input.question,
                    answer: input.answer,
                    type: input.type,
                },
            });

            return question;
        }),

    getQuestionsFromQuiz: publicProcedure
        .input(z.object({ quizId: z.number() }))
        .query(async ({ ctx, input }) => {
            const questions = await ctx.db.question.findMany({
                where: { quizzes: { some: { id: input.quizId } } },
            });

            return questions;
        }),

    getAnswerFromQuestion: publicProcedure
        .input(z.object({ questionId: z.number() }))
        .query(async ({ ctx, input }) => {
            const question = await ctx.db.question.findUnique({
                where: { id: input.questionId },
            });

            return question?.answer;
        }),

});