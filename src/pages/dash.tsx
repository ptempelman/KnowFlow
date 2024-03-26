import { useUser } from "@clerk/nextjs";
import Head from "next/head";
import TopBar from "~/components/topBar";
import WikiGenerator from "~/components/wikiGenerator";

import { api } from "~/utils/api";

export default function Dash() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const hello = api.post.hello.useQuery({ text: "from tRPC" });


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
                {/* <button className="h-12 w-32 bg-black" onClick={() => createWiki({ name: "Sample Wiki new one!", content: "Does this work? Yes!" })} > Click the button </button> */}
                <h1 className="text-3xl font-bold text-white">Welcome {user?.fullName}</h1>
                <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16 ">
                    <WikiGenerator></WikiGenerator>
                </div>
            </main>
        </>
    );
}
