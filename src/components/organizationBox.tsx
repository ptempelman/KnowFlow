import Link from "next/link";

export default function OrganizationBox({ name, organizationId }: { name: string, organizationId: string }) {

    return (
        <div className="h-64 w-64">
            <Link href={`/organizations/${organizationId}`}>
                <div className="h-full w-full bg-black hover:bg-gray-800 text-white flex justify-center items-center font-bold transition duration-150 ease-in-out">
                    <div>{name}</div>
                </div>
            </Link>
        </div>


    );
}