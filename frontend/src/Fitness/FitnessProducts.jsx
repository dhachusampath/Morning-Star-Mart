import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Fitness.css";
import all2 from "../assets/product-4.jpg";
import all3 from "../assets/product-9.jpg";
import all4 from "../assets/product-2.jpg";
const FitnessProducts = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const navigate = useNavigate();

  // Use the same categories as your Categories component
  const categories = [];

  // 3 products that match your actual categories
  const products = [
    {
      id: 1,
      name: "Fitness",
      category: "Fitness",
      image:
        "https://blubein.com/cdn/shop/collections/Fitness-Newbie.png?v=1756361975",
    },
    {
      id: 2,
      name: "Beauty",
      category: "Beauty",
      image: "https://blubein.com/cdn/shop/collections/4.png?v=1756361956",
    },
    {
      id: 3,
      name: "Health",
      category: "Health",
      image:
        "https://blubein.com/cdn/shop/collections/Fitness-Kits.png?v=1756361948",
    },
  ];

  const filteredProducts =
    activeCategory === "all"
      ? products
      : products.filter((product) => product.category === activeCategory);

  const handleCategoryClick = (categoryId) => {
    setActiveCategory(categoryId);
  };

  const handleViewAllProducts = () => {
    navigate("/categories", { state: { category: activeCategory } });
  };

  const handleProductClick = (productCategory) => {
    navigate("/categories", { state: { category: productCategory } });
  };

  return (
    <div className="fitness-products">
      <div className="trending-section">
        <h2>Trending Now</h2>
      </div>

      {/* Category Filter Buttons */}
      <div className="categories-filter">
        {categories.map((category) => (
          <button
            key={category.id}
            className={`category-btn ${
              activeCategory === category.id ? "active" : ""
            }`}
            onClick={() => handleCategoryClick(category.id)}
          >
            <h1> {category.name}</h1>
          </button>
        ))}
      </div>

      <div className="products-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-image">
              <img src={product.image} alt={product.name} />
            </div>
            <div className="product-info">
              <h3>{product.name}</h3>
              <button
                className="view-btn"
                onClick={() => handleProductClick(product.category)}
              >
                View Product
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* View All Products Button */}
      {activeCategory !== "all" && filteredProducts.length > 0 && (
        <div className="view-all-section">
          <button className="view-all-btn" onClick={handleViewAllProducts}>
            View All {categories.find((cat) => cat.id === activeCategory)?.name}{" "}
            Products
          </button>
        </div>
      )}
    </div>
  );
};

export default FitnessProducts;
