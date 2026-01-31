
const { getDb } = require('../config/db');
const { ObjectId } = require('mongodb');

exports.createTask = async (req, res) => {
    try {
        const db = getDb();
        const { title, description, priority, deadline, category } = req.body;

        const newTask = {
            title,
            description,
            priority: priority || 'medium', // Default to medium
            deadline: deadline ? new Date(deadline) : null,
            category: category || 'General',
            status: 'pending',
            userId: req.user.id, // Linked to authenticated user
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await db.collection('tasks').insertOne(newTask);
        // Return the inserted document with its new ID
        res.status(201).json({ _id: result.insertedId, ...newTask });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getTasks = async (req, res) => {
    try {
        const db = getDb();
        // Requirement: "Retrieve all tasks created by the logged-in user"
        const tasks = await db.collection('tasks').find({ userId: req.user.id }).toArray();
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getTaskById = async (req, res) => {
    try {
        const db = getDb();
        const { id } = req.params;

        if (!ObjectId.isValid(id)) {
            return res.status(400).json({ error: 'Invalid Task ID format' });
        }

        const task = await db.collection('tasks').findOne({ _id: new ObjectId(id) });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json(task);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const db = getDb();
        const { id } = req.params;
        const { status, title, description } = req.body;

        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid Task ID' });

        const task = await db.collection('tasks').findOne({ _id: new ObjectId(id) });
        if (!task) return res.status(404).json({ error: 'Task not found' });

        // Authorization: Owner or Admin
        if (task.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to update this task' });
        }

        const updates = { updatedAt: new Date() };
        if (status) updates.status = status;
        if (title) updates.title = title;
        if (description) updates.description = description;
        if (priority) updates.priority = priority;
        if (deadline) updates.deadline = new Date(deadline);
        if (category) updates.category = category;

        await db.collection('tasks').updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );

        res.json({ message: 'Task updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const db = getDb();
        const { id } = req.params;

        if (!ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid Task ID' });

        const task = await db.collection('tasks').findOne({ _id: new ObjectId(id) });
        if (!task) return res.status(404).json({ error: 'Task not found' });

        // Authorization: Owner or Admin
        if (task.userId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to delete this task' });
        }

        await db.collection('tasks').deleteOne({ _id: new ObjectId(id) });
        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};
