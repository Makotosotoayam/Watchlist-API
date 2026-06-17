import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';
import './WatchlistTracker.css';

const WatchlistTracker = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    genre: '',
    status: 'want_to_watch',
    rating: '',
    notes: '',
  });
  const [editingId, setEditingId] = useState(null);

  // Fetch all movies
  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/movies');
      setMovies(response.data.data || response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch movies: ' + (err.response?.data?.message || err.message));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add or update movie
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Please enter a movie title');
      return;
    }

    try {
      setLoading(true);
      if (editingId) {
        // Update existing movie
        await apiClient.put(`/movies/${editingId}`, formData);
        setEditingId(null);
      } else {
        // Create new movie
        await apiClient.post('/movies', formData);
      }
      
      // Reset form and fetch updated list
      setFormData({
        title: '',
        genre: '',
        status: 'want_to_watch',
        rating: '',
        notes: '',
      });
      await fetchMovies();
      setError('');
    } catch (err) {
      setError('Failed to save movie: ' + (err.response?.data?.message || err.message));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Edit movie
  const handleEdit = (movie) => {
    setFormData({
      title: movie.title,
      genre: movie.genre || '',
      status: movie.status || 'want_to_watch',
      rating: movie.rating || '',
      notes: movie.notes || '',
    });
    setEditingId(movie.id);
  };

  // Delete movie
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        setLoading(true);
        await apiClient.delete(`/movies/${id}`);
        await fetchMovies();
        setError('');
      } catch (err) {
        setError('Failed to delete movie: ' + (err.response?.data?.message || err.message));
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      title: '',
      genre: '',
      status: 'want_to_watch',
      rating: '',
      notes: '',
    });
    setEditingId(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'watched':
        return '#4CAF50';
      case 'watching':
        return '#FF9800';
      case 'want_to_watch':
        return '#2196F3';
      default:
        return '#999';
    }
  };

  return (
    <div className="watchlist-container">
      <header className="header">
        <h1> Movie Watchlist Tracker</h1>
        <p> simpan daftar film yang ingin kamu tonton ,sedang menonton atau sudah ditonton! </p>
      </header>

      {error && <div className="error-message">{error}</div>}

      <div className="form-section">
        <h2>{editingId ? 'Edit Film' : 'Tambah Film Baru'}</h2>
        <form onSubmit={handleSubmit} className="movie-form">
          <input
            type="text"
            name="title"
            placeholder="Judul Film"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
          
          <input
            type="text"
            name="genre"
            placeholder="Genre (e.g., Action, Comedy, Horror, etc.)"
            value={formData.genre}
            onChange={handleInputChange}
          />

          <select
            name="status"
            value={formData.status}
            onChange={handleInputChange}
          >
            <option value="want_to_watch">Ingin Menonton</option>
            <option value="watching">Sedang Menonton</option>
            <option value="watched">Sudah Ditonton</option>
          </select>

          <input
            type="number"
            name="rating"
            placeholder="Rating (1-10)"
            min="1"
            max="10"
            step="0.5"
            value={formData.rating}
            onChange={handleInputChange}
          />

          <textarea
            name="notes"
            placeholder="Tambahkan catatan atau pikiran tentang film ini"
            value={formData.notes}
            onChange={handleInputChange}
            rows="3"
          />

          <div className="form-buttons">
            <button type="submit" disabled={loading}>
              {loading ? 'Saving...' : editingId ? 'Update Film' : 'Add Film'}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} className="cancel-btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="movies-section">
        <h2>Your Watchlist ({movies.length})</h2>
        {loading && !editingId && <p className="loading">Loading movies...</p>}
        
        {movies.length === 0 && !loading ? (
          <p className="no-movies">No movies in your watchlist yet. Add one to get started!</p>
        ) : (
          <div className="movies-grid">
            {movies.map(movie => (
              <div key={movie.id} className="movie-card">
                <div className="movie-status" style={{ backgroundColor: getStatusColor(movie.status) }}>
                  {movie.status.replace(/_/g, ' ').toUpperCase()}
                </div>
                
                <h3>{movie.title}</h3>
                
                {movie.genre && <p className="genre"><strong>Genre:</strong> {movie.genre}</p>}
                
                {movie.rating && (
                  <p className="rating">
                    <strong>Rating:</strong> <span className="rating-value">{movie.rating}/10</span>
                  </p>
                )}
                
                {movie.notes && <p className="notes"><strong>Notes:</strong> {movie.notes}</p>}
                
                <div className="movie-actions">
                  <button onClick={() => handleEdit(movie)} className="edit-btn">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(movie.id)} className="delete-btn">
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
};

export default WatchlistTracker;
