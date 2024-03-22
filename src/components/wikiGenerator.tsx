import { useUser } from "@clerk/nextjs";
import { useCallback, useState } from "react";
import { api } from "~/utils/api";
import { parsePDF } from "../pages/api/parsePDF";
import WikiContainer from "./wikiContainer";


export default function TopBar() {
    const { isLoaded: userLoaded, isSignedIn, user } = useUser();

    const [filenames, setFilenames] = useState<string[]>([]);
    const [files, setFiles] = useState<File[]>([]);

    const [dropCount, setDropCount] = useState(0);
    const [wikiName, setWikiName] = useState('BestCompany');
    const [wikiId, setWikiId] = useState(0);
    const [dataStr, setDataStr] = useState('');

    const { mutate: createWiki } = api.wiki.createWiki.useMutation({
        onSuccess: async (data) => {
            setWikiId(data.id);

            for (const file of files) {
                const text = await parsePDF(file);
                createDocText({ wikiId: data.id, text: text, title: file.name });
            }
        }
    });


    const { mutate: createDocText } = api.wiki.createDocText.useMutation(
        {
            onSuccess: (data) => {
                console.log("doc text created!", data.content);
                console.log("with wiki id!", data.wikiId);
            }
        }
    );

    const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();
    }, []);

    const handleDrop = useCallback(async (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        event.stopPropagation();

        const droppedFiles = Array.from(event.dataTransfer.files);
        if (droppedFiles.length > 0) {
            setFiles(droppedFiles); // Update files state with the dropped files.
            setFilenames(droppedFiles.map((file) => file.name)); // Update filenames state with the dropped files' names.
            if (dropCount === 0) {
                createWiki({ name: wikiName + ' Wiki', content: '' });
            } else {
                for (const file of files) {
                    const text = await parsePDF(file);
                    createDocText({ wikiId, text: text, title: file.name });
                }
            }

            setDropCount(dropCount + 1); // Update drop count.
        }
    }, [createWiki, createDocText, dropCount, wikiName, wikiId, files]);

    const { mutate: updateWiki } = api.wiki.updateWiki.useMutation();

    const { mutate: generateWiki } = api.wiki.generateWiki.useMutation(
        {
            onSuccess: (data: string) => {
                updateWiki({ id: wikiId, name: wikiName, content: data });
                console.log("gpt response", data);
                setDataStr(data);
            }
        }
    );

    const handleGenerateWiki = useCallback(() => {
        generateWiki({ wikiId: wikiId });
    }, [wikiId]);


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

            <button onClick={handleGenerateWiki} className="mt-5 bg-green-600 rounded-lg text-white p-4 hover:bg-green-700 shadow-lg transition-colors duration-300">Generate</button>
            <WikiContainer dataStr={dataStr} />
        </>

    );
}