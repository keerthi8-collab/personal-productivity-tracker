/* =====================================================
   PRODUCTIVA
   PERSONAL PRODUCTIVITY TRACKER
===================================================== */


/* =====================================================
   VARIABLES
===================================================== */

let activities = [];

let editingId = null;

const STORAGE_KEY =
    "productivaActivities";

const SETTINGS_KEY =
    "productivaSettings";


let settings = {

    dailyGoalHours: 4

};



/* =====================================================
   DOM READY
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        loadData();

        loadSettings();

        setDefaultDate();

        displayActivities();

        updateDashboard();

        displayWeeklyChart();

        displayCategoryChart();

        displayInsights();

        updateSummary();

        loadTheme();

    }
);



/* =====================================================
   LOAD DATA
===================================================== */

function loadData() {

    const saved =
        localStorage.getItem(
            STORAGE_KEY
        );


    if (saved) {

        try {

            activities =
                JSON.parse(saved);

        }

        catch (error) {

            activities = [];

        }

    }

}



/* =====================================================
   SAVE DATA
===================================================== */

function saveData() {

    localStorage.setItem(

        STORAGE_KEY,

        JSON.stringify(
            activities
        )

    );

}



/* =====================================================
   SETTINGS
===================================================== */

function loadSettings() {

    const saved =
        localStorage.getItem(
            SETTINGS_KEY
        );


    if (saved) {

        try {

            settings =
                {
                    ...settings,
                    ...JSON.parse(saved)
                };

        }

        catch (error) {

            console.log(
                "Settings could not be loaded."
            );

        }

    }

}



/* =====================================================
   DATE
===================================================== */

function setDefaultDate() {

    const dateInput =
        document.getElementById(
            "activityDate"
        );


    dateInput.value =
        getTodayKey();

}



function getTodayKey() {

    return formatDate(
        new Date()
    );

}



function formatDate(
    date
) {

    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    return (
        year +
        "-" +
        month +
        "-" +
        day
    );

}



/* =====================================================
   FORM SUBMIT
===================================================== */

document
    .getElementById(
        "activityForm"
    )
    .addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            saveActivity();

        }
    );



/* =====================================================
   SAVE ACTIVITY
===================================================== */

function saveActivity() {

    const name =
        document
            .getElementById(
                "activityName"
            )
            .value
            .trim();


    const category =
        document
            .getElementById(
                "category"
            )
            .value;


    const date =
        document
            .getElementById(
                "activityDate"
            )
            .value;


    const hours =
        Number(
            document
                .getElementById(
                    "hours"
                )
                .value
        );


    const minutes =
        Number(
            document
                .getElementById(
                    "minutes"
                )
                .value
        );


    const notes =
        document
            .getElementById(
                "notes"
            )
            .value
            .trim();


    if (
        !name ||
        !date
    ) {

        alert(
            "Please enter the activity name and date."
        );

        return;

    }


    if (
        hours < 0 ||
        minutes < 0 ||
        minutes > 59
    ) {

        alert(
            "Please enter a valid duration."
        );

        return;

    }


    const totalMinutes =
        (
            hours * 60
        ) +
        minutes;


    if (
        totalMinutes <= 0
    ) {

        alert(
            "Activity duration must be greater than 0 minutes."
        );

        return;

    }


    /*
       EDIT EXISTING ACTIVITY
    */

    if (
        editingId !== null
    ) {

        const activity =
            activities.find(
                item =>
                    item.id ===
                    editingId
            );


        if (activity) {

            activity.name =
                name;

            activity.category =
                category;

            activity.date =
                date;

            activity.minutes =
                totalMinutes;

            activity.notes =
                notes;

        }


        showNotification(
            "✏️ Activity updated!"
        );

    }


    /*
       ADD NEW ACTIVITY
    */

    else {

        const activity = {

            id:
                Date.now(),

            name:
                name,

            category:
                category,

            date:
                date,

            minutes:
                totalMinutes,

            notes:
                notes,

            completed:
                false,

            createdAt:
                new Date()
                    .toISOString()

        };


        activities.unshift(
            activity
        );


        showNotification(
            "✅ Activity added!"
        );

    }


    saveData();

    resetForm();

    refreshEverything();

}



/* =====================================================
   RESET FORM
===================================================== */

function resetForm() {

    document
        .getElementById(
            "activityForm"
        )
        .reset();


    document
        .getElementById(
            "activityDate"
        )
        .value =
        getTodayKey();


    document
        .getElementById(
            "hours"
        )
        .value =
        0;


    document
        .getElementById(
            "minutes"
        )
        .value =
        30;


    document
        .getElementById(
            "saveActivityBtn"
        )
        .innerText =
        "➕ Add Activity";


    document
        .getElementById(
            "cancelEditBtn"
        )
        .classList.add(
            "hidden"
        );


    editingId =
        null;

}



/* =====================================================
   EDIT ACTIVITY
===================================================== */

function editActivity(
    id
) {

    const activity =
        activities.find(
            item =>
                item.id === id
        );


    if (!activity) {

        return;

    }


    editingId =
        id;


    document
        .getElementById(
            "activityName"
        )
        .value =
        activity.name;


    document
        .getElementById(
            "category"
        )
        .value =
        activity.category;


    document
        .getElementById(
            "activityDate"
        )
        .value =
        activity.date;


    document
        .getElementById(
            "hours"
        )
        .value =
        Math.floor(
            activity.minutes / 60
        );


    document
        .getElementById(
            "minutes"
        )
        .value =
        activity.minutes % 60;


    document
        .getElementById(
            "notes"
        )
        .value =
        activity.notes || "";


    document
        .getElementById(
            "saveActivityBtn"
        )
        .innerText =
        "💾 Update Activity";


    document
        .getElementById(
            "cancelEditBtn"
        )
        .classList.remove(
            "hidden"
        );


    document
        .getElementById(
            "addActivity"
        )
        .scrollIntoView({
            behavior: "smooth"
        });

}



/* =====================================================
   CANCEL EDIT
===================================================== */

function cancelEdit() {

    resetForm();

}



/* =====================================================
   COMPLETE ACTIVITY
===================================================== */

function toggleComplete(
    id
) {

    const activity =
        activities.find(
            item =>
                item.id === id
        );


    if (!activity) {

        return;

    }


    activity.completed =
        !activity.completed;


    saveData();


    refreshEverything();


    showNotification(

        activity.completed

        ? "✅ Activity completed!"

        : "↩️ Activity marked pending."

    );

}



/* =====================================================
   DELETE ACTIVITY
===================================================== */

function deleteActivity(
    id
) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this activity?"
        );


    if (!confirmed) {

        return;

    }


    activities =
        activities.filter(
            item =>
                item.id !== id
        );


    saveData();


    refreshEverything();


    showNotification(
        "🗑️ Activity deleted."
    );

}



/* =====================================================
   DISPLAY ACTIVITIES
===================================================== */

function displayActivities() {

    const list =
        document.getElementById(
            "activitiesList"
        );


    const search =
        document
            .getElementById(
                "searchInput"
            )
            .value
            .toLowerCase()
            .trim();


    const category =
        document
            .getElementById(
                "categoryFilter"
            )
            .value;


    const status =
        document
            .getElementById(
                "statusFilter"
            )
            .value;


    let filtered =
        activities.filter(
            activity => {

                const matchesSearch =

                    activity.name
                        .toLowerCase()
                        .includes(search);


                const matchesCategory =

                    category === "All" ||
                    activity.category ===
                    category;


                const matchesStatus =

                    status === "All" ||

                    (
                        status ===
                        "Completed" &&
                        activity.completed
                    ) ||

                    (
                        status ===
                        "Pending" &&
                        !activity.completed
                    );


                return (
                    matchesSearch &&
                    matchesCategory &&
                    matchesStatus
                );

            }
        );


    /*
       Sort newest first.
    */

    filtered.sort(
        (a, b) =>
            new Date(
                b.date
            ) -
            new Date(
                a.date
            )
    );


    if (
        filtered.length === 0
    ) {

        list.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    📋
                </div>

                <h3>
                    No activities found
                </h3>

                <p>
                    Add an activity or change
                    your filters.
                </p>

            </div>

        `;

        return;

    }


    list.innerHTML =
        "";


    filtered.forEach(
        activity => {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "activity-card" +
                (
                    activity.completed
                    ? " completed"
                    : ""
                );


            const duration =
                formatDuration(
                    activity.minutes
                );


            card.innerHTML = `

                <div class="activity-main">

                    <div class="activity-name">

                        ${escapeHTML(
                            activity.name
                        )}

                    </div>


                    <div class="activity-meta">

                        ${getCategoryIcon(
                            activity.category
                        )}

                        ${escapeHTML(
                            activity.category
                        )}

                        &nbsp; • &nbsp;

                        📅 ${formatDisplayDate(
                            activity.date
                        )}

                        &nbsp; • &nbsp;

                        ${
                            activity.completed
                            ? "✅ Completed"
                            : "⏳ Pending"
                        }

                    </div>


                    ${
                        activity.notes
                        ?
                        `
                        <div class="activity-notes">

                            ${escapeHTML(
                                activity.notes
                            )}

                        </div>
                        `
                        :
                        ""
                    }

                </div>


                <div class="activity-time">

                    ${duration}

                </div>


                <div class="activity-actions">

                    <button
                        type="button"
                        class="action-btn complete-btn"
                        onclick="toggleComplete(${activity.id})"
                    >
                        ${
                            activity.completed
                            ? "↩️ Undo"
                            : "✅ Done"
                        }
                    </button>


                    <button
                        type="button"
                        class="action-btn edit-btn"
                        onclick="editActivity(${activity.id})"
                    >
                        ✏️ Edit
                    </button>


                    <button
                        type="button"
                        class="action-btn delete-btn"
                        onclick="deleteActivity(${activity.id})"
                    >
                        🗑️ Delete
                    </button>

                </div>

            `;


            list.appendChild(
                card
            );

        }
    );

}



/* =====================================================
   FORMAT DURATION
===================================================== */

function formatDuration(
    minutes
) {

    const hours =
        Math.floor(
            minutes / 60
        );


    const mins =
        minutes % 60;


    if (
        hours === 0
    ) {

        return mins + "m";

    }


    if (
        mins === 0
    ) {

        return hours + "h";

    }


    return (
        hours +
        "h " +
        mins +
        "m"
    );

}



/* =====================================================
   FORMAT DATE
===================================================== */

function formatDisplayDate(
    dateString
) {

    const date =
        new Date(
            dateString +
            "T00:00:00"
        );


    return date.toLocaleDateString(
        undefined,
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}



/* =====================================================
   CATEGORY ICON
===================================================== */

function getCategoryIcon(
    category
) {

    const icons = {

        Study: "📚",

        Work: "💼",

        Coding: "💻",

        Exercise: "🏃",

        Personal: "🏠",

        Other: "📌"

    };


    return (
        icons[category] ||
        "📌"
    );

}



/* =====================================================
   TODAY ACTIVITIES
===================================================== */

function getTodayActivities() {

    const today =
        getTodayKey();


    return activities.filter(
        activity =>
            activity.date === today
    );

}



/* =====================================================
   DASHBOARD
===================================================== */

function updateDashboard() {

    const today =
        getTodayActivities();


    const todayMinutes =
        today.reduce(
            (
                total,
                activity
            ) =>
                total +
                activity.minutes,
            0
        );


    const completed =
        today.filter(
            activity =>
                activity.completed
        ).length;


    const total =
        activities.length;


    const score =
        calculateProductivityScore(
            today
        );


    const streak =
        calculateStreak();


    const goalPercentage =
        Math.min(
            (
                todayMinutes /
                (
                    settings.dailyGoalHours *
                    60
                )
            ) * 100,
            100
        );


    document.getElementById(
        "todayHours"
    ).innerText =
        formatDuration(
            todayMinutes
        );


    document.getElementById(
        "completedToday"
    ).innerText =
        completed;


    document.getElementById(
        "totalActivities"
    ).innerText =
        total;


    document.getElementById(
        "productivityScore"
    ).innerText =
        score + "%";


    document.getElementById(
        "streak"
    ).innerText =
        streak;


    document.getElementById(
        "goalProgress"
    ).innerText =
        Math.round(
            goalPercentage
        ) + "%";


    document.getElementById(
        "goalText"
    ).innerText =

        formatDuration(
            todayMinutes
        ) +

        " / " +

        settings.dailyGoalHours +

        "h";


    document.getElementById(
        "goalProgressBar"
    ).style.width =

        goalPercentage +
        "%";

}



/* =====================================================
   PRODUCTIVITY SCORE
===================================================== */

function calculateProductivityScore(
    today
) {

    if (
        today.length === 0
    ) {

        return 0;

    }


    const totalMinutes =
        today.reduce(
            (
                total,
                activity
            ) =>
                total +
                activity.minutes,
            0
        );


    const completedMinutes =
        today
            .filter(
                activity =>
                    activity.completed
            )
            .reduce(
                (
                    total,
                    activity
                ) =>
                    total +
                    activity.minutes,
                0
            );


    /*
       60% is based on productive
       time against daily goal.

       40% is based on completion.
    */

    const timeScore =
        Math.min(
            (
                totalMinutes /
                (
                    settings.dailyGoalHours *
                    60
                )
            ) * 60,
            60
        );


    const completionScore =
        totalMinutes > 0
        ?
        (
            completedMinutes /
            totalMinutes
        ) * 40
        :
        0;


    return Math.round(
        timeScore +
        completionScore
    );

}



/* =====================================================
   REAL STREAK
===================================================== */

function calculateStreak() {

    if (
        activities.length === 0
    ) {

        return 0;

    }


    /*
       Only completed activities count
       toward the streak.
    */

    const completedDates =
        [
            ...new Set(
                activities
                    .filter(
                        activity =>
                            activity.completed
                    )
                    .map(
                        activity =>
                            activity.date
                    )
            )
        ]
        .sort()
        .reverse();


    if (
        completedDates.length === 0
    ) {

        return 0;

    }


    const today =
        new Date();


    today.setHours(
        0,
        0,
        0,
        0
    );


    const todayKey =
        getDateKeyFromDate(
            today
        );


    /*
       Streak must contain today
       or yesterday.
    */

    let startDate;


    if (
        completedDates[0] ===
        todayKey
    ) {

        startDate =
            new Date(today);

    }

    else {

        const yesterday =
            new Date(today);


        yesterday.setDate(
            yesterday.getDate() - 1
        );


        const yesterdayKey =
            getDateKeyFromDate(
                yesterday
            );


        if (
            completedDates[0] !==
            yesterdayKey
        ) {

            return 0;

        }


        startDate =
            yesterday;

    }


    const dateSet =
        new Set(
            completedDates
        );


    let streak =
        0;


    let checkDate =
        new Date(startDate);


    while (
        dateSet.has(
            getDateKeyFromDate(
                checkDate
            )
        )
    ) {

        streak++;


        checkDate.setDate(
            checkDate.getDate() - 1
        );

    }


    return streak;

}



function getDateKeyFromDate(
    date
) {

    return formatDate(
        date
    );

}



/* =====================================================
   WEEKLY CHART
===================================================== */

function displayWeeklyChart() {

    const chart =
        document.getElementById(
            "weeklyChart"
        );


    chart.innerHTML =
        "";


    const today =
        new Date();


    const days =
        [];


    for (
        let i = 6;
        i >= 0;
        i--
    ) {

        const date =
            new Date(today);


        date.setDate(
            today.getDate() - i
        );


        const key =
            formatDate(
                date
            );


        const totalMinutes =
            activities
                .filter(
                    activity =>
                        activity.date ===
                        key
                )
                .reduce(
                    (
                        total,
                        activity
                    ) =>
                        total +
                        activity.minutes,
                    0
                );


        days.push({

            label:
                date.toLocaleDateString(
                    undefined,
                    {
                        weekday:
                            "short"
                    }
                ),

            minutes:
                totalMinutes

        });

    }


    const maxMinutes =
        Math.max(
            ...days.map(
                day =>
                    day.minutes
            ),
            60
        );


    days.forEach(
        day => {

            const column =
                document.createElement(
                    "div"
                );


            column.className =
                "chart-column";


            const value =
                document.createElement(
                    "div"
                );


            value.className =
                "chart-value";


            value.innerText =
                formatDuration(
                    day.minutes
                );


            const bar =
                document.createElement(
                    "div"
                );


            bar.className =
                "chart-bar";


            const height =
                Math.max(
                    (
                        day.minutes /
                        maxMinutes
                    ) * 170,
                    4
                );


            bar.style.height =
                height + "px";


            const label =
                document.createElement(
                    "div"
                );


            label.className =
                "chart-label";


            label.innerText =
                day.label;


            column.appendChild(
                value
            );


            column.appendChild(
                bar
            );


            column.appendChild(
                label
            );


            chart.appendChild(
                column
            );

        }
    );

}



/* =====================================================
   CATEGORY CHART
===================================================== */

function displayCategoryChart() {

    const chart =
        document.getElementById(
            "categoryChart"
        );


    chart.innerHTML =
        "";


    const categories = [

        "Study",

        "Work",

        "Coding",

        "Exercise",

        "Personal",

        "Other"

    ];


    const totals = {};


    categories.forEach(
        category => {

            totals[category] =
                activities
                    .filter(
                        activity =>
                            activity.category ===
                            category
                    )
                    .reduce(
                        (
                            total,
                            activity
                        ) =>
                            total +
                            activity.minutes,
                        0
                    );

        }
    );


    const maxMinutes =
        Math.max(
            ...Object.values(
                totals
            ),
            60
        );


    categories.forEach(
        category => {

            const row =
                document.createElement(
                    "div"
                );


            row.className =
                "category-row";


            const name =
                document.createElement(
                    "div"
                );


            name.className =
                "category-name";


            name.innerText =

                getCategoryIcon(
                    category
                ) +
                " " +
                category;


            const progress =
                document.createElement(
                    "div"
                );


            progress.className =
                "category-progress";


            const fill =
                document.createElement(
                    "div"
                );


            fill.className =
                "category-fill";


            const width =
                Math.max(
                    (
                        totals[category] /
                        maxMinutes
                    ) * 100,
                    totals[category] > 0
                    ? 4
                    : 0
                );


            fill.style.width =
                width + "%";


            progress.appendChild(
                fill
            );


            const hours =
                document.createElement(
                    "div"
                );


            hours.className =
                "category-hours";


            hours.innerText =
                formatDuration(
                    totals[category]
                );


            row.appendChild(
                name
            );


            row.appendChild(
                progress
            );


            row.appendChild(
                hours
            );


            chart.appendChild(
                row
            );

        }
    );

}



/* =====================================================
   INSIGHTS
===================================================== */

function displayInsights() {

    const container =
        document.getElementById(
            "insights"
        );


    container.innerHTML =
        "";


    if (
        activities.length === 0
    ) {

        container.innerHTML = `

            <div class="insight">

                <h4>
                    🌱 Start Tracking
                </h4>

                <p>
                    Add your first activity to
                    generate personalized insights.
                </p>

            </div>

        `;

        return;

    }


    /*
       Most used category
    */

    const categoryTotals = {};


    activities.forEach(
        activity => {

            categoryTotals[
                activity.category
            ] =
                (
                    categoryTotals[
                        activity.category
                    ] || 0
                ) +
                activity.minutes;

        }
    );


    const topCategory =
        Object.entries(
            categoryTotals
        )
        .sort(
            (
                a,
                b
            ) =>
                b[1] - a[1]
        )[0];


    /*
       Longest activity
    */

    const longest =
        [...activities]
        .sort(
            (
                a,
                b
            ) =>
                b.minutes -
                a.minutes
        )[0];


    /*
       Completion
    */

    const completedCount =
        activities.filter(
            activity =>
                activity.completed
        ).length;


    const completionRate =
        Math.round(
            (
                completedCount /
                activities.length
            ) * 100
        );


    container.innerHTML = `

        <div class="insight">

            <h4>
                🏆 Your Top Category
            </h4>

            <p>
                You spend the most time on
                <strong>
                    ${escapeHTML(
                        topCategory[0]
                    )}
                </strong>
                with
                ${formatDuration(
                    topCategory[1]
                )}.
            </p>

        </div>


        <div class="insight">

            <h4>
                ⏱️ Longest Activity
            </h4>

            <p>
                <strong>
                    ${escapeHTML(
                        longest.name
                    )}
                </strong>
                took
                ${formatDuration(
                    longest.minutes
                )}.
            </p>

        </div>


        <div class="insight">

            <h4>
                ✅ Completion Rate
            </h4>

            <p>
                You have completed
                <strong>
                    ${completionRate}%
                </strong>
                of your tracked activities.
            </p>

        </div>

    `;

}



/* =====================================================
   SUMMARY
===================================================== */

function updateSummary() {

    const totalMinutes =
        activities.reduce(
            (
                total,
                activity
            ) =>
                total +
                activity.minutes,
            0
        );


    const completed =
        activities.filter(
            activity =>
                activity.completed
        ).length;


    const completionRate =

        activities.length > 0

        ?
        Math.round(
            (
                completed /
                activities.length
            ) * 100
        )

        :
        0;


    const average =
        activities.length > 0

        ?
        Math.round(
            totalMinutes /
            activities.length
        )

        :
        0;


    /*
       Category totals
    */

    const categoryTotals = {};


    activities.forEach(
        activity => {

            categoryTotals[
                activity.category
            ] =
                (
                    categoryTotals[
                        activity.category
                    ] || 0
                ) +
                activity.minutes;

        }
    );


    const categoryEntries =
        Object.entries(
            categoryTotals
        );


    let topCategory =
        "-";


    if (
        categoryEntries.length > 0
    ) {

        topCategory =
            categoryEntries
                .sort(
                    (
                        a,
                        b
                    ) =>
                        b[1] - a[1]
                )[0][0];

    }


    document.getElementById(
        "topCategory"
    ).innerText =

        topCategory === "-"
        ? "-"
        : getCategoryIcon(
            topCategory
        ) +
        " " +
        topCategory;


    document.getElementById(
        "overallTime"
    ).innerText =
        formatDuration(
            totalMinutes
        );


    document.getElementById(
        "averageTime"
    ).innerText =
        formatDuration(
            average
        );


    document.getElementById(
        "completionRate"
    ).innerText =
        completionRate +
        "%";

}



/* =====================================================
   REFRESH EVERYTHING
===================================================== */

function refreshEverything() {

    displayActivities();

    updateDashboard();

    displayWeeklyChart();

    displayCategoryChart();

    displayInsights();

    updateSummary();

}



/* =====================================================
   CLEAR ALL DATA
===================================================== */

function clearAllData() {

    const confirmed =
        confirm(
            "This will permanently delete all activities. Continue?"
        );


    if (!confirmed) {

        return;

    }


    activities =
        [];


    saveData();


    resetForm();


    refreshEverything();


    showNotification(
        "🗑️ All productivity data cleared."
    );

}



/* =====================================================
   NOTIFICATION
===================================================== */

function showNotification(
    message
) {

    const notification =
        document.getElementById(
            "notification"
        );


    notification.innerText =
        message;


    notification.classList.add(
        "show"
    );


    setTimeout(
        function() {

            notification.classList.remove(
                "show"
            );

        },
        3000
    );

}



/* =====================================================
   DARK MODE
===================================================== */

function toggleTheme() {

    document.body.classList.toggle(
        "dark"
    );


    const dark =
        document.body.classList.contains(
            "dark"
        );


    localStorage.setItem(

        "productivaTheme",

        dark
        ? "dark"
        : "light"

    );


    document.getElementById(
        "themeBtn"
    ).innerText =

        dark
        ? "☀️"
        : "🌙";

}



function loadTheme() {

    const theme =
        localStorage.getItem(
            "productivaTheme"
        );


    if (
        theme === "dark"
    ) {

        document.body.classList.add(
            "dark"
        );


        document.getElementById(
            "themeBtn"
        ).innerText =
            "☀️";

    }

}



/* =====================================================
   ESCAPE HTML
===================================================== */

function escapeHTML(
    text
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text;


    return div.innerHTML;

}