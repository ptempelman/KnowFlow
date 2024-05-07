import Link from "next/link";

export default function WikiBox({ content, title, wikiId }: { content: string, title: string, wikiId: string }) {

    return (
        <div className="h-64 w-64">
            <Link href={`/wiki/${wikiId}`}>
                <div className="h-full w-full border-2 border-gray bg-white border-gray-300 rounded-lg hover:bg-gray-800 hover:text-white text-blue-500 flex flex-col justify-between items-start font-bold transition duration-150 ease-in-out">
                    <div className="mx-5 my-6 text-xl">{title}</div>
                    <div className="h-10 w-40 bg-blue-500 border border-blue-500 rounded-lg px-7 py-2 mx-12 flex items-end justify-center text-white mb-6">    
                        View
                    </div>
                </div>
            </Link>
        </div>
    );
}