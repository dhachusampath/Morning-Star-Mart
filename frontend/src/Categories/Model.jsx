import React, { useState, useEffect } from "react";
import { FiFilter } from "react-icons/fi";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import "./Model.css";

const Model = ({ onFilterChange }) => {
  const [availabilityOpen, setAvailabilityOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(window.innerWidth > 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(15000);
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const isNowMobile = window.innerWidth <= 768;
      setIsMobile(isNowMobile);
      setDrawerOpen(!isNowMobile);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const noProducts = minPrice === 0 && maxPrice === 0;
    onFilterChange({
      minPrice,
      maxPrice,
      inStockOnly,
      noProducts,
    });
  }, [minPrice, maxPrice, inStockOnly]);

  const handleMinPriceChange = (e) => {
    const value = parseInt(e.target.value) || 0;
    setMinPrice(value);
  };

  const handleMaxPriceChange = (e) => {
    const value = parseInt(e.target.value) || 0;
    setMaxPrice(value);
  };

  const handleSliderChange = (e) => {
    setMaxPrice(parseInt(e.target.value));
  };

  const handleInStockChange = (e) => {
    setInStockOnly(e.target.checked);
  };

  return (
    <>
      {isMobile && !drawerOpen && (
        <button className="hamburger" onClick={() => setDrawerOpen(true)}>
          <FiFilter size={20} className="fi" />
        </button>
      )}

      {isMobile && drawerOpen && (
        <div className="overlay" onClick={() => setDrawerOpen(false)} />
      )}

      <div className="sticky-wrapper">
        <div
          className={`model drawer ${drawerOpen ? "open" : ""}`}
          onClick={(e) => e.stopPropagation()}
        >
          {isMobile && drawerOpen && (
            <button className="close-btn" onClick={() => setDrawerOpen(false)}>
              ×
            </button>
          )}

          <div className="p-3">
            <h1 className="h1">Skin & Hair</h1>
            <p className="p">7 products</p>

            <div className="section">
              <div
                className="section-header"
                onClick={() => setAvailabilityOpen(!availabilityOpen)}
              >
                <span className="a">AVAILABILITY</span>
                <span>
                  {availabilityOpen ? (
                    <FiChevronUp className="dropdown-icon" />
                  ) : (
                    <FiChevronDown className="dropdown-icon" />
                  )}
                </span>
              </div>
              {availabilityOpen && (
                <div className="checkboxes">
                  <label className="check-1">
                    <input
                      type="checkbox"
                      className="c"
                      checked={inStockOnly}
                      onChange={handleInStockChange}
                    />
                    <p className="par">In stock (2)</p>
                  </label>
                </div>
              )}
            </div>

            <div className="section">
              <div
                className="section-header"
                onClick={() => setPriceOpen(!priceOpen)}
              >
                <span className="sp">PRICE</span>
                <span>
                  {priceOpen ? (
                    <FiChevronUp className="dropdown-icon" />
                  ) : (
                    <FiChevronDown className="dropdown-icon" />
                  )}
                </span>
              </div>
              {priceOpen && (
                <div className="price-range">
                  <div className="inputs">
                    <h3 className="h6">From </h3>
                    <input
                      type="number"
                      min={0}
                      value={minPrice}
                      onChange={handleMinPriceChange}
                      className="inp"
                    />
                    <span className="bar">—</span>
                    <h3 className="he">To</h3>
                    <input
                      type="number"
                      min={0}
                      max={15000}
                      value={maxPrice}
                      onChange={handleMaxPriceChange}
                      className="inp"
                    />
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15000"
                    value={maxPrice}
                    onChange={handleSliderChange}
                    className="size"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="select-2">
        <h1 className="h4">Filter</h1>
        <select className="dropdown">
          <option value="">Products</option>
          <option value="value">Value</option>
          <option value="az">A-Z category</option>
          <option value="bestselling">Best Selling</option>
          <option value="highlow">Price high to low</option>
          <option value="lowhigh">Price low to high</option>
          <option value="alpha">Alphabetical sort</option>
        </select>
      </div>
    </>
  );
};

export default Model;
