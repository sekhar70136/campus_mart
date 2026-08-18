import React, { useState, useEffect } from 'react';
import Button from './Button.jsx';
import Input from './Input.jsx';

const CATEGORIES = [
  'Books',
  'Lab Coats',
  'Drafter',
  'Scientific Calculator',
  'Electronics',
  'Hostel Essentials',
  'Bicycle',
  'Furniture',
  'Others',
];

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];

/**
 * Reusable Filter Sidebar component.
 */
const FilterSidebar = ({
  initialFilters = {},
  onApplyFilters,
  onClearFilters,
}) => {
  const [college, setCollege] = useState(initialFilters.college || '');
  const [category, setCategory] = useState(initialFilters.category || '');
  const [condition, setCondition] = useState(initialFilters.condition || '');
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice || '');

  // Synchronize state when filters change externally
  useEffect(() => {
    setCollege(initialFilters.college || '');
    setCategory(initialFilters.category || '');
    setCondition(initialFilters.condition || '');
    setMinPrice(initialFilters.minPrice || '');
    setMaxPrice(initialFilters.maxPrice || '');
  }, [initialFilters]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onApplyFilters({
      college,
      category,
      condition,
      minPrice: minPrice ? Number(minPrice) : '',
      maxPrice: maxPrice ? Number(maxPrice) : '',
    });
  };

  const handleClear = () => {
    setCollege('');
    setCategory('');
    setCondition('');
    setMinPrice('');
    setMaxPrice('');
    onClearFilters();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-lg p-6 space-y-6 w-full flex-shrink-0"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <h3 className="font-bold text-base text-slate-800">Filters</h3>
        <button
          type="button"
          onClick={handleClear}
          className="text-xs font-bold text-slate-500 hover:text-brand-500 transition duration-150"
        >
          Clear All
        </button>
      </div>

      {/* College Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
          Filter by College
        </label>
        <select
          value={college}
          onChange={(e) => setCollege(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition"
        >
           <option value="">My Registered College (Default)</option>
           <option value="all">All Colleges / Locations</option>
           <option value="JNTU Kakinada">JNTU Kakinada</option>
           <option value="JNTU Anantapur">JNTU Anantapur</option>
           <option value="JNTU Vizianagaram">JNTU Vizianagaram</option>
           <option value="SRKR">SRKR</option>
           <option value="PR Siddhartha">PR Siddhartha</option>
           <option value="Krishna Institute of Technology">Krishna Institute of Technology</option>
           <option value="RVR JC">RVR JC</option>
           <option value="GMRIT">GMRIT</option>
           <option value="ANITS">ANITS</option>
           <option value="GRIET">GRIET</option>
           <option value="MVGR">MVGR</option>
           <option value="VIIT">VIIT</option>
        </select>
      </div>

      {/* Category Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
          Category
        </label>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
          {CATEGORIES.map((cat) => (
            <label key={cat} className="flex items-center space-x-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="radio"
                name="category"
                checked={category === cat}
                onChange={() => setCategory(cat)}
                className="w-4 h-4 text-brand-500 border-slate-300 focus:ring-brand-500 focus:ring-offset-0 focus:ring-0"
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Condition Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
          Condition
        </label>
        <div className="space-y-2">
          {CONDITIONS.map((cond) => (
            <label key={cond} className="flex items-center space-x-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="radio"
                name="condition"
                checked={condition === cond}
                onChange={() => setCondition(cond)}
                className="w-4 h-4 text-brand-500 border-slate-300 focus:ring-brand-500 focus:ring-offset-0 focus:ring-0"
              />
              <span>{cond}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">
          Price Range (INR)
        </label>
        <div className="flex items-center space-x-2">
          <Input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="text-xs"
          />
          <span className="text-slate-400 font-bold">-</span>
          <Input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="text-xs"
          />
        </div>
      </div>

      {/* Submit Button */}
      <Button type="submit" variant="primary" className="w-full">
        Apply Filters
      </Button>
    </form>
  );
};

export default FilterSidebar;
