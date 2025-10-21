import express from "express";
import todoModel from "../models/todoModel.js";

const router = express.Router();

// ✅ Get all todos
router.get("/", async (req, res) => {
  try {
    const todos = await todoModel.find();
    res.json(todos);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error.message });
  }
});

// ✅ Add a new todo
router.post("/", async (req, res) => {
  const todo = new todoModel({
    text: req.body.text,
  });

  try {
    const newTodo = await todo.save();
    res.status(201).json(newTodo);
  } catch (error) {
    console.error(error.message);
    res.status(400).json({ message: error.message });
  }
});

// ✅ Update a todo
router.patch("/:id", async (req, res) => {
  try {
    const todo = await todoModel.findById(req.params.id); // <-- fixed
    if (!todo) return res.status(404).json({ message: "Todo not found" });

    if (req.body.text !== undefined) {
      todo.text = req.body.text;
    }
    if (req.body.completed !== undefined) {
      todo.completed = req.body.completed;
    }

    const updatedTodo = await todo.save();
    res.json(updatedTodo);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});



// ✅ Delete a todo
router.delete("/:id", async (req, res) => {
  try {
    await todoModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Todo deleted" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error.message });
  }
});

export default router;
