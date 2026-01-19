
document.addEventListener("DOMContentLoaded", () => {

    const dateEl = document.getElementById("todayDate");
    if (dateEl) {
        dateEl.textContent = new Date().toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    const input = document.getElementById("taskInput");
    const prioritySelect = document.getElementById("prioritySelect");
    const addBtn = document.querySelector(".add");

    const todayBox = document.getElementById("todayTasks");
    const completedBox = document.getElementById("completedTasks");

    const doneCount = document.getElementById("doneCount");
    const pendingCount = document.getElementById("pendingCount");
    const overdueCount = document.getElementById("overdueCount");

    async function loadTasks() {
        const res = await fetch("http://127.0.0.1:8000/tasks");
        const tasks = await res.json();

        todayBox.innerHTML = "";
        completedBox.innerHTML = "";

        let done = 0, pending = 0, overdue = 0;

        tasks.forEach(task => {
            const div = document.createElement("div");
            div.className = "task";

            div.innerHTML = `
                <input type="checkbox" ${task.completed ? "checked" : ""}>
                <span class="title">${task.title}</span>
                <span class="${task.priority.toLowerCase()}">${task.priority}</span>
                <button class="edit">Edit</button>
                <button class="delete">Delete</button>
            `;

            div.querySelector("input").addEventListener("change", async () => {
                await updateTask(task.id, {
                    title: task.title,
                    priority: task.priority,
                    completed: !task.completed
                });
            });

            div.querySelector(".delete").addEventListener("click", async () => {
                await fetch(`http://127.0.0.1:8000/tasks/${task.id}`, {
                    method: "DELETE"
                });
                loadTasks();
            });

            div.querySelector(".edit").addEventListener("click", async () => {
                const newTitle = prompt("Edit task title:", task.title);
                if (!newTitle) return;

                const newPriority = prompt(
                    "Edit priority (High / Medium / Low):",
                    task.priority
                );

                if (!["High", "Medium", "Low"].includes(newPriority)) {
                    alert("Invalid priority");
                    return;
                }

                await updateTask(task.id, {
                    title: newTitle,
                    priority: newPriority,
                    completed: task.completed
                });
            });

            if (task.completed) {
                done++;
                completedBox.appendChild(div);
            } else {
                pending++;
                todayBox.appendChild(div);
            }
        });

        doneCount.textContent = done;
        pendingCount.textContent = pending;
        overdueCount.textContent = overdue;
    }

    async function updateTask(id, data) {
        await fetch(`http://127.0.0.1:8000/tasks/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        loadTasks();
    }

    addBtn.addEventListener("click", async () => {
        const title = input.value.trim();
        if (!title) return;

        await fetch("http://127.0.0.1:8000/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                title: title,
                priority: prioritySelect.value
            })
        });

        input.value = "";
        loadTasks();
    });

    loadTasks();
});
