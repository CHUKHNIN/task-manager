import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import {
  Container, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Select, MenuItem,
  Dialog, DialogTitle, DialogContent, TextField, DialogActions,
  FormControl, InputLabel, Alert
} from '@mui/material';

const API = 'http://localhost:5000';

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [error, setError] = useState('');
  const { token } = useAuth();

  const [form, setForm] = useState({
    title: '', description: '', status: 'To Do', priority: 'Medium', assigned_to: ''
  });

  const authHeaders = () => ({ Authorization: `Bearer ${token}` });

  const fetchTasks = useCallback(async () => {
    if (!token) return;
    try {
      const params = filterStatus ? { status: filterStatus } : {};
      const r = await axios.get(`${API}/api/tasks`, { params, headers: authHeaders() });
      setTasks(r.data);
      setError('');
    } catch (err) {
      console.error('Fetch tasks error:', err.response?.status, err.response?.data);
      setError('Ошибка загрузки задач');
    }
  }, [filterStatus, token]);

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    try {
      const r = await axios.get(`${API}/api/users`, { headers: authHeaders() });
      setUsers(r.data);
    } catch (err) {
      console.error('Fetch users error:', err.response?.status);
    }
  }, [token]);

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, [fetchTasks, fetchUsers]);

  const openForm = (task = null) => {
    if (task) {
      setEditTask(task);
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'To Do',
        priority: task.priority || 'Medium',
        assigned_to: task.assigned_to || ''
      });
    } else {
      setEditTask(null);
      setForm({ title: '', description: '', status: 'To Do', priority: 'Medium', assigned_to: '' });
    }
    setOpen(true);
  };

  const handleSubmit = async () => {
    const data = { ...form };
    if (!data.assigned_to || data.assigned_to === '') {
      delete data.assigned_to;
    } else {
      data.assigned_to = parseInt(data.assigned_to);
    }
    
    try {
      if (editTask) {
        await axios.put(`${API}/api/tasks/${editTask.id}`, data, { headers: authHeaders() });
      } else {
        await axios.post(`${API}/api/tasks`, data, { headers: authHeaders() });
      }
      setOpen(false);
      fetchTasks();
    } catch (err) {
      console.error('Save task error:', err.response?.status, err.response?.data);
      setError('Ошибка сохранения задачи');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Удалить задачу?')) {
      try {
        await axios.delete(`${API}/api/tasks/${id}`, { headers: authHeaders() });
        fetchTasks();
      } catch (err) {
        setError('Ошибка удаления');
      }
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await axios.put(`${API}/api/tasks/${id}`, { status }, { headers: authHeaders() });
      fetchTasks();
    } catch (err) {
      setError('Ошибка обновления статуса');
    }
  };

  const statusLabels = {
    'To Do': 'К выполнению',
    'In Progress': 'В процессе',
    'Done': 'Готово'
  };

  const priorityLabels = {
    'Low': 'Низкий',
    'Medium': 'Средний',
    'High': 'Высокий'
  };

  return (
    <>
      <Navbar />
      <Container sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>Задачи</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <Button variant="contained" onClick={() => openForm()}>Создать задачу</Button>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Фильтр по статусу</InputLabel>
            <Select value={filterStatus} label="Фильтр по статусу" onChange={e => setFilterStatus(e.target.value)}>
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="To Do">К выполнению</MenuItem>
              <MenuItem value="In Progress">В процессе</MenuItem>
              <MenuItem value="Done">Готово</MenuItem>
            </Select>
          </FormControl>
        </div>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Название</TableCell>
                <TableCell>Описание</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell>Приоритет</TableCell>
                <TableCell>Исполнитель</TableCell>
                <TableCell>Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tasks.map(task => (
                <TableRow key={task.id}>
                  <TableCell>{task.title}</TableCell>
                  <TableCell>{task.description || '-'}</TableCell>
                  <TableCell>
                    <Select size="small" value={task.status} onChange={e => changeStatus(task.id, e.target.value)}>
                      <MenuItem value="To Do">К выполнению</MenuItem>
                      <MenuItem value="In Progress">В процессе</MenuItem>
                      <MenuItem value="Done">Готово</MenuItem>
                    </Select>
                  </TableCell>
                  <TableCell>{priorityLabels[task.priority] || task.priority}</TableCell>
                  <TableCell>{users.find(u => u.id === task.assigned_to)?.username || 'Не назначен'}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => openForm(task)}>Ред.</Button>
                    <Button size="small" color="error" onClick={() => handleDelete(task.id)}>Удалить</Button>
                  </TableCell>
                </TableRow>
              ))}
              {tasks.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    Нет задач. Создайте новую задачу!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>{editTask ? 'Редактировать задачу' : 'Создать задачу'}</DialogTitle>
          <DialogContent>
            <TextField fullWidth margin="normal" label="Название" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
            <TextField fullWidth margin="normal" label="Описание" multiline rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            <FormControl fullWidth margin="normal">
              <InputLabel>Статус</InputLabel>
              <Select value={form.status} label="Статус" onChange={e => setForm({...form, status: e.target.value})}>
                <MenuItem value="To Do">К выполнению</MenuItem>
                <MenuItem value="In Progress">В процессе</MenuItem>
                <MenuItem value="Done">Готово</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Приоритет</InputLabel>
              <Select value={form.priority} label="Приоритет" onChange={e => setForm({...form, priority: e.target.value})}>
                <MenuItem value="Low">Низкий</MenuItem>
                <MenuItem value="Medium">Средний</MenuItem>
                <MenuItem value="High">Высокий</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth margin="normal">
              <InputLabel>Назначить</InputLabel>
              <Select value={form.assigned_to} label="Назначить" onChange={e => setForm({...form, assigned_to: e.target.value})}>
                <MenuItem value="">Не назначен</MenuItem>
                {users.map(u => (
                  <MenuItem key={u.id} value={u.id}>{u.username}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Отмена</Button>
            <Button onClick={handleSubmit} variant="contained">{editTask ? 'Обновить' : 'Создать'}</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
}

export default Tasks;