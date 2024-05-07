import { useUser } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState, useEffect } from "react";
import { api } from "~/utils/api";
import { parsePDF } from "../pages/api/parsePDF";
import WikiContainer from "./wikiContainer";


const tempData = `[
            {
                "module1": {
                    "title": "Training Manual for EcoPower Solutions",
                    "content": {
                        "header1": {
                            "title": "Introduction",
                            "content": {
                                "subheader1": {
                                    "title": "Mission Statement",
                                    "content": [
                                        "The mission of EcoPower Solutions is to revolutionize the energy sector by delivering environmentally friendly solutions that reduce carbon footprints and promote a healthier planet.",
                                        "EcoPower Solutions is committed to developing technologies that harness renewable resources, streamline energy consumption, and empower individuals and businesses to make greener choices."
                                    ]
                                },
                                "subheader2": {
                                    "title": "Our Products and Services",
                                    "content": [
                                        "EcoPower Solutions offers a range of products and services including Solar Solutions such as Solar Panels and Solar Batteries, Wind Power solutions such as Wind Turbines and Wind Farms.",
                                        "The company offers Energy Efficiency Services with products like Energy Audits and Smart Home Solutions.",
                                        "These products are designed to cater to diverse energy needs, from residential to commercial scale."
                                    ]
                                }
                            }
                        },
                        "header2": {
                            "title": "Implementation and Support",
                            "content": {
                                "subheader1": {
                                    "title": "Project Planning",
                                    "content": [
                                        "EcoPower Solutions team of experts assists with planning and implementing renewable energy projects, ensuring a process tailored to meet each client's unique needs."
                                    ]
                                },
                                "subheader2": {
                                    "title": "Training and Education",
                                    "content": [
                                        "The company offers workshops and training programs to educate individuals and businesses on sustainable practices."
                                    ]
                                },
                                "subheader3": {
                                    "title": "Ongoing Support",
                                    "content": [
                                        "The support team provides assistance with any technical issues or questions, system upgrades, regular check-ins, and maintenance services to ensure the longevity and efficiency of their solutions."
                                    ]
                                }
                            }
                        },
                        "header3": {
                            "title": "Sustainability in Action",
                            "content": {
                                "subheader1": {
                                    "title": "Reducing Carbon Footprints",
                                    "content": [
                                        "EcoPower Solutions helps clients reduce their carbon footprints by transitioning to renewable energy sources and optimizing energy use."
                                    ]
                                },
                                "subheader2": {
                                    "title": "Corporate Social Responsibility",
                                    "content": [
                                        "EcoPower Solutions supports reforestation projects, collaborates with local communities, and advocates for policies that encourage the use of green energy."
                                    ]
                                },
                                "subheader3": {
                                    "title": "Future Innovations",
                                    "content": [
                                        "The company is continually researching and developing new technologies to enhance product offerings and reduce environmental impact."
                                    ]
                                }
                            }
                        },
                        "header4": {
                            "title": "Conclusion",
                            "content": {
                                "subheader1": {
                                    "title": "End Note",
                                    "content": [
                                        "EcoPower Solutions is dedicated to leading the way in sustainable energy.",
                                        "By using its products and services, individuals and businesses can contribute to a greener future, impacting both the environment and their energy costs positively."
                                    ]
                                }
                            }
                        }
                    }
                }
            }
        ]`;


export default function WikiGenerator({ wikiId }: { wikiId: string }) {
    console.log("Generator loaded with id: ", wikiId);
    const { isLoaded: userLoaded, isSignedIn, user } = useUser();

    const [filenames, setFilenames] = useState<string[]>([]);
    const [files, setFiles] = useState<File[]>([]);
    const [loading, setLoading] = useState(false);
    const [dots, setDots] = useState('');

    const { mutate: createDocText } = api.wiki.createDocText.useMutation(
        {
            onSuccess: (data) => {
                console.log("doc text created!", data.content);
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
            setFiles(droppedFiles);
            setFilenames(droppedFiles.map((file) => file.name));

            for (const file of droppedFiles) {
                const text = await parsePDF(file);
                console.log("Text found:", text);
                createDocText({ wikiId, text: text, title: file.name });
            }
        }
    }, [createDocText, wikiId]);

    const queryClient = useQueryClient();

    const { mutate: updateWiki } = api.wiki.updateWiki.useMutation({
        onSuccess: () => {
            void refetchWikiContent();
        }
    });
    const { mutate: generateWiki } = api.wiki.generateWiki.useMutation(
        {
            onSuccess: (data) => {
                console.log("updating wiki from generator with data", data);
                updateWiki({ id: wikiId, content: data });
                setLoading(false);  // Set loading to false when generation is complete
            }
        }
    );

    const handleGenerateWiki = useCallback(() => {
        setLoading(true);  // Set loading to true when generation starts
        generateWiki({ wikiId: wikiId });
    }, [wikiId]);

    useEffect(() => {
        const interval = setInterval(() => {
            setDots(dots => dots.length < 3 ? dots + '.' : '');
        }, 500); // Change dot every 500 ms

        return () => clearInterval(interval); // Clean up the interval on component unmount
    }, []);

    const { data: wikiData, refetch: refetchWikiContent } = api.wiki.getWikiContent.useQuery({ id: wikiId }) ?? {};
    const { title, content: wikiContent } = wikiData ?? {};

    return (
        <>
            {!wikiContent ? (
                <>
                    <div className="h-48 w-80 bg-gray-400 rounded-lg shadow-xl hover:bg-blue-600 hover:cursor-pointer flex items-center justify-center transition-colors duration-300"
                        onDrop={handleDrop} onDragOver={handleDragOver}>
                        <div className="text-white text-lg">Drop documents here</div>
                    </div>

                    <div className="max-w-2/3 flex flex-wrap mt-5">
                        {filenames.map(filename => (
                            <div key={filename} className="bg-gray-400 text-white text-sm rounded-full px-4 py-2 m-1 truncate shadow max-w-40">
                                {filename}
                            </div>
                        ))}
                    </div>

                    <button onClick={handleGenerateWiki} className="mt-2 bg-blue-500 rounded-lg text-white p-4 hover:bg-blue-700 shadow-lg transition-colors duration-300">
                        Generate Wiki
                    </button>
                    {loading && <div className="text-center mt-2 text-gray-500">Generating wiki & learning module{dots}</div>}
                </>
            ) : (
                <WikiContainer wikiContent={wikiContent} />
            )}
        </>
    );
}