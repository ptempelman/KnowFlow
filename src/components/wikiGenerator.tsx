import { useUser } from "@clerk/nextjs";
import { useCallback, useState } from "react";
import { api } from "~/utils/api";
import { parsePDF } from "../pages/api/parsePDF";


export default function TopBar() {
    const { isLoaded: userLoaded, isSignedIn, user } = useUser();

    const [dropCount, setDropCount] = useState(0);
    const [wikiName, setWikiName] = useState('BestCompany');
    const [wikiId, setWikiId] = useState(0);

    const { mutate: createWiki } = api.wiki.createWiki.useMutation({
        onSuccess: (data) => {
            setWikiId(data.id);
        }

    });
    const { mutate: createDocText } = api.wiki.createDocText.useMutation();

    const handleDrop = useCallback(async (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();

        if (dropCount === 0) {
            createWiki({ name: wikiName + ' Wiki', content: '' });
        }

        setDropCount(dropCount + 1);

        const files = event.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (file) { // Ensure file is not undefined before calling parsePdf
                try {
                    const text = await parsePDF(file);
                    createDocText({ wikiId: dropCount, text });

                } catch (error) {
                    console.error('Error parsing PDF:', error);
                }
            }
        }
    }, []);

    return (
        <div className="h-80 w-80 bg-gray-400 rounded hover:bg-gray-600" onDrop={handleDrop}>
        </div>

    );
}