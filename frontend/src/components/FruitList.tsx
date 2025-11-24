import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { getAllFruits } from '../utils/api';
import type { Fruit } from '../utils/api';

// Define Season Filter type
type SeasonFilter = 'all' | 'true' | 'false';

// Map string filter state to boolean | undefined required by getAllFruits
const seasonMap: Record<SeasonFilter, boolean | undefined> = {
  'all': undefined,
  'true': true,
  'false': false,
};

const commonFruitColors = ['any', 'red', 'green', 'yellow', 'purple', 'orange', 'blue', 'brown', 'white'];

const FruitList: React.FC = () => {
  // State management for filters and search
  const [selectedColor, setSelectedColor] = useState('any');
  const [selectedSeason, setSelectedSeason] = useState<SeasonFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Function to prepare API parameters
  const fetchFn = () => getAllFruits({
    color: selectedColor === 'any' ? undefined : selectedColor,
    in_season: seasonMap[selectedSeason],
    name: searchTerm || undefined, // Add search term for name filter
  });

  // Fetch fruits using react-query
  const { data: fruits, isLoading, error, refetch } = useQuery<Array<Fruit>>({
    queryKey: ['fruits', selectedColor, selectedSeason, searchTerm],
    queryFn: fetchFn,
  });
  
  const handleColorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedColor(e.target.value);
  };

  const handleSeasonChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSeason(e.target.value as SeasonFilter);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };


  // UI implementation
  
  const FilterControls = (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '20px', padding: '10px', border: '1px solid #ccc', borderRadius: '5px' }}>
      
      {/* Search Filter */}
      <div>
        <label htmlFor="search-filter" style={{ marginRight: '10px' }}>Search by Name:</label>
        <input
          id="search-filter"
          type="text"
          value={searchTerm}
          onChange={handleSearchChange}
          placeholder="Enter fruit name..."
          style={{ padding: '5px', borderRadius: '3px', border: '1px solid #ccc' }}
        />
      </div>

      {/* Season Filter */}
      <div>
        <label htmlFor="season-filter" style={{ marginRight: '10px' }}>In Season:</label>
        <select
          id="season-filter"
          value={selectedSeason}
          onChange={handleSeasonChange}
          style={{ padding: '5px', borderRadius: '3px', border: '1px solid #ccc' }}
        >
          <option value="all">All</option>
          <option value="true">Yes (In Season)</option>
          <option value="false">No (Out of Season)</option>
        </select>
      </div>

      {/* Color Filter */}
      <div>
        <label htmlFor="color-filter" style={{ marginRight: '10px' }}>Color:</label>
        <select
          id="color-filter"
          value={selectedColor}
          onChange={handleColorChange}
          style={{ padding: '5px', borderRadius: '3px', border: '1px solid #ccc' }}
        >
          {commonFruitColors.map(color => (
            <option key={color} value={color}>
              {color.charAt(0).toUpperCase() + color.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <button onClick={() => refetch()} style={{ padding: '5px 10px', alignSelf: 'flex-end' }}>Refresh List</button>
    </div>
  );

  if (isLoading) {
    return <div>Loading fruits...</div>;
  }

  if (error) {
    return <div>An error occurred: {error instanceof Error ? error.message : 'Unknown error'}</div>;
  }
  
  const FruitGrid = (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
      gap: '20px',
      padding: '10px'
    }}>
      {fruits?.map((fruit) => {
        // Use the first color in the array for styling purposes.
        const displayColor = fruit.colors[0] || '#333';
        // Handle light colors for border visibility
        const borderColor = displayColor === 'white' || displayColor === 'brown' || displayColor === 'yellow' ? '#000' : displayColor;

        return (
          <div
            key={fruit.name}
            style={{
              border: `2px solid ${borderColor}`,
              padding: '15px',
              borderRadius: '10px',
              backgroundColor: fruit.in_season ? '#f0fff0' : '#fff0f0',
              boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
              textAlign: 'center'
            }}
          >
            <h3 style={{ margin: '0 0 10px 0', color: displayColor === 'white' ? '#333' : displayColor }}>{fruit.name}</h3>
            <p><strong>Colors:</strong> {fruit.colors.join(', ')}</p>
            <p><strong>Season:</strong> {fruit.in_season ? 'In Season ✅' : 'Out of Season ❌'}</p>
            <Link
              to="/edit/$fruitName"
              params={{ fruitName: fruit.name }}
              style={{ marginTop: '10px', display: 'inline-block', color: 'blue', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Edit
            </Link>
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Fruit Catalog</h1>
        <Link
            to="/edit/$fruitName"
            params={{ fruitName: 'new' }}
            style={{ padding: '10px 15px', backgroundColor: 'teal', color: 'white', borderRadius: '5px', textDecoration: 'none' }}
          >
            + Add New Fruit
          </Link>
      </div>
      {FilterControls}
      {fruits && fruits.length > 0 ? (
        FruitGrid
      ) : (
        <p>No fruits found matching the current filters.</p>
      )}
    </div>
  );
};

export default FruitList;
