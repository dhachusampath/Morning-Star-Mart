// pages/BlogList.jsx
import React from "react";
import { Link } from "react-router-dom";
import "./blog.css";
import heroImg from "../../../Components/Product/banners.jpeg";

const BlogList = () => {
  return (
    <div className="blog-list-container">
      <h1 className="blog-main-heading">Morning Mart Blog</h1>
      <Link to="/omega-blog">
        <img src={heroImg} className="blog-list-thumb" />
      </Link>
      <div className="blog-item">
        <div className="blog-list-content">
          <h2 className="blog-list-title">
            <Link to="/omega-blog">
              Discover the Top Hidden Health Benefits of 3X Omega-3 Fish Oil
            </Link>
          </h2>

          <p className="blog-list-desc">
            When it comes to supplements that truly make a difference in your
            health, 3X Omega-3 Fish Oil stands out. Unlike standard fish oil,
            this triple-strength formula is packed with concentrated omega-3
            fatty acids, including EPA and DHA, giving your body maximum
            benefits in every dose.
          </p>
        </div>
      </div>

      <div className="divider-line"></div>
    </div>
  );
};

export default BlogList;
