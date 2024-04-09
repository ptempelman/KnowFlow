import Head from "next/head";
import TopBar from "~/components/topBar";

export default function WikiPage() {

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
                    <h1 className="text-3xl font-bold text-black ml-4 mt-4">Wiki</h1>
                    <div className="w-full">
                    </div>
                </div>
            </main>
        </>
    );
}