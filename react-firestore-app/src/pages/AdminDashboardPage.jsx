import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import {
  createRecord,
  getAllRecords,
  updateRecord,
  deleteRecord,
} from '../services/recordsService';

export default function AdminDashboardPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Fetch records on mount
  useEffect(() => {
    async function fetchRecords() {
      try {
        const data = await getAllRecords();
        setRecords(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchRecords();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    try {
      const imageFile = fileInputRef.current?.files[0];

      if (editingId) {
        await updateRecord(editingId, formData, imageFile);
      } else {
        await createRecord(formData, imageFile);
      }

      // Reset form and file input
      setFormData({ name: '', description: '' });
      setEditingId(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Refresh records
      const data = await getAllRecords();
      setRecords(data);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEdit(record) {
    setFormData({ name: record.name, description: record.description });
    setEditingId(record.id);
  }

  function handleCancel() {
    setFormData({ name: '', description: '' });
    setEditingId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleDelete(id) {
    if (confirm('Are you sure you want to delete this record?')) {
      try {
        await deleteRecord(id);
        const data = await getAllRecords();
        setRecords(data);
      } catch (err) {
        setError(err.message);
      }
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit} className="admin-form">
        <h2>{editingId ? 'Edit Record' : 'Create New Record'}</h2>

        <div className="form-group">
          <label htmlFor="name">Name:</label>
          <input
            id="name"
            type="text"
            value={formData.name}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description:</label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
        </div>

        <div className="form-group">
          <label htmlFor="image">Image:</label>
          <input
            ref={fileInputRef}
            id="image"
            type="file"
            accept="image/*"
          />
        </div>

        <div className="form-actions">
          <button type="submit">
            {editingId ? 'Update' : 'Create'}
          </button>
          {editingId && (
            <button type="button" onClick={handleCancel} className="cancel-btn">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="records-section">
        <h2>Records</h2>
        {records.length === 0 ? (
          <p>No records yet.</p>
        ) : (
          <div className="records-table">
            {records.map((record) => (
              <div key={record.id} className="record-row">
                {record.imageURL && (
                  <img src={record.imageURL} alt={record.name} />
                )}
                <div className="record-info">
                  <h3>{record.name}</h3>
                  {record.description && <p>{record.description}</p>}
                </div>
                <div className="record-actions">
                  <button
                    onClick={() => handleEdit(record)}
                    className="edit-btn"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(record.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
