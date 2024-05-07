import { useUser } from "@clerk/nextjs";
import { Wiki } from "@prisma/client";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import PlusWikiBox from "~/components/plusWikiBox";
import TopBar from "~/components/topBar";
import WikiBox from "~/components/wikiBox";

import { api } from "~/utils/api";


export default function OrganizationWikiPage() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const [organizationName, setOrganizationName] = useState<string | null>(null);
    const router = useRouter();
    const { organizationId } = router.query as { organizationId: string };

    const { data, error, isLoading } = api.organization.getOrganizationName.useQuery({ organizationId: organizationId });

    const wikis = api.organization.getWikis.useQuery({ organizationId: organizationId });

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
                    <h1 className="text-3xl font-bold text-black ml-4 mt-10"><span className="text-3xl font-bold text-blue-500">{organizationName}</span></h1>
                    <div className="w-5/6 h-0.5 bg-gray-400 ml-4 my-4"></div>

                    <h1 className="text-xl font-bold text-black ml-4 mt-4">Wikis in organization <span className="text-xl font-bold text-blue-500">{organizationName}</span> </h1>
                    <div className="h-1/2 w-full">
                        <div className="container flex flex-row items-center justify-start gap-12 px-4 py-10 overflow-x-auto">
                            {wikis.data?.map((wiki: Wiki) => (
                                <WikiBox key={wiki.id} title={wiki.title} content={wiki.content} wikiId={wiki.id} />
                            ))}
                            <PlusWikiBox organizationId={organizationId} />
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}