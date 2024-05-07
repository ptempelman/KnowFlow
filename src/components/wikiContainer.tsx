// WikiContainer.tsx

interface ContentItem {
    header?: string;
    content?: ContentItem[];
    subheader?: string;
    paragraph?: string;
}

// export function parseJsonString(jsonString: string | null): ContentItem | ContentItem[] | null {
//     if (!jsonString) return null; // Return null if no JSON string was provided

//     try {
//         return JSON.parse(jsonString) as ContentItem | ContentItem[];
//     } catch (error) {
//         console.error("Error parsing JSON string: ", error);
//         return null;
//     }
// }

export function parseJsonString(jsonString: string | null): ContentItem[] | null {
    if (!jsonString) return null;

    try {
        let obj = JSON.parse(jsonString);
        // Ensure the parsed object is always returned as an array
        if (!Array.isArray(obj)) {
            obj = [obj];  // Wrap the object in an array if it isn't one already
        }
        return obj as ContentItem[];
    } catch (error) {
        console.error("Error parsing JSON string: ", error);
        return null;
    }
}


const WikiContainer = ({ wikiContent }: { wikiContent: string }) => {
    console.log("wiki container loaded with: ", wikiContent);

    const sanitizeHTML = (text: string): string => {
        if (!text) return '';
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };

    type ContentItem = {
        title?: string;
        content?: ContentItem | ContentItem[] | string[];
    };

    const renderContent = (data: ContentItem | null, level = 0): JSX.Element => {
        if (!data) return <></>;

        if (level === 0 && data.title) {
            return (
                <div key={data.title} className="mb-4 text-white">
                    <h1 className="text-2xl font-bold mb-2">{sanitizeHTML(data.title)}</h1>
                    {data.content && renderContent(data.content as ContentItem, level + 1)}
                </div>
            );
        }

        if (typeof data === 'object') {
            return (
                <>
                    {Object.entries(data as Record<string, ContentItem>).map(([key, value]: [string, ContentItem]) => (
                        <div key={key} className="mb-4 text-black">
                            <h2 className={`text-${level === 1 ? 'xl' : 'lg'} font-${level === 1 ? 'bold' : 'semibold'} ${level === 1 ? 'text-black' : 'text-blue-500'} mb-2`}>{sanitizeHTML(value.title ?? '')}</h2>
                            {Array.isArray(value.content) ? (
                                (value.content as string[]).map((paragraph: string, idx: number) => (
                                    <p key={`${key}-${idx}`} className="text-black bg-gray-100 p-2">{sanitizeHTML(paragraph)}</p>
                                ))
                            ) : (
                                renderContent(value, level + 1)
                            )}
                        </div>
                    ))}
                </>
            );
        }
        return <></>;
    };

    const jsonData: ContentItem | ContentItem[] | null = parseJsonString(wikiContent);
    console.log("PARSED JSON", jsonData)

    const renderData = () => {
        if (!jsonData) {
            return <p>No valid content provided.</p>;
        }

        // Check if jsonData is an array and render accordingly
        if (typeof jsonData === 'object' && jsonData !== null) {
            return renderContent(jsonData as ContentItem);
        }

        return <p>Invalid content format.</p>;
    };

    return (
        <div>
            {renderData()}
        </div>
    );
};


export default WikiContainer;