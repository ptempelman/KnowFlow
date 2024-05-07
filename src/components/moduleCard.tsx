import { Module } from '@prisma/client';
import Link from 'next/link';
import { useState } from 'react';


export default function ModuleCard({ learningModule, handleEditModule }: { learningModule: Module, handleEditModule: (id: string, title: string, description: string) => void }) {
    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState(learningModule.title);
    const [editedDescription, setEditedDescription] = useState(learningModule.description);

    const handleSave = () => {
        handleEditModule(learningModule.id, editedTitle, editedDescription);
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <div className="h-80 w-80 flex flex-col justify-between bg-white p-4 shadow rounded-lg border-black-500 border-2 relative">
                <input className="w-full h-full p-4 border-2 border-gray rounded-md bg-transparent focus:outline-none focus:border-gray-400" value={editedTitle} onChange={(e) => setEditedTitle(e.target.value)} />
                <textarea className="w-full full p-4 border-2 border-gray rounded-md bg-transparent focus:outline-none focus:border-gray-400" value={editedDescription} onChange={(e) => setEditedDescription(e.target.value)} />
                <button className="inline-block bg-green-500 text-white p-2 rounded hover:bg-green-600" onClick={handleSave}>Save</button>
            </div>
        );
    }

    return (
        <div key={learningModule.id} className="h-80 w-80 flex flex-col justify-between bg-white p-4 shadow rounded-lg border-black-500 border-2 relative">
            <div className=" top-0 right-0 p-2 flex items-start">
                <h2 className="text-xl font-bold">{learningModule.title}</h2>
                <button onClick={() => setIsEditing(true)} className="inline-block bg-white text-gray-400 p-2 rounded-lg hover:bg-gray-200">edit</button>
            </div>

            <div className=''>{learningModule.description}</div>
            <div className="mt-4 space-x-20">
                <Link href={`/learn/${learningModule.id}`}>
                    <button className="inline-block h-10 w-32 bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600">Start</button>
                </Link>

            </div>
        </div>
    );
}