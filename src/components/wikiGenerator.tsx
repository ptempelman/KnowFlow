import { useUser } from "@clerk/nextjs";
import { useCallback, useState } from "react";
import { api } from "~/utils/api";
import { parsePDF } from "../pages/api/parsePDF";


export default function TopBar() {
    const { isLoaded: userLoaded, isSignedIn, user } = useUser();

    const [filenames, setFilenames] = useState<string[]>([]);
    const [dropCount, setDropCount] = useState(0);
    const [wikiName, setWikiName] = useState('BestCompany');
    const [wikiId, setWikiId] = useState(0);

    const { mutate: createWiki } = api.wiki.createWiki.useMutation({
        onSuccess: (data) => {
            setWikiId(data.id);
        }

    });
    const { mutate: createDocText } = api.wiki.createDocText.useMutation();


    const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
    }, []);

    const handleDrop = useCallback(async (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();

        if (dropCount === 0) {
            createWiki({ name: wikiName + ' Wiki', content: '' });
        }

        setDropCount(dropCount + 1);

        const files = event.dataTransfer.files;
        if (files.length > 0) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file) { // Ensure file is not undefined before calling parsePdf
                    try {
                        setFilenames((prev) => [...prev, file.name]);
                        const text = await parsePDF(file);
                        createDocText({ wikiId: wikiId, text });

                    } catch (error) {
                        console.error('Error parsing PDF:', error);
                    }
                }
            }
        }
    }, []);

    return (
        <>
            <div className="h-48 w-80 bg-gray-400 rounded-lg shadow-xl hover:bg-blue-600 hover:cursor-pointer flex items-center justify-center transition-colors duration-300" onDrop={handleDrop} onDragOver={handleDragOver}>
                <div className="text-white font-semibold text-lg">Drop or click</div>
            </div>

            <div className="max-w-2/3 flex flex-wrap mt-5">
                {filenames.map((filename) => (
                    <div key={filename} className="bg-gray-400 text-white text-sm rounded-full px-4 py-2 m-1 truncate shadow max-w-40">
                        {filename}
                    </div>
                ))}
            </div>

            <button className="mt-5 bg-green-600 rounded-lg text-white p-4 hover:bg-green-700 shadow-lg transition-colors duration-300">Generate</button>
            <div>Wiki container</div>
        </>

    );
}