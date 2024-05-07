import { useUser } from "@clerk/nextjs";
import { Module } from "@prisma/client";
import Head from "next/head";
import { useEffect, useState } from 'react';
import ModuleCard from "~/components/moduleCard";
import TopBar from "~/components/topBar";
import { api } from "~/utils/api";

export default function QuizzesDashboard() {

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    api.user.createUser.useQuery({ id: user?.id, email: user?.primaryEmailAddress?.emailAddress ?? null, name: user?.fullName });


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
                    <h1 className="text-3xl font-bold text-black ml-4 mt-10"><span className="text-3xl font-bold text-blue-500">Learning Modules</span></h1>
                    {/* <h1 className="text-3xl font-bold text-black ml-4 mt-4">Recommended for You </h1> */}
                    <div className="w-5/6 h-0.5 bg-gray-400 ml-4 my-4"></div>
                    <h1 className="text-xl font-bold text-black ml-4 mt-4">Select a topic to start learning<span className="text-xl font-bold text-blue-500"></span> </h1>
                    <div className="h-1/2 w-full container flex flex-row">
                        <div className="container flex flex-wrap items-center justify-start gap-12 px-4">
                            {modules.map((learningModule) => (
                                <ModuleCard key={learningModule.id} learningModule={learningModule} handleEditModule={handleEditModule} />
                            ))}
                        </div>
                    </div>
                </div>


            </main>

        </>
    );
}