import { Question, QuestionType } from "@prisma/client";
// import axios from "axios";
import axios from "axios";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

const questionExampleOutput = `
[
    {
        "question": {
            "question": "Which of the following is NOT a product or service offered by EcoPower Solutions?",
            "options": [
                "Solar Panels",
                "Wind Turbines",
                "Energy Audits",
                "Nuclear Reactors"
            ]
        },
        "questiontype": "MCQ",
        "answer": "Nuclear Reactors",
        "originPath": "module1.header1.subheader2.paragraph1"
    },
    {
        "question": {
            "question": "True or False: EcoPower Solutions provides support for planning and implementing renewable energy projects.",
            "options": [
                "True",
                "False"
            ]
        },
        "questiontype": "True_False",
        "answer": "True",
        "originPath": "module1.header2.subheader1.paragraph2"
    },
    {
        "question": {
            "question": "EcoPower Solutions supports [blank] projects to collaborate with local communities.",
            "options": []
        },
        "questiontype": "Fill_in_the_blanks",
        "answer": "reforestation",
        "originPath": "module1.header3.subheader2.paragraph3"
    }
]`;

const questionsGPTResponse = `
[
    {
        "question": {
            "question": "What is the mission of EcoPower Solutions?",
            "options": [
                "To advocate for conventional energy methods",
                "To revolutionize the energy sector by delivering environmentally friendly solutions",
                "To reduce global population",
                "To increase carbon footprints"
            ]
        },
        "questiontype": "MCQ",
        "answer": "To revolutionize the energy sector by delivering environmentally friendly solutions",
        "originPath": "module1.header1.subheader1.paragraph1"
    },
    {
        "question": {
            "question": "True or False: EcoPower Solutions offers Coal Energy solutions.",
            "options": [
                "True",
                "False"
            ]
        },
        "questiontype": "True_False",
        "answer": "False",
        "originPath": "module1.header1.subheader2.paragraph1"
    },
    {
        "question": {
            "question": "The company offers [blank] to educate individuals and businesses on sustainable practices.",
            "options": []  
        },
        "questiontype": "Fill_in_the_blanks",
        "answer": "workshops and training programs",
        "originPath": "module1.header2.subheader2.paragraph1"
    },
    {
        "question": {
            "question": "What kind of projects does EcoPower Solutions support in relation to their Corporate Social Responsibility?",
            "options": [
                "Deforestation projects",
                "Oil drilling",
                "Reforestation projects",
                "None of the above"
            ]
        },
        "questiontype": "MCQ",
        "answer": "Reforestation projects",
        "originPath": "module1.header3.subheader2.paragraph1"
    }
]`;

function extractJsonString(inputString: string): string {
    let startIndex = -1;
    let endIndex = -1;
    const bracketStack: string[] = [];

    // Scan the string to find the outermost JSON structure
    for (let i = 0; i < inputString.length; i++) {
        const char = inputString[i];

        if (char === '{' || char === '[') {
            bracketStack.push(char);
            if (startIndex === -1) {
                startIndex = i; // Mark the start of the potential JSON structure
            }
        } else if ((char === '}' && bracketStack[bracketStack.length - 1] === '{') ||
            (char === ']' && bracketStack[bracketStack.length - 1] === '[')) {
            bracketStack.pop();
            if (bracketStack.length === 0) {
                endIndex = i; // Mark the end of the JSON structure
                break; // Stop, as we've found the outermost JSON
            }
        }
    }

    // If we've found what appears to be a JSON structure, return it as a string
    if (startIndex !== -1 && endIndex !== -1) {
        let jsonResult = inputString.substring(startIndex, endIndex + 1);

        // Check if the extracted JSON is an object not wrapped in an array
        if (jsonResult.startsWith('{') && jsonResult.endsWith('}')) {
            jsonResult = '[' + jsonResult + ']'; // Wrap the object in an array
            console.log("added brackets to JSON string")
        }

        return jsonResult;
    }

    return "";
}

interface QuestionEntry {
    question: string;
    questiontype: string;
    answer: string;
    originPath: string;
}


async function processQuestionResponse(ctx: DatabaseContext, jsonString: string, wikiId: string, moduleId: string) {

    let questions: QuestionEntry[];

    try {
        questions = JSON.parse(jsonString) as QuestionEntry[];
    } catch (error) {
        console.error("Error parsing JSON string xxx:", error);
        return;
    }

    for (const entry of questions) {
        console.log("Creating question", entry.question);

        // should connect question to module id
        await ctx.db.question.create({

            data: {
                question: JSON.stringify(entry.question),
                answer: entry.answer,
                type: entry.questiontype as QuestionType,
                explanation: "no explanation yet",
                originPath: entry.originPath,
                modules: {
                    connect: {
                        id: moduleId
                    }
                }
            },
        });
    };
}

interface QuestionInput {
    data: {
        question: string;
        answer: string;
        type: QuestionType;
        explanation: string;
        originPath: string;
        modules: {
            connect: {
                id: string;
            };
        };
    }
}

interface DatabaseContext {
    db: {
        question: {
            create(data: QuestionInput): Promise<Question>;
        };
        docText: {
            findMany(args: { where: { wikiId: string } }): Promise<DocText[]>;
        };
    };
}


type DocText = {
    content: string;
};

type QueryOptions = {
    where?: Record<string, unknown>;
    orderBy?: Record<string, 'asc' | 'desc'>;
    skip?: number;
    take?: number;
};


interface ContentItem {
    header?: string;
    content?: ContentItem[];
    subheader?: string;
    paragraph?: string;
}

interface OpenAIResponse {
    choices: Array<{
        message: {
            content: string;
        };
    }>;
}

async function getDocTexts(ctx: DatabaseContext, wikiId: string): Promise<string> {
    const docTexts = await ctx.db.docText.findMany({
        where: { wikiId }
    });

    const text = docTexts.map(docText => docText.content).join(' ');
    console.log("Get Doc Texts return", text);
    return text;
}


export const wikiRouter = createTRPCRouter({

    createWiki: publicProcedure
        .input(z.object({ name: z.string().min(1), content: z.string(), organizationId: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const wiki = await ctx.db.wiki.create({
                data: {
                    title: input.name,
                    content: input.content,
                    organizations: {
                        connect: { id: input.organizationId }
                    }
                }
            });
            console.log("created wiki", wiki.id);
            return wiki;
        }),

    updateWiki: publicProcedure
        .input(z.object({ id: z.string(), content: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const wiki = await ctx.db.wiki.update({
                where: { id: input.id },
                data: {
                    content: input.content
                }
            });
            return wiki;
        }),

    getWikiContent: publicProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ ctx, input }) => {
            const wiki = await ctx.db.wiki.findUnique({
                where: { id: input.id }
            });
            return { title: wiki?.title, content: wiki?.content };
        }),

    createDocText: publicProcedure
        .input(z.object({ wikiId: z.string(), text: z.string().min(1), title: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
            const docText = await ctx.db.docText.create({
                data: {
                    wikiId: input.wikiId,
                    content: input.text,
                    title: input.title
                }
            });
            return docText;
        }),

    getDocTextsFromWiki: publicProcedure
        .input(z.object({ wikiId: z.string() }))
        .query(async ({ ctx, input }) => {
            return await getDocTexts(ctx, input.wikiId);
        }),

    // getQuestions: publicProcedure
    //     .query(async ({ ctx }) => {
    //         const result = await ctx.db.question.findMany();
    //         return result;
    //     }),

    getQuestions: publicProcedure
    .input(z.object({
        wikiId: z.string(),  // Validate the input using zod or any other validation library.
    }))
    .query(async ({ input, ctx }) => {
        const { wikiId } = input;
        // Fetch modules with the provided wikiId
        const modules = await ctx.db.module.findMany({
            where: {
                wikiId: wikiId,
            },
            include: {
                questions: true, // Include the questions associated with the modules
            },
        });

        // Extract questions from the modules
        const questions = modules.flatMap(module => module.questions);
        return questions;
    }),

    generateWiki: publicProcedure
        .input(z.object({ wikiId: z.string() }))
        .mutation(async ({ ctx, input }) => {

            const exampleOutput = `
                {
                    "module1": {
                        "title": "Training Manual for TechnoSolutions Inc.",
                        "content": {
                            "header1": {
                                "title": "Introduction",
                                "content": {
                                    "subheader1": {
                                        "title": "Overview of TechnoSolutions Inc.",
                                        "content": [
                                            "Welcome to the training manual for our company, TechnoSolutions Inc., where we empower clients with innovative digital tools.",
                                            "In this section, you will learn about the basic principles of our product line, focusing on customization options and support services."
                                        ]
                                    },
                                    "subheader2": {
                                        "title": "Development Strategy",
                                        "content": [
                                            "Understanding user needs is at the core of our development strategy, ensuring our software addresses real-world challenges.",
                                            "Our training modules aim to bridge the gap between technology and business, offering practical guidance for effective implementation."
                                        ]
                                    }
                                }
                            }
                        }
                    }
                }
            `

            const prompt = `Below, you will see the contents of many PDF documents. From those, extract all the factual information. Include information that could be useful for other employees to learn, keeping more information in is better. Structure and return information in a .json format, where you use the following keys that are incremented: "module1", "header1" (under header), "subheader1", and "paragraph1" (under subheader), so do NOT create any keys for documents, just group content from all documents in the way you think is best. The JSON structure should be an array of objects, each with its own header and content. For paragraphs, do NOT create lists.`;
            const allText = await getDocTexts(ctx, input.wikiId);

            console.log("Making request now...");
            const response = await axios.post<OpenAIResponse>(
                'https://api.openai.com/v1/chat/completions',
                {
                    model: 'gpt-4',
                    messages: [{ role: 'user', content: prompt + "Strictly structure it in JSON like this: \n" + exampleOutput + "\n \n The content starts here: \n" + allText }],
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                    },
                }
            );
            const gptResponse = response.data.choices[0].message.content;
            console.log("Response: ", gptResponse);

            // const gptResponse = `[
            //     {
            //         "module1": {
            //             "title": "Training Manual for EcoPower Solutions",
            //             "content": {
            //                 "header1": {
            //                     "title": "Introduction",
            //                     "content": {
            //                         "subheader1": {
            //                             "title": "Mission Statement",
            //                             "content": [
            //                                 "The mission of EcoPower Solutions is to revolutionize the energy sector by delivering environmentally friendly solutions that reduce carbon footprints and promote a healthier planet.",
            //                                 "EcoPower Solutions is committed to developing technologies that harness renewable resources, streamline energy consumption, and empower individuals and businesses to make greener choices."
            //                             ]
            //                         },
            //                         "subheader2": {
            //                             "title": "Our Products and Services",
            //                             "content": [
            //                                 "EcoPower Solutions offers a range of products and services including Solar Solutions such as Solar Panels and Solar Batteries, Wind Power solutions such as Wind Turbines and Wind Farms.",
            //                                 "The company offers Energy Efficiency Services with products like Energy Audits and Smart Home Solutions.",
            //                                 "These products are designed to cater to diverse energy needs, from residential to commercial scale."
            //                             ]
            //                         }
            //                     }
            //                 },
            //                 "header2": {
            //                     "title": "Implementation and Support",
            //                     "content": {
            //                         "subheader1": {
            //                             "title": "Project Planning",
            //                             "content": [
            //                                 "EcoPower Solutions team of experts assists with planning and implementing renewable energy projects, ensuring a process tailored to meet each client's unique needs."
            //                             ]
            //                         },
            //                         "subheader2": {
            //                             "title": "Training and Education",
            //                             "content": [
            //                                 "The company offers workshops and training programs to educate individuals and businesses on sustainable practices."
            //                             ]
            //                         },
            //                         "subheader3": {
            //                             "title": "Ongoing Support",
            //                             "content": [
            //                                 "The support team provides assistance with any technical issues or questions, system upgrades, regular check-ins, and maintenance services to ensure the longevity and efficiency of their solutions."
            //                             ]
            //                         }
            //                     }
            //                 },
            //                 "header3": {
            //                     "title": "Sustainability in Action",
            //                     "content": {
            //                         "subheader1": {
            //                             "title": "Reducing Carbon Footprints",
            //                             "content": [
            //                                 "EcoPower Solutions helps clients reduce their carbon footprints by transitioning to renewable energy sources and optimizing energy use."
            //                             ]
            //                         },
            //                         "subheader2": {
            //                             "title": "Corporate Social Responsibility",
            //                             "content": [
            //                                 "EcoPower Solutions supports reforestation projects, collaborates with local communities, and advocates for policies that encourage the use of green energy."
            //                             ]
            //                         },
            //                         "subheader3": {
            //                             "title": "Future Innovations",
            //                             "content": [
            //                                 "The company is continually researching and developing new technologies to enhance product offerings and reduce environmental impact."
            //                             ]
            //                         }
            //                     }
            //                 },
            //                 "header4": {
            //                     "title": "Conclusion",
            //                     "content": {
            //                         "subheader1": {
            //                             "title": "End Note",
            //                             "content": [
            //                                 "EcoPower Solutions is dedicated to leading the way in sustainable energy.",
            //                                 "By using its products and services, individuals and businesses can contribute to a greener future, impacting both the environment and their energy costs positively."
            //                             ]
            //                         }
            //                     }
            //                 }
            //             }
            //         }
            //     }
            // ]`;

            const jsonContent = extractJsonString(gptResponse);
            console.log("Extracted JSON Content:", jsonContent);
            
            type ModuleValue = {
                title: string;
                content: string | object;
            };

            type ModuleEntry = Record<string, ModuleValue>;

            interface Module {
                moduleIndex: string;
                title: string;
                content: string;
            }
            function isValidModuleEntry(entry: unknown): entry is ModuleEntry {
                if (typeof entry !== 'object' || entry === null) {
                    return false;
                }

                const obj = entry as Record<string, unknown>;

                return Object.keys(obj).every((key) => {
                    const value = obj[key];
                    return (
                        value &&
                        typeof value === 'object' &&
                        'title' in value &&
                        'content' in value &&
                        typeof (value as Record<string, unknown>).title === 'string'
                    );
                });
            }

            function extractModules(jsonString: string): Module[] {
                let jsonData: ModuleEntry[];

                try {
                    jsonData = JSON.parse(jsonString) as ModuleEntry[];
                } catch (error) {
                    console.error("Error parsing JSON string:", error, "JSON String:", jsonString);
                    throw new Error("Failed to parse JSON. Please check the input format.");
                    return [];
                }

                if (!Array.isArray(jsonData) || !jsonData.every(isValidModuleEntry)) {
                    console.error("Invalid JSON structure.", jsonData);
                    throw new Error("Invalid JSON structure. Please ensure the data is correctly formatted.");
                    return [];
                }

                const modulesList: Module[] = [];

                jsonData.forEach((moduleEntry) => {
                    Object.keys(moduleEntry).forEach((moduleKey) => {
                        const moduleValue = moduleEntry[moduleKey];

                        if (moduleValue?.title && moduleValue?.content) {
                            const moduleContent =
                                typeof moduleValue.content === 'object'
                                    ? JSON.stringify(moduleValue.content, null, 4)
                                    : String(moduleValue.content);

                            modulesList.push({
                                moduleIndex: moduleKey,
                                title: moduleValue.title,
                                content: moduleContent,
                            });
                        } else {
                            console.warn(`Module entry ${moduleKey} is incomplete.`, moduleEntry);
                        }
                    });
                });

                return modulesList;
            }

            const modules = extractModules(jsonContent);

            for (const learningModule of modules) {

                const newModule = await ctx.db.module.create({
                    data: {
                        title: learningModule.title,
                        wikiId: input.wikiId,
                        description: "No description",
                    },
                });

                const questionPrompt = `Below, you will see structured content of an aggregated learning resource (${learningModule.moduleIndex}).
                    Your job is to return a list of questions in JSON format based on the content.
                    For each relevant fact in the resource, return a question of one the following types: MCQ, True_False,
                    Fill_in_the_blanks. The question should be structured in JSON format, with the following keys: question,
                    questiontype, answer, originPath. For MCQ, the question string should be in format: {question: question,
                        options: [option1, option2, option3, option4]}. For True_False, the question string should be in
                        format: {question: question, options: [True, False]}. For Fill_in_the_blanks, the question string
                        should be in format: {question: string with [blank] in a relevant place which we will handle on
                            the front-end, options: []}. The question type can only be [MCQ, True_False, Fill_in_the_blanks], the originPath
                            should be e.g. ${learningModule.moduleIndex}.header2.subheader1.paragraph3.`;

                console.log("Making request now...");

                console.log("learningModule.content:", learningModule.content)
                const response = await axios.post<OpenAIResponse>(
                    'https://api.openai.com/v1/chat/completions',
                    {
                        model: 'gpt-4',
                        messages: [{ role: 'user', content: questionPrompt + "Strictly structure your response in JSON like this: \n" + questionExampleOutput + "\n \n The content starts here: \n" + modules.content + learningModule.content }],
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                        },
                    }
                );
                console.log("Questions response: ", response.data.choices[0].message.content);
                const questionResponse = extractJsonString(response.data.choices[0].message.content);

                // const questionResponse = extractJsonString(questionsGPTResponse);
                // console.log("Questions response: ", questionResponse);


                void processQuestionResponse(ctx, questionResponse, input.wikiId, newModule.id);
            }


            return jsonContent;
        }),

});