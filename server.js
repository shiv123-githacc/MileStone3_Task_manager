
// 1. Initialise Express
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 5000;

// 2. JSON Middleware
app.use(express.json());

// 3. Enable CORS
const corsOption = {
    origin: ["http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
};

app.use(cors(corsOption));

// 4. Connect to MongoDB Atlas
mongoose.connect("mongodb+srv://shivanisrajesh007_db_user:<db_password>@taskmanager.sb6lbvl.mongodb.net/Task_management")
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(err => console.log(err));

// 5. Create Task Schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    status: String,
    priority: String,
    dueDate: Date
}, {
    timestamps: true
});

// 6. Create Task Model
const Task = mongoose.model("Task", taskSchema, "task");

// 7. Health Check
app.get("/", (req, res) => {
    res.send("Task Management app is running successfully with MongoDB.");
});

// 8. Add Task
app.post("/task", async (req, res) => {
    try {
        const task = new Task(req.body);
        const result = await task.save();

        console.log(result);
        res.status(201).json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 9. Fetch All Tasks
app.get("/task", async (req, res) => {
    try {
        const output = await Task.find();
        res.json(output);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 10. Fetch Task by ID
app.get("/task/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.json(task);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 11. Delete Task by ID
app.delete("/task/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 12. PATCH Task by ID
app.patch("/task/:id", async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        console.log(updatedTask);

        res.status(200).json({
            message: "Task updated successfully",
            task: updatedTask
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 13. Get Tasks by Status
app.get("/tasksbyStatus", async (req, res) => {
    try {
        const status = req.query.status;

        if (!status) {
            return res.status(400).json({
                error: "Missing required query parameter: status"
            });
        }

        const result = await Task.find({ status: status });

        console.log("Filtered tasks:", result);
        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 14. Get Tasks by Priority
app.get("/tasksbyPriority", async (req, res) => {
    try {
        const priority = req.query.priority;

        if (!priority) {
            return res.status(400).json({
                error: "Missing required query parameter: priority"
            });
        }

        const result = await Task.find({ priority: priority });

        console.log("Filtered tasks:", result);
        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 15. Sort Tasks by Created Date
app.get("/tasksSort", async (req, res) => {
    try {
        let tasks;

        if (req.query.sort === "latest") {
            tasks = await Task.find().sort({ createdAt: -1 });
        }
        else if (req.query.sort === "oldest") {
            tasks = await Task.find().sort({ createdAt: 1 });
        }
        else {
            return res.status(400).json({
                error: "Use sort=latest or sort=oldest"
            });
        }

        res.json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 16. Count Total Tasks
app.get("/tasksStats", async (req, res) => {
    try {
        const output = await Task.countDocuments();
        res.json(output);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 17. Limit and Skip Tasks
app.get("/tasksLimit", async (req, res) => {
    try {
        const limit = Math.max(1, Number(req.query.limit) || 5);
        const skip = Math.max(0, Number(req.query.skip) || 0);

        const tasks = await Task.find()
            .skip(skip)
            .limit(limit);

        res.json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
