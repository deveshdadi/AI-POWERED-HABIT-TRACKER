// Format date as YYYY-MM-DD using local date
const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Get current streak
const calculateCurrentStreak = (completedDates) => {
    const completed = new Set(completedDates);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkDate = new Date(today);

    // If today is incomplete, allow yesterday's streak to continue
    if (!completed.has(formatDate(checkDate))) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    let streak = 0;

    while (completed.has(formatDate(checkDate))) {
        streak++;

        checkDate.setDate(checkDate.getDate() - 1);
    }

    return streak;
};

// Get longest streak
const calculateLongestStreak = (completedDates) => {
    if (!completedDates.length) return 0;

    const sortedDates = [...new Set(completedDates)].sort();

    let longest = 1;
    let current = 1;

    for (let i = 1; i < sortedDates.length; i++) {
        const previous = new Date(`${sortedDates[i - 1]}T00:00:00`);
        const currentDate = new Date(`${sortedDates[i]}T00:00:00`);

        const difference = Math.round(
            (currentDate - previous) / (1000 * 60 * 60 * 24)
        );

        if (difference === 1) {
            current++;
        } else {
            current = 1;
        }

        longest = Math.max(longest, current);
    }

    return longest;
};

// Get weekly completion data
const getWeeklyProgress = (completedDates) => {
    const completed = new Set(completedDates);

    const today = new Date();
    const day = today.getDay();

    // Monday is the first day of the week
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((day + 6) % 7));
    monday.setHours(0, 0, 0, 0);

    const week = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const dateString = formatDate(date);

        week.push({
            date: dateString,
            day: date.toLocaleDateString("en-US", {
                weekday: "short"
            }),
            completed: completed.has(dateString)
        });
    }

    return week;
};

module.exports = {
    formatDate,
    calculateCurrentStreak,
    calculateLongestStreak,
    getWeeklyProgress
};