import { useUser } from "@clerk/nextjs";
import { Wiki } from "@prisma/client";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import PlusWikiBox from "~/components/plusWikiBox";
import TopBar from "~/components/topBar";
import WikiBox from "~/components/wikiBox";

import { api } from "~/utils/api";

interface OrganizationNameResponse {
    name: string;
}

interface ApiError {
    message: string;
}

export default function OrganizationWikiPage() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const [organizationName, setOrganizationName] = useState<string | null>(null);
    const router = useRouter();
    const { organizationId } = router.query;

    const normalizedOrganizationId = Array.isArray(organizationId) ? organizationId[0] : organizationId;

    const { data, error, isLoading } = api.organization.getOrganizationName.useQuery(
        //:27  Error: Use a ! assertion to more succinctly remove null and undefined from the type.  @typescript-eslint/non-nullable-type-assertion-style
        { organizationId: normalizedOrganizationId } as { organizationId: string },
        {
            enabled: !!normalizedOrganizationId,
        }
    );

    const wikis = api.organization.getWikis.useQuery({ organizationId: normalizedOrganizationId });

    useEffect(() => {
        if (data) {
            console.log('Organization Name:', data);
            setOrganizationName(data);
        }
        if (error) {
            console.error('Fetching error:', error);
        }
    }, [data, error]);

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
                    <h1 className="text-3xl font-bold text-black ml-4 mt-4">{organizationName} wikis</h1>
                    <div className="h-1/2 w-full">
                        <div className="container flex flex-row items-center justify-start gap-12 px-4 py-16 overflow-x-auto">
                            {wikis.data?.map((wiki: Wiki) => (
                                <WikiBox key={wiki.id} content={wiki.content} wikiId={wiki.id} />
                            ))}
                            <PlusWikiBox />
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}