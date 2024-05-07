import { useUser } from "@clerk/nextjs";
import { Organization } from "@prisma/client";
import Head from "next/head";
import { useEffect, useState } from "react";
import OrganizationBox from "~/components/organizationBox";
import PlusOrganizationBox from "~/components/plusOrganizationBox";
import TopBar from "~/components/topBar";

import { api } from "~/utils/api";

export default function Dash() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();


    const [userOrganizations, setUserOrganizations] = useState<Organization[]>([]);

    const { data, error, isLoading, refetch } = api.organization.getOrganizations.useQuery({ userId: user?.id });

    useEffect(() => {
        if (data) {
            setUserOrganizations(data);
        }
    }, [data]);


    if (!isSignedIn) {
        return (
            <div>Unauthenticated</div>
        )
    }

    return (
        <>
            <Head>
                <title>KnowFlow</title>
                <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
                <link rel="icon" href="/favicon.ico" />
            </Head >
            <TopBar />
            <main className="min-h-screen flex justify-center">
                <div className="w-5/6">
                    <h1 className="text-3xl font-bold text-black ml-4 mt-10"><span className="text-3xl font-bold text-blue-500">Your Organizations</span></h1>
                    <div className="w-5/6 h-0.5 bg-gray-400 ml-4 my-4"></div>
                    <h1 className="text-xl font-bold text-black ml-4 mt-4">Select or create your affiliated organization<span className="text-xl font-bold text-blue-500"></span> </h1>
                    <div className="h-1/2 w-full">
                        <div className="container flex flex-row items-center justify-start gap-12 px-4 py-16 overflow-x-auto">
                            {userOrganizations.map((organization) => (
                                <OrganizationBox key={organization.id} name={organization.name} organizationId={organization.id} />
                            ))}
                            <PlusOrganizationBox refetchOrganizations={refetch} />
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
