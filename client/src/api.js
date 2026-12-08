async function request(path = '', options = {}) {
  const res = await fetch(`/api/todos${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}

export const listTodos = () => request();
export const createTodo = (title) =>
  request('', { method: 'POST', body: JSON.stringify({ title }) });
export const updateTodo = (id, changes) =>
  request(`/${id}`, { method: 'PUT', body: JSON.stringify(changes) });
export const deleteTodo = (id) => request(`/${id}`, { method: 'DELETE' });
