import { SignInButton, useUser } from "@clerk/nextjs";
import Head from "next/head";
import { useRouter } from "next/router";

import { api } from "~/utils/api";

export default function Home() {

  const { isLoaded: userLoaded, isSignedIn, user } = useUser();
  api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

  const router = useRouter();

  if (isSignedIn && user.primaryEmailAddress && ["tempelmanphilip@gmail.com", "amy.zhao@gmail.com", "da335@cornell.edu", "yc2723@cornell.edu"].includes(user.primaryEmailAddress.emailAddress)) {
    void router.push('/dash')
  }

  const handleSignInClick = () => {
    if (isSignedIn && user.primaryEmailAddress && ["tempelmanphilip@gmail.com", "amy.zhao@gmail.com", "da335@cornell.edu", "yc2723@cornell.edu"].includes(user.primaryEmailAddress.emailAddress)) {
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
      <div id="header" className="text-white py-4 px-10 bg-[#3477F6] flex justify-between items-center">
        <div className="text-3xl font-bold">KnowFlow</div>
        <div className="flex items-center">
          <button className="bg-[#3477F6] text-white border border-white text-xl font-bold rounded-full mr-10 px-4 py-2 hover:bg-white hover:text-blue-600 transition">Learn more</button>
          <SignInButton >
            <button onClick={() => handleSignInClick} className="bg-white text-blue-600 text-xl font-bold rounded-full px-4 py-2 hover:bg-black hover:text-white transition">Sign Up</button>
          </SignInButton>
        </div>
      </div>
      <main className="h-screen bg-[#3477F6] flex flex-col justify-center items-center">
        <div className="flex justify-center">
          <div className="w-6/6">
            <div className="mt-36 mb-16 text-center">
              <p className="text-white text-7xl font-bold mb-4">Smart learning.</p>
              <p className="text-white text-7xl font-bold">Smarter teams.</p>
            </div>
            <div className="w-4/6 mx-auto text-white text-2xl text-center leading-relaxed">
              Transforming <strong>organizational data</strong> into <strong>intelligent learning</strong>, allowing contributors to move quickly and <strong>meet the demands</strong> of future work.
            </div>
            <div className="flex justify-center mb-6">
              <SignInButton >
                <button onClick={() => handleSignInClick} className="bg-white text-blue-600 text-2xl font-bold rounded-full px-6 py-4 mt-8 hover:bg-black hover:text-white transition">Get Started</button>
              </SignInButton>
            </div>
            <div className="w-5/6 mx-auto py-16 flex items-center justify-center text-blue-600">
              <img src="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExY3podTFla3EzZGY2MHRtdmQyY2ZvNXJsMTA4OGJtdDdvdG9ud3QxOCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ujUczvvb25I2jRnrja/giphy.gif"
                className="w-full h-auto max-w-2xl max-h-2xl"
              />
            </div>
          </div>
        </div>
      </main>
      <div className="text-center py-10">
        
      </div>
      <div id="info-bubbles" className="text-[#3477F6] py-10 text-center text-7xl font-bold bg-white">
        {/* // bg-gradient-to-t from-white to-[#3477F6]"> */}
        <p className="mb-4">Meet KnowFlow -</p>
        <p> the microlearning maker for your enterprise</p>
      </div>
      <div className="py-4 text-center">
        <div className="w-4/6 mx-auto border border-white rounded-lg bg-gray-100 py-10 mb-2">
          <p className="text-[#3477F6] text-2xl font-bold">Step 1: Organize your organizations</p>
          <p className="text-lg">Link up with your teams, group people and knowledge in each of your organizations</p>
        </div>
        <div className="w-4/6 mx-auto border border-white rounded-lg bg-gray-100 py-10 mb-2">
          <p className="text-[#3477F6] text-2xl font-bold">Step 2: Knowledge management</p>
          <p className="text-lg">Ingest structured documents to create neat wiki pages of your organizational knowledge</p>
        </div>
        <div className="w-4/6 mx-auto border border-white rounded-lg bg-gray-100 py-10 mb-2">
          <p className="text-[#3477F6] text-2xl font-bold">Step 3: Customized learning</p>
          <p className="text-lg">Generate customized and curated learning modules, fully generated from your team wikis</p>
        </div>
        <div className="flex justify-center mb-6">
          <SignInButton >
            <button onClick={() => handleSignInClick} className="bg-[#3477F6] text-white text-xl font-bold rounded-full px-5 py-3 mt-8 hover:bg-black hover:text-white transition">Try for free</button>
          </SignInButton>
        </div>
      </div>
      <div className="text-white py-16 text-center bg-[#3477F6]">
        <p className="text-7xl font-bold">Specific to you, agnostic to industry</p>
        <div className="w-5/6 mx-auto flex flex-row mt-12 py-4 text-center">
          <div className="w-1/3 border border-white rounded-lg py-10 px-4 mr-2">
            <p className="text-white text-2xl font-bold">Continuous Learning</p>
            <p className="text-lg">Encourage your team members to proactively learn and stay on top of new knowledge in your organization</p>
          </div>
          <div className="w-1/3 border border-white rounded-lg py-10 px-4 mr-2">
            <p className="text-white text-2xl font-bold">Team Analytics</p>
            <p className="text-lg">View how well your team is performing on certain topic areas, and see customized action items to help your team perform at its best</p>
          </div>
          <div className="w-1/3 border border-white rounded-lg py-10 px-4 mr-2">
            <p className="text-white text-2xl font-bold">Risk Management</p>
            <p className="text-lg">Address high risk areas for knowledge gaps and concentrated subject matter knowledge using an all-encompassing dashboard</p>
          </div>
        </div>
        <div className="flex justify-center mb-6">
          <SignInButton >
            <button onClick={() => handleSignInClick} className="bg-[#3477F6] text-white border border-white text-xl font-bold rounded-full px-5 py-3 mt-8 hover:bg-black hover:text-white transition">Find out more</button>
          </SignInButton>
        </div>
      </div>
      <div className="text-white text-4xl font-bold py-72 text-center bg-cover bg-center relative" style={{ backgroundImage: 'url("https://images.adsttc.com/media/images/59b9/7c56/b22e/38f3/4700/0086/large_jpg/Cornell_Tech_Campus_5_CREDIT_IWAN_BAAN.jpg?1505328207")' }}>
        <div className="absolute inset-0 bg-gray-900 opacity-75"></div>
        <p className="relative z-10">About KnowFlow</p>
        <SignInButton >
          <button onClick={() => handleSignInClick} className="bg-black relative z-10 text-xl font-bold rounded-full px-5 py-3 mt-8 hover:bg-black hover:text-white transition">Meet the team</button>
        </SignInButton>
      </div>
    </>
  );
}
