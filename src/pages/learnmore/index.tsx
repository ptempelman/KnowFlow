import Head from "next/head";
import { useRouter } from "next/router";

import { api } from "~/utils/api";

export default function Home() {

    // const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    // api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const hello = api.post.hello.useQuery({ text: "from tRPC" });
    const router = useRouter();

    // if (isSignedIn) {
    //     void router.push('/dash')
    // };

    return (
        <>
            <Head>
                <title>KnowFlow</title>
                {/* <UserButton /> */}
                <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
                <link rel="icon" href="/favicon.ico" />
            </Head >
            <main className="h-screen bg-[#3477F6]">
                <div className="flex h-full">
                    <div className="w-2/6 ml-20 mt-44">
                        <div className="mb-16">
                            <p className="text-white text-5xl font-bold">Smart learning.</p> <p className="text-white text-5xl font-bold">Smarter teams.</p> </div>
                        <div className="text-white text-2xl"> Transforming <strong>organizational data</strong> into <strong>intelligent learning</strong>, allowing contributors to move quickly and <strong>meet the demands</strong> of future work. </div>
                        <button onClick={() => window.location.href = 'https://forms.gle/k3yccmRUkTeskxUr8'}
                            className="bg-white text-blue-600 text-2xl font-bold rounded-lg px-4 py-2 mt-8 hover:bg-black hover:text-white transition">Get Started</button>
                    </div>
                    <div className="w-4/6 flex items-center justify-center h-full">
                        <div className="w-full h-2/3 m-20">
                            <iframe
                                width="100%"
                                height="100%"
                                src="https://www.youtube.com/embed/vURLLsFPIds"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen>
                            </iframe>
                        </div>
                    </div>
                </div>
            </main >
        </>
    );
}
