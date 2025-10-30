import React, { useState } from "react";
import {
  FaQuoteLeft,
  FaStar,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import "./ReviewsSlider.css";

const ReviewsSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const reviews = [
    {
      id: 1,
      name: "Asif",
      role: "Fitness Trainer",
      rating: 5,
      text: "I maintain a strict diet for muscle building, but intense activity left me lacking micronutrients. Morning Star Mart's Multi Vitamin Tablets filled the gap, boosting energy and productivity",
      avatar:
        "https://blubein.com/cdn/shop/files/Asiq-e.png?v=1702891170&width=168",
    },
    {
      id: 2,
      name: "Sunaina",
      role: "Physical Therapist",
      rating: 4,
      text: "I overcame recurring muscle cramps and improved mobility with Morning Star Mart Electrolyte Effervescent tablets. They offer rapid rehydration, energy, and cramp relief. Highly recommend for dehydration and muscle cramps, plus it’s sugar-free!",
      avatar:
        "https://blubein.com/cdn/shop/files/sumaiya-infl-min-300x300.png?v=1702891228&width=168",
    },
    {
      id: 3,
      name: "Sasi Haran",
      role: "Youtuber",
      rating: 5,
      text:"Morning Star Mart's Omega 3, with high EPA and DHA, benefits my daily routine. No fishy taste, FDA-certified for quality and safety—a reliable choice!",
      avatar:
        "https://blubein.com/cdn/shop/files/sasi-haran.png?v=1702891261&width=168",
    },
    {
      id: 4,
      name: "Kalpana",
      role: "Beautician",
      rating: 5,
      text: "Absolutely amazing! I've gone through two bottles of Blubein's Mega Omega 3, and I've noticed a significant improvement in my hair. It's been a game-changer for me-l can actually feel that my hair is denser compared to just a month ago.",
      avatar:
        "https://blubein.com/cdn/shop/files/001_5.png?v=1716276498&width=168",
    },
    {
      id: 5,
      name: "Vicky",
      role: "Designer",
      rating: 4,
      text: "Morning Star Marts Mega Omega 3 is excellent, it offers high-quality omega-3 without any fishy taste, making it a pleasant addition to my daily routine. It's truly a great choice for supporting overall health and well-being.",
      avatar:
        "https://blubein.com/cdn/shop/files/001_1.png?v=1716285938&width=168",
    },
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % reviews.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const getVisibleSlides = () => {
    if (window.innerWidth < 768) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  };

  const visibleSlides = getVisibleSlides();
  const startIndex = currentSlide;
  const endIndex = (startIndex + visibleSlides) % reviews.length;

  // Handle wrap-around for visible slides
  const displaySlides = [];
  for (let i = 0; i < visibleSlides; i++) {
    const index = (startIndex + i) % reviews.length;
    displaySlides.push(reviews[index]);
  }

  return (
    <section className="gym-reviews__container">
      <div className="gym-reviews__header">
        <h2 className="gym-reviews__title">What Our Customers Say</h2>
        <p className="gym-reviews__subtitle">
          Trusted by fitness enthusiasts worldwide
        </p>
      </div>

      <div className="gym-reviews__slider-container">
        <button
          className="gym-reviews__nav-btn gym-reviews__nav-btn--prev"
          onClick={prevSlide}
          aria-label="Previous review"
        >
          <FaChevronLeft className="gym-reviews__nav-icon" />
        </button>

        <div className="gym-reviews__slider">
          {displaySlides.map((review, index) => (
            <div
              key={review.id}
              className={`gym-reviews__slide ${
                index === 1 ? "gym-reviews__slide--active" : ""
              }`}
            >
              <div className="gym-reviews__card">
                <FaQuoteLeft className="gym-reviews__quote-icon" />
                <p className="gym-reviews__text">{review.text}</p>
                <div className="gym-reviews__rating">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={`gym-reviews__star ${
                        i < review.rating ? "gym-reviews__star--filled" : ""
                      }`}
                    />
                  ))}
                </div>
                <div className="gym-reviews__author">
                  <img
                    src={review.avatar}
                    alt={review.name}
                    className="gym-reviews__avatar"
                  />
                  <div className="gym-reviews__author-info">
                    <h4 className="gym-reviews__name">{review.name}</h4>
                    <p className="gym-reviews__role">{review.role}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          className="gym-reviews__nav-btn gym-reviews__nav-btn--next"
          onClick={nextSlide}
          aria-label="Next review"
        >
          <FaChevronRight className="gym-reviews__nav-icon" />
        </button>
      </div>

      <div className="gym-reviews__dots">
        {reviews.map((_, index) => (
          <button
            key={index}
            className={`gym-reviews__dot ${
              index === currentSlide ? "gym-reviews__dot--active" : ""
            }`}
            onClick={() => goToSlide(index)}
            aria-label={`Go to review ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default ReviewsSlider;
