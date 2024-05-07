import Link from "next/link";

export default function OrganizationBox({ name, organizationId }: { name: string, organizationId: string }) {

    return (
        <div className="h-64 w-64">
            <Link href={`/organizations/${organizationId}`}>
            <div className="h-full w-full bg-white border-2 border-gray focus:border-gray-400 rounded-lg hover:bg-gray-800 hover:text-white text-blue-500 flex flex-col justify-center items-center font-bold transition duration-150 ease-in-out">
                    <div className="mx-5 my-6 text-xl">{name}</div>
                </div>
            </Link>
        </div>


    );
}