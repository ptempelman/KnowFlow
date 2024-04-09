import { useUser } from "@clerk/nextjs";
import Head from "next/head";
import TopBar from "~/components/topBar";
import WikiGenerator from "~/components/wikiGenerator";

import { api } from "~/utils/api";

export default function Dash() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    // userWikis = api.wiki.getWikis.useQuery({ userId: user?.id });
    // get all wikis for the organization of which the user is a part of

    return (
        <>
            <Head>
                <title>KnowFlow</title>
                {/* <UserButton /> */}
                <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
                <link rel="icon" href="/favicon.ico" />
            </Head >
            <TopBar />
            <main className="flex min-h-screen flex-col items-center justify-center">
                <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">
                    <WikiGenerator></WikiGenerator>
                </div>
            </main>
        </>
    );
}
