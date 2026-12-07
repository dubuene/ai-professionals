import { useEffect, useState } from 'react';
import { getAllRecords } from '../services/recordsService';

export default function PublicListingPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  if (loading) return <div>Loading records...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="public-listing">
      <h1>Records</h1>
      <div className="records-grid">
        {records.length === 0 ? (
          <p>No records found.</p>
        ) : (
          records.map((record) => (
            <div key={record.id} className="record-card">
              {record.imageURL && (
                <img src={record.imageURL} alt={record.name} />
              )}
              <h3>{record.name}</h3>
              {record.description && <p>{record.description}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
