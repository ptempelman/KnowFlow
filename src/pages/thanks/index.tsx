import { useUser } from "@clerk/nextjs";
import Head from "next/head";
import { useRouter } from "next/router";

import { api } from "~/utils/api";

export default function Home() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const hello = api.post.hello.useQuery({ text: "from tRPC" });
    const router = useRouter();

    return (
        <>
            <Head>
                <title>KnowFlow</title>
                {/* <UserButton /> */}
                <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
                <link rel="icon" href="/favicon.ico" />
            </Head >
            <main className="h-screen bg-[#3477F6]">
                <div className="flex">
                    <div className="w-3/6 ml-20 mt-44">
                        <div className="mb-16">
                            <p className="text-white text-7xl font-bold">Thank you</p></div>
                        <div className="text-white text-3xl"> <strong>Thank you </strong> for signing up and working with us to <strong> revolutionize knowledge management </strong> and foster <strong> continuous learning </strong> within organizations. We&apos;re excited to have you on board and <strong> will inform you </strong>  the moment we  <strong>  go live. </strong>  </div >
                    </div >
                    <div className="w-1/6"></div>
                    <div className="w-2/6">
                        <img src="iphone_app.png" alt="Iphone Display" className="absolute bottom-0 right-16 z-0 w-4/12" />
                    </div>
                </div >
            </main >
        </>
    );
}
