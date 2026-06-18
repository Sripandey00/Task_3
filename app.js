// ======================================
// STATE
// ======================================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let searchTerm = "";

// ======================================
// DOM ELEMENTS
// ======================================

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");

const totalTasksElement =
    document.getElementById("totalTasks");

const completedTasksElement =
    document.getElementById("completedTasks");

const progressText =
    document.getElementById("progressText");

const progressBar =
    document.querySelector(".progress-bar");

const themeBtn =
    document.getElementById("themeBtn");

const filterButtons =
    document.querySelectorAll(".filter-btn");

// ======================================
// LOCAL STORAGE
// ======================================

function saveTasks() {
    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}

// ======================================
// TASK CREATOR
// ======================================

function createTask(text) {
    return {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
}

// ======================================
// STATS
// ======================================

function updateStats() {

    const total = tasks.length;

    const completed =
        tasks.filter(
            task => task.completed
        ).length;

    totalTasksElement.textContent =
        total;

    completedTasksElement.textContent =
        completed;
}

// ======================================
// PROGRESS
// ======================================

function updateProgress() {

    const completed =
        tasks.filter(
            task => task.completed
        ).length;

    const percentage =
        tasks.length === 0
            ? 0
            : Math.round(
                (completed / tasks.length) * 100
            );

    progressBar.style.width =
        `${percentage}%`;

    progressText.textContent =
        `${percentage}%`;
}

// ======================================
// ADD TASK
// ======================================

function addTask() {

    const text =
        taskInput.value.trim();

    if (!text) return;

    tasks.push(
        createTask(text)
    );

    saveTasks();

    renderTasks();

    taskInput.value = "";

    taskInput.focus();
}

// ======================================
// DELETE TASK
// ======================================

function deleteTask(id) {

    tasks =
        tasks.filter(
            task => task.id !== id
        );

    saveTasks();

    renderTasks();
}

// ======================================
// TOGGLE COMPLETE
// ======================================

function toggleTask(id) {

    const task =
        tasks.find(
            task => task.id === id
        );

    if (!task) return;

    task.completed =
        !task.completed;

    saveTasks();

    renderTasks();
}

// ======================================
// UPDATE TASK TEXT
// ======================================

function updateTaskText(
    id,
    newText
) {

    const task =
        tasks.find(
            task => task.id === id
        );

    if (!task) return;

    const cleanedText =
        newText.trim();

    if (!cleanedText) return;

    task.text =
        cleanedText;

    saveTasks();
}

// ======================================
// RENDER TASKS
// ======================================

function renderTasks() {

    let filteredTasks =
        [...tasks];

    // Filter

    if (
        currentFilter === "active"
    ) {

        filteredTasks =
            filteredTasks.filter(
                task => !task.completed
            );
    }

    if (
        currentFilter === "completed"
    ) {

        filteredTasks =
            filteredTasks.filter(
                task => task.completed
            );
    }

    // Search

    filteredTasks =
        filteredTasks.filter(
            task =>
                task.text
                    .toLowerCase()
                    .includes(
                        searchTerm.toLowerCase()
                    )
        );

    // Empty State

    if (
        filteredTasks.length === 0
    ) {

        taskList.innerHTML = `
            <div class="empty">
                No tasks found
            </div>
        `;

        updateStats();
        updateProgress();

        return;
    }

    taskList.innerHTML = "";

    filteredTasks.forEach(
        task => {

            const li =
                document.createElement(
                    "li"
                );

            li.className =
                `task ${
                    task.completed
                        ? "completed"
                        : ""
                }`;

            li.dataset.id =
                task.id;

            li.innerHTML = `
                <span
                    class="task-text"
                    contenteditable="true"
                    spellcheck="false"
                >
                    ${task.text}
                </span>

                <div class="actions">

                    <button
                        class="toggle-btn"
                    >
                        ${
                            task.completed
                            ? "↩ Undo"
                            : "✓ Done"
                        }
                    </button>

                    <button
                        class="delete-btn"
                    >
                        🗑 Delete
                    </button>

                </div>
            `;

            taskList.appendChild(
                li
            );
        }
    );

    updateStats();
    updateProgress();
}

// ======================================
// ADD TASK EVENTS
// ======================================

addBtn.addEventListener(
    "click",
    addTask
);

taskInput.addEventListener(
    "keydown",
    e => {

        if (
            e.key === "Enter"
        ) {
            addTask();
        }
    }
);

// ======================================
// SEARCH
// ======================================

searchInput.addEventListener(
    "input",
    e => {

        searchTerm =
            e.target.value;

        renderTasks();
    }
);

// ======================================
// FILTERS
// ======================================

filterButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                filterButtons.forEach(
                    btn =>
                        btn.classList.remove(
                            "active"
                        )
                );

                button.classList.add(
                    "active"
                );

                currentFilter =
                    button.dataset.filter;

                renderTasks();
            }
        );
    }
);

// ======================================
// EVENT DELEGATION
// ======================================

taskList.addEventListener(
    "click",
    e => {

        const taskElement =
            e.target.closest(
                ".task"
            );

        if (!taskElement)
            return;

        const id =
            Number(
                taskElement.dataset.id
            );

        if (
            e.target.classList.contains(
                "delete-btn"
            )
        ) {

            deleteTask(id);
        }

        if (
            e.target.classList.contains(
                "toggle-btn"
            )
        ) {

            toggleTask(id);
        }
    }
);

// ======================================
// INLINE EDITING
// ======================================

taskList.addEventListener(
    "blur",
    e => {

        if (
            e.target.classList.contains(
                "task-text"
            )
        ) {

            const id =
                Number(
                    e.target
                        .closest(
                            ".task"
                        )
                        .dataset.id
                );

            updateTaskText(
                id,
                e.target.textContent
            );
        }
    },
    true
);

taskList.addEventListener(
    "keydown",
    e => {

        if (
            e.target.classList.contains(
                "task-text"
            ) &&
            e.key === "Enter"
        ) {

            e.preventDefault();

            e.target.blur();
        }
    }
);

// ======================================
// DARK MODE
// ======================================

themeBtn.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark"
        );

        const mode =
            document.body.classList.contains(
                "dark"
            )
                ? "dark"
                : "light";

        localStorage.setItem(
            "theme",
            mode
        );
    }
);

const savedTheme =
    localStorage.getItem(
        "theme"
    );

if (
    savedTheme === "dark"
) {

    document.body.classList.add(
        "dark"
    );
}

// ======================================
// INITIAL RENDER
// ======================================

renderTasks();