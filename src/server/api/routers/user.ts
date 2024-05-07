import { Role } from "@prisma/client";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";


export const userRouter = createTRPCRouter({

    getRole: publicProcedure
        .input(z.object({ organizationId: z.string(), userId: z.string() }))
        .query(async ({ ctx, input }) => {
            const organizationUser = await ctx.db.organizationUser.findUnique({
                where: { organizationId_userId: { organizationId: input.organizationId, userId: input.userId } },
            });

            return organizationUser?.role;
        }),

    createUser: publicProcedure
        .input(z.object({ id: z.string().nullish(), email: z.string().nullish(), name: z.string().nullish() }))
        .query(async ({ ctx, input }) => {
            if (input.id && input.email) {
                const existingUser = await ctx.db.user.findUnique({
                    where: { id: input.id },
                });

                if (!existingUser) {
                    await ctx.db.user.create({
                        data: { id: input.id, email: input.email, name: input.name },
                    });
                }
            }
            return { message: 'Sign-in successful' };
        }),

    createRole: publicProcedure
        .input(
            z.object({
                organizationId: z.string(), userId: z.string(), role: z.nativeEnum(Role),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const organizationUser = await ctx.db.organizationUser.create({
                data: {
                    role: input.role,
                    organization: {
                        connect: {
                            id: input.organizationId,
                        },
                    },
                    user: {
                        connect: {
                            id: input.userId,
                        },
                    },
                },
            });

            return organizationUser;
        }),

    updateRole: publicProcedure
        .input(z.object({
            organizationId: z.string(), userId: z.string(), role: z.nativeEnum(Role)
        }))
        .mutation(async ({ ctx, input }) => {
            const organizationUser = await ctx.db.organizationUser.update({
                where: { organizationId_userId: { organizationId: input.organizationId, userId: input.userId } },
                data: {
                    role: input.role
                }
            });
            return organizationUser;
        }),


    createUserResponse: publicProcedure
        .input(z.object({ userId: z.string(), questionId: z.string(), givenAnswer: z.string() }))
        .mutation(async ({ ctx, input }) => {

            const question = await ctx.db.question.findUnique({
                where: { id: input.questionId },
            });

            const actualAnswer = question?.answer;

            const userResponse = await ctx.db.userResponse.create({
                data: {
                    user: {
                        connect: {
                            id: input.userId,
                        },
                    },
                    question: {
                        connect: {
                            id: input.questionId,
                        },
                    },
                    isCorrect: actualAnswer === input.givenAnswer,
                },
            });

            return userResponse;
        }),

        deleteUser: publicProcedure
        .input(z.object({ userId: z.string() }))
        .mutation(async ({ ctx, input }) => {{
                const deletedUser = await ctx.db.user.delete({
                    where: { id: input.userId },
                });
                return { message: "User deleted successfully", deletedUser };
            }
        }),


});