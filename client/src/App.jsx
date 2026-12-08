import { useEffect, useState } from 'react';
import { listTodos, createTodo, updateTodo, deleteTodo } from './api.js';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  // Runs an API call and shows a message if it fails
  const run = async (action) => {
    try {
      setError('');
      await action();
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    run(async () => setTodos(await listTodos()));
  }, []);

  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const todo = await createTodo(title);
      setTodos((list) => [todo, ...list]);
      setTitle('');
    });
  };

  const toggle = (todo) =>
    run(async () => {
      const saved = await updateTodo(todo._id, { completed: !todo.completed });
      setTodos((list) => list.map((t) => (t._id === saved._id ? saved : t)));
    });

  const remove = (id) =>
    run(async () => {
      await deleteTodo(id);
      setTodos((list) => list.filter((t) => t._id !== id));
    });

  return (
    <main>
      <h1>To-Do List</h1>
      <form onSubmit={add}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          aria-label="New task"
          maxLength={200}
        />
        <button type="submit">Add</button>
      </form>
      {error && <p className="error">{error}</p>}
      <ul>
        {todos.map((todo) => (
          <li key={todo._id}>
            <label className={todo.completed ? 'done' : ''}>
              <input type="checkbox" checked={todo.completed} onChange={() => toggle(todo)} />
              {todo.title}
            </label>
            <button onClick={() => remove(todo._id)}>Delete</button>
          </li>
        ))}
      </ul>
      <p>{todos.filter((t) => !t.completed).length} task(s) left</p>
    </main>
  );
}
