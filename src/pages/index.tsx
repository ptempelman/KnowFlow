import { SignInButton, useUser } from "@clerk/nextjs";
import Head from "next/head";
import { useRouter } from "next/router";

import { api } from "~/utils/api";

export default function Home() {

  const { isLoaded: userLoaded, isSignedIn, user } = useUser();
  api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

  const router = useRouter();

  if (isSignedIn && user.primaryEmailAddress && ["tempelmanphilip@gmail.com"].includes(user.primaryEmailAddress.emailAddress)) {
    void router.push('/dash')
  }

  const handleSignInClick = () => {
    if (isSignedIn && user.primaryEmailAddress && ["tempelmanphilip@gmail.com"].includes(user.primaryEmailAddress.emailAddress)) {
      void router.push('/dash')
    }
    if (isSignedIn) {
      void router.push('/thanks')
    };
  }

  if (isSignedIn) {
    void router.push('/thanks')
  };

  return (
    <>
      <Head>
        <title>KnowFlow</title>
        <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
        <link rel="icon" href="/favicon.ico" />
      </Head >
      <main className="h-screen bg-[#3477F6]">
        <div className="flex">
          <div className="w-3/6 ml-20 mt-44">
            <div className="mb-16">
              <p className="text-white text-7xl font-bold">Smart learning.</p> <p className="text-white text-7xl font-bold">Smarter teams.</p> </div>
            <div className="text-white text-3xl"> Transforming <strong>organizational data</strong> into <strong>intelligent learning</strong>, allowing contributors to move quickly and <strong>meet the demands</strong> of future work. </div>
            <SignInButton>
              <button onClick={() => handleSignInClick} className="bg-white text-blue-600 text-2xl font-bold rounded-lg px-4 py-2 mt-8 hover:bg-black hover:text-white transition">Get Started</button>
            </SignInButton>
          </div>
          <div className="w-1/6"></div>
          <div className="w-2/6">
            <img src="iphone_app.png" alt="Iphone Display" className="absolute bottom-0 right-16 z-0 w-4/12" />
          </div>
        </div>
      </main>
    </>
  );
}
