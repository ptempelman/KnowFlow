import { useUser } from '@clerk/nextjs';
import { useState } from 'react';
import { api } from '~/utils/api';

export default function PlusWikiBox() {
    const { isLoaded: userLoaded, isSignedIn, user } = useUser();


    const [plusClicked, setPlusClicked] = useState(false);
    const [organizationName, setOrganizationName] = useState("");

    const { mutate: createOrganization } = api.organization.createOrganization.useMutation({
        onSuccess: async (data) => {
            console.log("Organization created!", data.id);
        }
    });

    const handleCreateClick = () => {
        // TODO: cater to wikis
        createOrganization({ name: organizationName, userId: user?.id });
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
                        placeholder="Organization name"
                        className="w-full p-4 text-white border-2 border-white rounded-md bg-transparent focus:outline-none focus:border-gray-400"
                        style={{ caretColor: "white" }}
                        onChange={(e) => setOrganizationName(e.target.value)}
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
                    className="h-64 w-64 bg-black hover:bg-gray-800 text-white flex justify-center items-center font-bold transition duration-150 ease-in-out"
                    onClick={handlePlusClick}
                >
                    <div className="text-4xl">+</div>
                </button>
            )}
        </div>
    );
};