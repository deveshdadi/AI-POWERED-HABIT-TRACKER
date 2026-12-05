import API from "./api";

export const getHabitAnalytics = async () => {
    try {
        const response = await API.get("/habits/analytics");
        return response.data;
    } catch (error) {
        console.error("Analytics API Error:", error);
        throw error;
    }
};