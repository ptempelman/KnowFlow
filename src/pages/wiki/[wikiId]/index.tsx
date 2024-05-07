import { useUser } from "@clerk/nextjs";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect } from "react";
import TopBar from "~/components/topBar";
import WikiGenerator from "~/components/wikiGenerator";

import { api } from "~/utils/api";

export default function Dash() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const router = useRouter();
    const { wikiId } = router.query as { wikiId: string } ?? {};

    useEffect(() => {
        if (wikiId) {
            console.log("retrieved id from router", wikiId);
        }
    }, [wikiId]);

    return (
        <>
            <Head>
                <title>KnowFlow</title>
                {/* <UserButton /> */}
                <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
                <link rel="icon" href="/favicon.ico" />
            </Head >
            <TopBar />
            <div className="w-5/6 mx-16">
                <h1 className="text-3xl font-bold text-black ml-4 mt-10"><span className="text-3xl font-bold text-blue-500">Document Upload </span></h1>
                <div className="w-5/6 h-0.5 bg-gray-400 ml-4 my-4"></div>
                <h1 className="text-xl font-bold text-black ml-4 mt-4">Upload documents below to generate a<span className="text-xl font-bold text-blue-500"> Wiki</span> </h1>
            </div>
            <main className="flex min-h-screen flex-col items-center justify-start my-16">
                <div className="container flex flex-col items-center justify-start gap-4 px-4">
                    <WikiGenerator wikiId={wikiId}></WikiGenerator>
                </div>
            </main>
        </>
    );
}
