let aiClient = null;

const getAIClient = async () => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is missing.");
    }

    if (!aiClient) {
        const { GoogleGenAI } = await import("@google/genai");

        aiClient = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }

    return aiClient;
};

const generateAIText = async (prompt) => {
    try {
        const ai = await getAIClient();

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: prompt
        });

        if (!response.text) {
            throw new Error("Gemini returned an empty response.");
        }

        return response.text;

    } catch (error) {
        console.error("Gemini AI Error:", error.message);
        throw error;
    }
};

const generateAIJSON = async (prompt) => {
    try {
        const ai = await getAIClient();

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        if (!response.text) {
            throw new Error("Gemini returned an empty JSON response.");
        }

        const cleaned = response.text
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/, "")
            .trim();

        return JSON.parse(cleaned);

    } catch (error) {
        console.error("Gemini AI JSON Error:", error.message);
        throw error;
    }
};

module.exports = { generateAIText, generateAIJSON };