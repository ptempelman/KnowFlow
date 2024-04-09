import { SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { useRouter } from 'next/router';

export default function TopBar() {
    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    const router = useRouter();

    return (
        <div className="flex items-center justify-between w-full px-4 py-2 bg-white/10 border-b border-black">
            {/* Grouped KnowFlow text and options */}
            <div className="flex items-center gap-4">
                {/* Left-aligned KnowFlow text with routing to /dash */}
                <img src="/knowflow_logo.svg" alt="Example" className="w-6 h-6" />
                <h1 onClick={() => router.push('/dash')} className="text-xl font-bold text-blue-600 cursor-pointer">KnowFlow</h1>

                {/* Options directly next to the KnowFlow text with routing */}
                <div className="flex gap-8 mt-1 ml-8">
                    <h1 onClick={() => router.push('/wiki')} className="text-md font-semibold cursor-pointer hover:text-blue-500">Wiki</h1>
                    <h1 onClick={() => router.push('/learn')} className="text-md font-semibold cursor-pointer hover:text-blue-500">Learn</h1>
                    <h1 onClick={() => router.push('/organizations')} className="text-md font-semibold cursor-pointer hover:text-blue-500">Organizations</h1>

                </div>
            </div>

            {/* Right-aligned sign-in options */}
            <div>
                {!isSignedIn ? (
                    <SignInButton />
                ) : (
                    <UserButton appearance={{
                        elements: {
                            userButtonAvatarBox: {
                                width: 42,
                                height: 42,
                            },
                        },
                    }} />
                )}
            </div>
        </div>


    );
}