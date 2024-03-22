// WikiContainer.tsx
import React from 'react';

interface ContentItem {
    header?: string;
    content?: ContentItem[];
    subheader?: string;
    paragraph?: string;
}

interface WikiContainerProps {
    dataStr: string;
}

const WikiContainer: React.FC<WikiContainerProps> = ({ dataStr }) => {
    function extractAndParseJson(inputString: string): ContentItem | ContentItem[] | null {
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

        // If we've found what appears to be a JSON structure, attempt to parse it
        if (startIndex !== -1 && endIndex !== -1) {
            const jsonString = inputString.substring(startIndex, endIndex + 1);
            try {
                return JSON.parse(jsonString) as ContentItem | ContentItem[];
            } catch (error) {
                console.error("Error parsing extracted JSON: ", error);
            }
        }

        return null;
    }

    const sanitizeHTML = (text: string): string => {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };

    const renderContent = (data: ContentItem): JSX.Element => {
        if (!data) return <></>;

        if (data.header) {
            return (
                <div key={data.header} className="mb-4 text-white">
                    <h1 className="text-2xl font-bold mb-2">{sanitizeHTML(data.header)}</h1>
                    {data.content?.map((item, index) => (
                        <React.Fragment key={`${data.header}-${index}`}>{renderContent(item)}</React.Fragment>
                    ))}
                </div>
            );
        } else if (data.subheader) {
            return (
                <div key={data.subheader} className="mb-4 text-white">
                    <h2 className="text-xl font-semibold mb-2">{sanitizeHTML(data.subheader)}</h2>
                    {data.paragraph && <p className="text-white bg-gray-800 p-2">{sanitizeHTML(data.paragraph)}</p>}
                </div>
            );
        }
        return <></>;
    };

    const jsonData: ContentItem | ContentItem[] | null = extractAndParseJson(dataStr);
    console.log("PARSED JSON", jsonData)

    const renderData = () => {
        if (!jsonData) {
            return <p>No valid content provided.</p>;
        }

        // Check if jsonData is an array and render accordingly
        if (Array.isArray(jsonData)) {
            return jsonData.map((item, index) => renderContent(item));
        }

        // If jsonData is not an array but an object, render the single item
        if (typeof jsonData === 'object' && jsonData !== null) {
            return renderContent(jsonData);
        }

        // Handle unexpected jsonData formats
        return <p>Invalid content format.</p>;
    };

    return (
        <div>
            {renderData()}
        </div>
    );
};


export default WikiContainer;