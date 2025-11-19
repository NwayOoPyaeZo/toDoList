const { useState, useEffect } = React;

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [input, setInput] = useState("");

  // For editing
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask(e) {
    e.preventDefault();
    if (!input.trim()) return;

    setTasks(prev => [
      ...prev,
      { id: Date.now(), text: input.trim(), done: false }
    ]);
    setInput("");
  }

  function toggleTask(id) {
    setTasks(prev =>
      prev.map(t => t.id === id ? { ...t, done: !t.done } : t)
    );
  }

  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  function startEditing(task) {
    setEditingId(task.id);
    setEditingText(task.text);
  }

  function finishEditing() {
    if (!editingText.trim()) {
      setEditingId(null);
      return;
    }

    setTasks(prev =>
      prev.map(t =>
        t.id === editingId ? { ...t, text: editingText.trim() } : t
      )
    );

    setEditingId(null);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingText("");
  }

  return (
    React.createElement("div", { className: "app" },
      React.createElement("h1", null, "To-Do List"),

      React.createElement("form", { className: "todo-form", onSubmit: addTask },
        React.createElement("input", {
          value: input,
          onChange: e => setInput(e.target.value),
          placeholder: "Add a task...",
        }),
        React.createElement("button", { type: "submit" }, "Add")
      ),

      React.createElement("div", { className: "list" },
        tasks.map(task => {
          const isEditing = editingId === task.id;

          return React.createElement("div", {
            key: task.id,
            className: "item" + (task.done ? " completed" : "")
          },

            // Checkbox
            React.createElement("input", {
              type: "checkbox",
              checked: task.done,
              onChange: () => toggleTask(task.id)
            }),

            // Editing input
            isEditing
              ? React.createElement("input", {
                  autoFocus: true,
                  value: editingText,
                  onChange: e => setEditingText(e.target.value),
                  onBlur: finishEditing,
                  onKeyDown: e => {
                    if (e.key === "Enter") finishEditing();
                    if (e.key === "Escape") cancelEditing();
                  }
                })

              // Normal text (double click to edit)
              : React.createElement("span", {
                  onDoubleClick: () => startEditing(task)
                }, task.text),

            // Delete button
            React.createElement("button", {
              onClick: () => deleteTask(task.id)
            }, "Delete")
          );
        })
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  React.createElement(App)
);
