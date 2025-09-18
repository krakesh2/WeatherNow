import React, { useState } from 'react';

export default function SearchBar({ onSearch, placeholder = 'City', disabled = false }) {
  const [value, setValue] = useState('');

  function submit(e) {
    e?.preventDefault();
    if (!value.trim()) return onSearch(value);
    onSearch(value.trim());
  }

  return (
    <form className="search" onSubmit={submit}>
      <div className="row">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
        />
        <button type="submit" disabled={disabled}>Get Weather</button>
      </div>
      <div className="quick row">
        <button type="button" onClick={() => { setValue('London'); onSearch('London'); }} disabled={disabled}>London</button>
        <button type="button" onClick={() => { setValue('New York'); onSearch('New York'); }} disabled={disabled}>New York</button>
        <button type="button" onClick={() => { setValue('Tokyo'); onSearch('Tokyo'); }} disabled={disabled}>Tokyo</button>
      </div>
    </form>
  );
}
