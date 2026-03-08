import { useState, useEffect } from 'react';

const SearchBar = ({ value, onChange, placeholder = 'Search products...' }) => {
  const [local, setLocal] = useState(value || '');

  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(local);
    }, 400);
    return () => clearTimeout(timer);
  }, [local]);

  return (
    <div className="search-bar">
      <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={local}
        onChange={(e) => setLocal(e.target.value)}
      />
      {local && (
        <button className="search-clear" onClick={() => { setLocal(''); onChange(''); }}>
          &times;
        </button>
      )}
    </div>
  );
};

export default SearchBar;
