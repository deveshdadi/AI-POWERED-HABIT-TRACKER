import API from "./api";

export const fetchWeeklyAIReport = async () => {
    const response = await API.get("/habits/ai/weekly-report");
    return response.data;
};
