import { useUser } from '@clerk/nextjs';
import { Wiki } from '@prisma/client';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { api } from '~/utils/api';

export default function PlusWikiBox({ organizationId }: { organizationId: string }) {
    console.log("PlusWikiBox loaded with organization id: ", organizationId)

    const { isLoaded: userLoaded, isSignedIn, user } = useUser();
    const router = useRouter();

    const [plusClicked, setPlusClicked] = useState(false);
    const [wikiName, setWikiName] = useState("");

    const { mutate: createWiki } = api.wiki.createWiki.useMutation({
        onSuccess: async (data: Wiki) => {
            console.log("wiki created!", data.id);
            void router.push(`/wiki/${data.id}`);
        }
    });

    const handleCreateClick = () => {
        createWiki({ name: wikiName, content: "", organizationId: organizationId });
        setPlusClicked(false);
    }

    const handlePlusClick = () => {
        setPlusClicked(true);
    };

    if (!isSignedIn) {
        return (
            <div>Unauthenticated</div>
        )
    }

    return (
        <div>
            {plusClicked ? (
                <div className="h-64 w-64 bg-black p-4 flex flex-col justify-center items-center gap-4">
                    <input
                        type="text"
                        placeholder="Wiki name"
                        className="w-full p-4 text-white border-2 border-white rounded-md bg-transparent focus:outline-none focus:border-gray-400"
                        style={{ caretColor: "white" }}
                        onChange={(e) => setWikiName(e.target.value)}
                    />
                    <button
                        className="w-full p-4 text-white border-2 border-white rounded-md transition duration-150 ease-in-out hover:bg-gray-800"
                        onClick={() => handleCreateClick()}
                    >
                        Create
                    </button>
                </div>

            ) : (
                <button
                    className="h-64 w-64 bg-blue-500 border rounded-lg hover:bg-gray-800 text-white flex justify-center items-center font-bold transition duration-150 ease-in-out"
                    onClick={handlePlusClick}
                >   
                <div>
                    <div className="text-xl">Add new wiki</div>
                    <div className="text-4xl">+</div>
                </div>
                </button>
            )}
        </div>
    );
};