import { Role, Wiki } from "@prisma/client";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";


export const organizationRouter = createTRPCRouter({

    getOrganizations: publicProcedure
        .input(z.object({ userId: z.string().nullish() }))
        .query(async ({ ctx, input }) => {
            if (!input.userId) {
                return [];
            }
            const organizations = await ctx.db.organizationUser.findMany({
                where: { userId: input.userId },
                include: { organization: true },
            });

            return organizations.map((ou) => ou.organization);
        }),

    createOrganization: publicProcedure
        .input(z.object({ name: z.string().min(1), userId: z.string().nullish() }))
        .mutation(async ({ ctx, input }) => {
            if (!input.userId) {
                throw new Error("User ID is required");
            }

            const organization = await ctx.db.organization.create({
                data: { name: input.name },
            });

            await ctx.db.organizationUser.create({
                data: {
                    organizationId: organization.id,
                    userId: input.userId,
                    role: Role.ADMIN,
                },
            });

            return organization;
        }),

    addUserToOrganization: publicProcedure
        .input(z.object({ organizationId: z.string(), userId: z.string(), role: z.nativeEnum(Role) }))
        .mutation(async ({ ctx, input }) => {
            const organizationUser = await ctx.db.organizationUser.create({
                data: {
                    organizationId: input.organizationId,
                    userId: input.userId,
                    role: input.role,
                },
            });

            return organizationUser;
        }),

    getOrganizationName: publicProcedure
        .input(z.object({ organizationId: z.string() }))
        .query(async ({ ctx, input }) => {
            const organization = await ctx.db.organization.findUnique({
                where: { id: input.organizationId },
            });

            return organization?.name;
        }),

    getOrganizationUsers: publicProcedure
        .input(z.object({ organizationId: z.string() }))
        .query(async ({ ctx, input }) => {
            const users = await ctx.db.organizationUser.findMany({
                where: { organizationId: input.organizationId },
                include: { user: true },
            });

            return users.map((u) => u.user);
        }),

    getOrganizationWikis: publicProcedure
        .input(z.object({ userId: z.string() }))
        .query(async ({ ctx, input }) => {
            const organizationUsers = await ctx.db.organizationUser.findMany({
                where: { userId: input.userId },
                include: { organization: { include: { wikis: true } } },
            });

            const initialWikis: Wiki[] = [];

            const wikis = organizationUsers.reduce((acc: Wiki[], organizationUser) => {
                const orgWikis: Wiki[] = organizationUser.organization.wikis;
                return [...acc, ...orgWikis];
            }, initialWikis);

            return wikis;
        }),

    getWikis: publicProcedure
        .input(z.object({ organizationId: z.string().nullish() }))
        .query(async ({ ctx, input }) => {
            if (!input.organizationId) {
                return [];
            }
            const wikis = await ctx.db.wiki.findMany({
                where: {
                    organizations: {
                        some: {
                            id: input.organizationId,
                        },
                    },
                },
            });
            return wikis;
        }),

});