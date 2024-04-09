import { useUser } from "@clerk/nextjs";
import Head from "next/head";
import OrganizationBox from "~/components/organizationBox";
import PlusOrganizationBox from "~/components/plusOrganizationBox";
import TopBar from "~/components/topBar";

import { api } from "~/utils/api";

export default function Dash() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const userOrganizations = api.organization.getOrganizations.useQuery({ userId: user?.id });

    if (!isSignedIn) {
        return (
            <div>Unauthenticated</div>
        )
    }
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
                    <h1 className="text-3xl font-bold text-black ml-4 mt-4">Your Organizations </h1>
                    <div className="h-1/2 w-full">
                        <div className="container flex flex-row items-center justify-start gap-12 px-4 py-16 overflow-x-auto">
                            {userOrganizations.data?.map((organization) => (
                                <OrganizationBox key={organization.id} name={organization.name} organizationId={organization.id} />
                            ))}
                            <PlusOrganizationBox />
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
