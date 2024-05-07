import { useUser } from "@clerk/nextjs";
import { Module, Organization } from "@prisma/client";
import Head from "next/head";
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ModuleCard from "~/components/moduleCard";
import OrganizationBox from "~/components/organizationBox";
import TopBar from "~/components/topBar";
import { api } from "~/utils/api";



export default function Dash() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    const router = useRouter();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });

    const { wikiId } = router.query as { wikiId: string } ?? {};

    useEffect(() => {
        if (wikiId) {
            console.log("retrieved id from router", wikiId);
        }
    }, [wikiId]);

    const [userOrganizations, setUserOrganizations] = useState<Organization[]>([]);

    const { data, error, isLoading, refetch } = api.organization.getOrganizations.useQuery({ userId: user?.id });

    useEffect(() => {
        if (data) {
            setUserOrganizations(data);
        }
    }, [data]);

    const [modules, setModules] = useState<Module[]>([]);

    const moduleData = api.module.getModules.useQuery();

    useEffect(() => {
        setModules(moduleData.data ?? []);
    }, [moduleData.data]);


    const { mutate: editModule } = api.module.editModule.useMutation(
        {
            onSuccess: () => {
                moduleData.refetch();
            },
        }
    );

    const handleEditModule = async (id: string, title: string, description: string) => {
        void editModule({ id, title, description });
    }


    return (
        <>
            <Head>
                <title>KnowFlow</title>
                {/* <UserButton /> */}
                <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
                <link rel="icon" href="/favicon.ico" />
            </Head >
            <TopBar />
            <main className="flex min-h-screen flex-col items-start justify-start px-20 py-10">
                {/* <button className="h-12 w-32 bg-black" onClick={() => createWiki({ name: "Sample Wiki new one!", content: "Does this work? Yes!" })} > Click the button </button> */}
                <h1 className="text-3xl font-bold text-black mx-4">Welcome, <span className="text-3xl font-bold text-blue-500">{user?.fullName}</span></h1>

                <div className="w-5/6 h-0.5 bg-gray-400 ml-4 my-8"></div>

                <h1 className="text-2xl font-bold text-black mt-4 mx-4">Learning modules recommended for you</h1>
                <div className="h-1/2 w-full container flex flex-row">
                        <div className="container flex flex-wrap items-center justify-start gap-12 px-4">
                        {modules.map((learningModule) => (
                            <ModuleCard key={learningModule.id} learningModule={learningModule} handleEditModule={handleEditModule} />
                        ))}
                    </div>
                </div>


                <div className="w-full mx-auto flex flex-row mt-5 py-4 text-start justify-between">
                    <div className="border-2 border-blue-300 rounded-lg shadow-md py-10 px-4 flex-grow mr-5">
                        <h1 className="text-2xl font-bold text-black mb-4 mx-4">Your Organizations & Wikis</h1>
                        <div className="container flex flex-row items-center justify-start gap-12 px-4 py-2 overflow-x-auto">
                            {userOrganizations.map((organization) => (
                                <OrganizationBox key={organization.id} name={organization.name} organizationId={organization.id} />
                            ))}
                        </div>
                        <h1 onClick={() => router.push('/organizations')} className="text-md text-blue-500 px-10 flex justify-end font-semibold cursor-pointer hover:text-blue-700">Go to Organizations</h1>
                    </div>
                </div>


            </main>


        </>
    );
}
