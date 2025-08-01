// Redirect to login if not logged in
document.addEventListener("DOMContentLoaded", () => {
    if (localStorage.getItem("loggedIn") !== "true") {
        window.location.replace("index.html");
    } else {
        const username = localStorage.getItem("username") || "User";
        document.getElementById("welcomeUser").textContent = `Welcome, ${username}`;
    }
});

const todoList = document.getElementById("todoList");
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskCounter = document.getElementById("taskCounter");
const alertBox = document.getElementById("alertBox");
const loadingSpinner = document.getElementById("loadingSpinner");

// Logout button
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("loggedIn");
    window.location.replace("index.html");
});

const API_URL = "https://jsonplaceholder.typicode.com/todos?_limit=5";

// Show alerts
function showAlert(message, type = "success") {
    const alert = document.createElement("div");
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alertBox.appendChild(alert);
    setTimeout(() => alert.remove(), 2000);
}

// Fetch tasks
async function fetchTodos() {
    try {
        loadingSpinner.style.display = "block";
        const response = await fetch(API_URL);
        const todos = await response.json();
        loadingSpinner.style.display = "none";

        if (todos.length === 0) {
            taskCounter.textContent = "No tasks found.";
        } else {
            todos.forEach(todo => addTaskToDOM(todo.id, todo.title, todo.completed));
            updateTaskCounter();
        }
    } catch (error) {
        loadingSpinner.style.display = "none";
        taskCounter.textContent = "Failed to load tasks!";
        console.error("Error fetching todos:", error);
    }
}

// Add task to DOM
function addTaskToDOM(id, taskText, isCompleted = false) {
    const li = document.createElement("li");
    li.className = "list-group-item";
    li.setAttribute("data-id", id);

    const span = document.createElement("span");
    span.textContent = taskText.length > 40 ? taskText.substring(0, 40) + "..." : taskText;
    if (isCompleted) span.classList.add("completed");

    const btnGroup = document.createElement("div");

    const completeBtn = document.createElement("button");
    completeBtn.className = "btn btn-success btn-sm me-2 px-2 py-0";
    completeBtn.textContent = "✔";
    completeBtn.onclick = async () => {
        const newStatus = !span.classList.contains("completed");
        await fetch(`https://jsonplaceholder.typicode.com/todos/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ completed: newStatus }),
            headers: { "Content-type": "application/json; charset=UTF-8" }
        });
        span.classList.toggle("completed");
        updateTaskCounter();
        showAlert(newStatus ? "Task completed!" : "Task marked pending!", "info");
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-danger btn-sm px-2 py-0";
    deleteBtn.textContent = "✖";
    deleteBtn.onclick = async () => {
        await fetch(`https://jsonplaceholder.typicode.com/todos/${id}`, { method: "DELETE" });
        li.remove();
        updateTaskCounter();
        showAlert("Task deleted!", "danger");
    };

    btnGroup.appendChild(completeBtn);
    btnGroup.appendChild(deleteBtn);
    li.appendChild(span);
    li.appendChild(btnGroup);
    todoList.appendChild(li);

    updateTaskCounter();
}

// Add new task
addTaskBtn.addEventListener("click", async () => {
    const taskText = taskInput.value.trim();
    if (!taskText) return showAlert("Enter a task!", "warning");

    const response = await fetch("https://jsonplaceholder.typicode.com/todos", {
        method: "POST",
        body: JSON.stringify({ title: taskText, completed: false, userId: 1 }),
        headers: { "Content-type": "application/json; charset=UTF-8" },
    });

    const newTask = await response.json();
    addTaskToDOM(newTask.id, newTask.title);
    taskInput.value = "";
    showAlert("Task added!");
});

// Update counter
function updateTaskCounter() {
    const totalTasks = todoList.querySelectorAll("li").length;
    const pendingTasks = todoList.querySelectorAll("li span:not(.completed)").length;
    taskCounter.textContent = `Pending: ${pendingTasks} | Total: ${totalTasks}`;
}

// Load tasks
fetchTodos();
