import React, { useState, useEffect } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import "./BannerSlider.css";

import ban1 from "./mobs.jpeg";
import ban2 from "./mobs-1.jpeg";
import ban3 from "./bans-1.jpeg";
import ban4 from "./banner-5.jpeg";
import ban5 from "./bans-2.jpeg";
import ban6 from "./mobs-2.jpeg";
const BannerSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Banner data
  const banners = [
    {
      id: 1,
      title: "Summer Collection",
      subtitle: "Up to 50% Off",
      description: "Discover our new summer arrivals",
      buttonText: "Shop Now",
      imageDesktop: ban4,
      imageMobile: ban1,
    },
    {
      id: 2,
      title: "New Arrivals",
      subtitle: "Fresh Styles Added Daily",
      description: "Be the first to shop our latest trends",
      buttonText: "Explore",
      imageDesktop: ban3,
      imageMobile: ban2,
    },
    {
      id: 3,
      title: "New Arrivals",
      subtitle: "Be the first to shop our latest trends",
      buttonText: "Explore",
      imageDesktop: ban5,
      imageMobile: ban6,
    },
  ];

  // Check for mobile view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto-play functionality
  useEffect(() => {
    const interval = setInterval(() => {
      goToNext();
    }, 5000);

    return () => clearInterval(interval);
  }, [currentSlide]);

  const goToPrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div className="ecom-banner__slider-container">
      <div
        className="ecom-banner__slider-wrapper"
        style={{
          transform: `translateX(-${currentSlide * 100}%)`,
          transition: "transform 0.5s ease-in-out",
        }}
      >
        {banners.map((banner) => (
          <div key={banner.id} className="ecom-banner__slide">
            <div className="ecom-banner__image-container">
              <img
                src={isMobile ? banner.imageMobile : banner.imageDesktop}
                alt={banner.title}
                className="ecom-banner__image"
              />
            </div>
            {/* <div className="ecom-banner__content">
              <h3 className="ecom-banner__subtitle">{banner.subtitle}</h3>
              <h2 className="ecom-banner__title">{banner.title}</h2>
              <p className="ecom-banner__description">{banner.description}</p>
              <button className="ecom-banner__button">{banner.buttonText}</button>
            </div> */}
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        className="ecom-banner__arrow ecom-banner__arrow--left"
        onClick={goToPrev}
      >
        <FiChevronLeft className="ecom-banner__arrow-icon" />
      </button>
      <button
        className="ecom-banner__arrow ecom-banner__arrow--right"
        onClick={goToNext}
      >
        <FiChevronRight className="ecom-banner__arrow-icon" />
      </button>

      {/* Pagination Dots */}
      <div className="ecom-banner__pagination">
        {banners.map((_, index) => (
          <button
            key={index}
            className={`ecom-banner__dot ${
              index === currentSlide ? "ecom-banner__dot--active" : ""
            }`}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerSlider;
