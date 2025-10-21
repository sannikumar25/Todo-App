import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { IoClose } from "react-icons/io5";
import { MdOutlineDone } from "react-icons/md";
import { FaTrash, FaEdit } from "react-icons/fa";
import { BsCheckCircle, BsCircle } from "react-icons/bs";
import { gsap } from "gsap";

function App() {
  const [newTodo, setNewTodo] = useState("");
  const [todos, setTodos] = useState([]);
  const [editingTodo, setEditingTodo] = useState(null);
  const [editedText, setEditedText] = useState("");
  const listRef = useRef(null);

  // Fetch Todos
  const getData = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/todos");
      setTodos(response.data);
    } catch (error) {
      console.log("Error fetching todos", error);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // GSAP Animation: fade in todo items
  useEffect(() => {
    if (listRef.current) {
      gsap.from(listRef.current.children, {
        opacity: 0,
        y: 20,
        stagger: 0.1,
        duration: 0.5,
        ease: "power2.out",
      });
    }
  }, [todos]);

  const addTodo = async (e) => {
  e.preventDefault();
  if (!newTodo.trim()) return;

  try {
    const response = await axios.post("http://localhost:5000/api/todos", {
      text: newTodo,
    });

    // Add new todo to the top
    setTodos((prevTodos) => [response.data, ...prevTodos]);
    setNewTodo("");

    
  } catch (error) {
    console.log("Error adding todo", error);
  }
};


  // Delete Todo
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/todos/${id}`);
      setTodos((prevTodos) => prevTodos.filter((todo) => todo._id !== id));
    } catch (error) {
      console.log("Error deleting todo", error);
    }
  };

  // Start Editing
  const startEditing = (index, todo) => {
    setEditingTodo(index);
    setEditedText(todo.text);
  };

  // Save Edited Todo
  const saveEdit = async (id) => {
    try {
      const response = await axios.patch(`http://localhost:5000/api/todos/${id}`, {
        text: editedText,
      });

      setTodos((prevTodos) =>
        prevTodos.map((todo) =>
          todo._id === id ? { ...todo, text: response.data.text } : todo
        )
      );

      setEditingTodo(null);
      setEditedText("");
    } catch (error) {
      console.log("Error updating todo", error);
    }
  };

  // Toggle Complete
  const toggleComplete = async (id) => {
    try {
      const todo = todos.find((t) => t._id === id);
      const response = await axios.patch(`http://localhost:5000/api/todos/${id}`, {
        completed: !todo.completed,
      });

      setTodos((prevTodos) =>
        prevTodos.map((todo) =>
          todo._id === id ? { ...todo, completed: response.data.completed } : todo
        )
      );
    } catch (error) {
      console.log("Error toggling complete", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 via-pink-200 to-indigo-200 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <h1 className="text-5xl font-bold text-white mb-8 text-center drop-shadow-lg">
          Todo List
        </h1>

        {/* Add Todo Form */}
        <form
          onSubmit={addTodo}
          className="flex items-center gap-2 p-4 rounded-xl bg-white/20 backdrop-blur-md shadow-lg border border-white/30 mb-6"
        >
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 px-4 py-2 rounded-lg outline-none text-gray-800 placeholder-gray-400 bg-white/50 backdrop-blur-sm"
            required
          />
          <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-lg font-semibold shadow-lg">
            Add
          </button>
        </form>

        {/* Todos List */}
        <ul ref={listRef} className="space-y-4 relative z-10">
  {todos
    .slice() // create a copy so original state isn't mutated
    .sort((a, b) => a.completed - b.completed) // incomplete first, completed last
    .map((todo, index) => (
      <li
        key={todo._id || index}
        className={`flex justify-between items-center p-4 rounded-xl bg-white/20 backdrop-blur-md shadow-lg border border-white/30 transition-transform duration-300 hover:scale-105 ${
          todo.completed ? "text-green-700" : "text-gray-800"
        }`}
      >
        {editingTodo === index ? (
          <div className="flex items-center gap-2 w-full">
            <input
              type="text"
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="flex-1 p-2 rounded-lg outline-none bg-white/50 backdrop-blur-sm text-gray-800"
            />
            <div className="flex gap-2">
              <button
                className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600"
                onClick={() => saveEdit(todo._id)}
              >
                <MdOutlineDone size={20} />
              </button>
              <button
                className="px-3 py-1 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
                onClick={() => setEditingTodo(null)}
              >
                <IoClose size={20} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-between items-center w-full">
            <button onClick={() => toggleComplete(todo._id)} className="mr-3">
              {todo.completed ? <BsCheckCircle size={22} /> : <BsCircle size={22} />}
            </button>
            <span className={`flex-1 ${todo.completed ? "line-through text-gray-400" : ""}`}>
              {todo.text}
            </span>
            <div className="flex gap-2">
              <button onClick={() => startEditing(index, todo)} className="text-blue-400 hover:text-blue-600">
                <FaEdit size={20} />
              </button>
              <button onClick={() => deleteTodo(todo._id)} className="text-red-400 hover:text-red-600">
                <FaTrash size={20} />
              </button>
            </div>
          </div>
        )}
      </li>
    ))}
</ul>

      </div>
    </div>
  );
}

export default App;
