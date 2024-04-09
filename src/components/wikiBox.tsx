import Link from "next/link";

export default function WikiBox({ content, wikiId }: { content: string, wikiId: string }) {

    return (
        <div className="h-64 w-64">
            <Link href={`/wiki/${wikiId}`}>
                <div className="h-full w-full bg-black hover:bg-gray-800 text-white flex justify-center items-center font-bold transition duration-150 ease-in-out">
                    <div>{content}</div>
                </div>
            </Link>
        </div>
    );
}