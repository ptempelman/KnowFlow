import { Role } from "@prisma/client";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";


export const organizationRouter = createTRPCRouter({

    createOrganization: publicProcedure
        .input(z.object({ name: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const organization = await ctx.db.organization.create({
                data: { name: input.name },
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

});