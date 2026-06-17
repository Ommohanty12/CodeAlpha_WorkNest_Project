import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import io from 'socket.io-client';

const BoardContext = createContext();

export const useBoard = () => useContext(BoardContext);

export const BoardProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [boards, setBoards] = useState([]);
  const [activeBoard, setActiveBoard] = useState(null);
  const [activeBoardTasks, setActiveBoardTasks] = useState([]);
  const [boardsLoading, setBoardsLoading] = useState(false);
  const [activeBoardLoading, setActiveBoardLoading] = useState(false);
  
  const socketRef = useRef(null);
  const API_URL = 'http://localhost:5000/api';
  const SOCKET_URL = 'http://localhost:5000';

  // Initialize Socket.io connection
  useEffect(() => {
    if (token && user) {
      socketRef.current = io(SOCKET_URL);

      socketRef.current.on('connect', () => {
        console.log('Connected to real-time sync server');
      });

      socketRef.current.on('refreshBoard', () => {
        console.log('Real-time notification: refreshing active board');
        if (activeBoard) {
          silentRefreshBoard(activeBoard._id);
        }
      });

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
        }
      };
    }
  }, [token, user, activeBoard?._id]);

  // Sync socket rooms when active board changes
  useEffect(() => {
    if (socketRef.current && activeBoard) {
      const boardId = activeBoard._id;
      socketRef.current.emit('joinBoard', boardId);

      return () => {
        socketRef.current.emit('leaveBoard', boardId);
      };
    }
  }, [activeBoard?._id]);

  // Helper to notify other clients via socket
  const emitBoardUpdate = () => {
    if (socketRef.current && activeBoard) {
      socketRef.current.emit('boardUpdated', activeBoard._id);
    }
  };

  // Get Headers
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  });

  // Fetch all boards user has access to
  const fetchBoards = async () => {
    if (!token) return;
    setBoardsLoading(true);
    try {
      const res = await fetch(`${API_URL}/boards`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setBoards = setBoards(data.data);
      }
    } catch (err) {
      console.error('Error fetching boards:', err);
    } finally {
      setBoardsLoading(false);
    }
  };

  // Fixed setter logic (handling possible state naming clash)
  const setBoardsList = (data) => {
    setBoards(data);
  };

  // Fetch all boards helper (cleaner)
  const loadBoards = async () => {
    if (!token) return;
    setBoardsLoading(true);
    try {
      const res = await fetch(`${API_URL}/boards`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setBoardsList(data.data);
      }
    } catch (err) {
      console.error('Error fetching boards:', err);
    } finally {
      setBoardsLoading(false);
    }
  };

  // Fetch Board Details (including its tasks)
  const fetchBoardDetails = async (boardId) => {
    if (!token) return;
    setActiveBoardLoading(true);
    try {
      const res = await fetch(`${API_URL}/boards/${boardId}`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setActiveBoard(data.data.board);
        setActiveBoardTasks(data.data.tasks);
      }
    } catch (err) {
      console.error('Error fetching board details:', err);
    } finally {
      setActiveBoardLoading(false);
    }
  };

  // Silent refresh of active board details for Socket.io syncing (no loaders)
  const silentRefreshBoard = async (boardId) => {
    if (!token || !boardId) return;
    try {
      const res = await fetch(`${API_URL}/boards/${boardId}`, {
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setActiveBoard(data.data.board);
        setActiveBoardTasks(data.data.tasks);
      }
    } catch (err) {
      console.error('Error in silent board refresh:', err);
    }
  };

  // Create Board
  const createBoard = async (boardData) => {
    try {
      const res = await fetch(`${API_URL}/boards`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(boardData),
      });
      const data = await res.json();
      if (data.success) {
        setBoards((prev) => [data.data, ...prev]);
        return { success: true, data: data.data };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Failed to create board' };
    }
  };

  // Delete Board
  const deleteBoard = async (boardId) => {
    try {
      const res = await fetch(`${API_URL}/boards/${boardId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setBoards((prev) => prev.filter((b) => b._id !== boardId));
        if (activeBoard && activeBoard._id === boardId) {
          setActiveBoard(null);
          setActiveBoardTasks([]);
        }
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Failed to delete board' };
    }
  };

  // Create Task
  const createTask = async (taskData) => {
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          boardId: activeBoard._id,
          ...taskData,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveBoardTasks((prev) => [data.data, ...prev]);
        emitBoardUpdate();
        return { success: true, data: data.data };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Failed to create task' };
    }
  };

  // Update Task (including dragging status update)
  const updateTask = async (taskId, taskData) => {
    // Optimistic UI updates for dragging to keep interactions snappy
    const previousTasks = [...activeBoardTasks];
    if (taskData.status && !taskData.title) {
      setActiveBoardTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: taskData.status } : t))
      );
    }

    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(taskData),
      });
      const data = await res.json();
      if (data.success) {
        setActiveBoardTasks((prev) =>
          prev.map((t) => (t._id === taskId ? data.data : t))
        );
        emitBoardUpdate();
        return { success: true, data: data.data };
      } else {
        // Rollback on error
        setActiveBoardTasks(previousTasks);
        return { success: false, message: data.message };
      }
    } catch (err) {
      setActiveBoardTasks(previousTasks);
      return { success: false, message: 'Failed to update task' };
    }
  };

  // Delete Task
  const deleteTask = async (taskId) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setActiveBoardTasks((prev) => prev.filter((t) => t._id !== taskId));
        emitBoardUpdate();
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Failed to delete task' };
    }
  };

  // Add Comment to Task
  const addComment = async (taskId, text) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveBoardTasks((prev) =>
          prev.map((t) => (t._id === taskId ? data.data : t))
        );
        emitBoardUpdate();
        return { success: true, data: data.data };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Failed to add comment' };
    }
  };

  // Delete Comment from Task
  const deleteComment = async (taskId, commentId) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}/comments/${commentId}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      const data = await res.json();
      if (data.success) {
        setActiveBoardTasks((prev) =>
          prev.map((t) => (t._id === taskId ? data.data : t))
        );
        emitBoardUpdate();
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: 'Failed to delete comment' };
    }
  };

  return (
    <BoardContext.Provider
      value={{
        boards,
        activeBoard,
        activeBoardTasks,
        boardsLoading,
        activeBoardLoading,
        fetchBoards: loadBoards,
        fetchBoardDetails,
        createBoard,
        deleteBoard,
        createTask,
        updateTask,
        deleteTask,
        addComment,
        deleteComment,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};
