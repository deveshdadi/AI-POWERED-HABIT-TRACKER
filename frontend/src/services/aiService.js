import API from "./api";

export const fetchWeeklyAIReport = async () => {
    const response = await API.get("/habits/ai/weekly-report");
    return response.data;
};

export const fetchHabitSuggestions = async (answers) => {
    const response = await API.post("/habits/ai/suggestions", answers);
    return response.data;
};

export const fetchStreakRecoveryPlan = async () => {
    const response = await API.get("/habits/ai/streak-recovery");
    return response.data;
};

export const sendHabitChatMessage = async (message, history = []) => {
    const response = await API.post("/habits/ai/chat", { message, history });
    return response.data;
};

export const fetchMorningMotivation = async (refresh = false) => {
    const query = refresh ? "?refresh=true" : "";
    const response = await API.get(`/habits/ai/motivation${query}`);
    return response.data;
};

