import React, { useState, useEffect, useRef } from "react";
import "./About.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faStar,
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

import banner from "../assets/about.jpg";

const About = () => {
  useEffect(() => {
    document.title = "About us | Morning Star Mart";

    const descriptionContent =
      "MorningStarMart, Sri Lanka’s trusted online health supplement store, offering vitamins, wellness products, and daily nutrition essentials for better living.";

    let metaDescription = document.querySelector("meta[name='description']");

    if (metaDescription) {
      metaDescription.setAttribute("content", descriptionContent);
    } else {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      metaDescription.content = descriptionContent;
      document.head.appendChild(metaDescription);
    }
  }, []);
  // Statistics data
  const statistics = [
    { value: "95%", label: "Positive Reviews" },
    { value: "51k+", label: "Happy Customers" },
    { value: "98%", label: "Satisfaction Rate" },
  ];

  // Features data
  const features = [
    {
      title: "Trusted & Certified Sources",
      description:
        "We partner only with globally certified suppliers to bring you products you can rely on.",
      image: "https://cdn-icons-png.flaticon.com/512/3714/3714978.png",
    },
    {
      title: "Science-Backed Formulations",
      description:
        "Every supplement is developed using the latest nutritional research to deliver real, proven results.",
      image: "https://cdn-icons-png.flaticon.com/512/2491/2491939.png",
    },
    {
      title: "Safe & Natural",
      description:
        "Our products are free from harmful additives, made with clean, effective, and nature-powered ingredients.",
      image: "https://cdn-icons-png.flaticon.com/512/2910/2910764.png",
    },
    {
      title: "Ethically Sourced",
      description:
        "We prioritize ethical sourcing practices, ensuring respect for people, animals, and the planet throughout our supply chain.",
      image: "https://cdn-icons-png.flaticon.com/512/3528/3528193.png",
    },
    {
      title: "Quality Assured",
      description:
        "Each product undergoes rigorous quality checks and testing to guarantee safety, purity, and effectiveness.",
      image: "https://cdn-icons-png.flaticon.com/512/3474/3474362.png",
    },
    {
      title: "Vegan Friendly Options",
      description:
        "Offering plant-based, cruelty-free alternatives so you can make healthier and more sustainable lifestyle choices.",
      image: "https://cdn-icons-png.flaticon.com/512/2911/2911505.png",
    },
  ];

  // Sri Lankan customer reviews data
  const reviews = [
    {
      id: 1,
      name: "Asif",
      location: "Colombo",
      rating: 5,
      comment:
        "My strength has increased noticeably since I started taking this supplement. Definitely recommend Xtreme Booster.",
      image:
        "https://blubein.com/cdn/shop/files/Asiq-e.png?v=1702891170&width=168",
    },
    {
      id: 2,
      name: "Sunaina",
      location: "Kandy",
      rating: 4,
      comment:
        "I've been using Radiant Glow for 6 weeks and my skin has never looked better. Even my friends have noticed the difference.",
      image:
        "https://blubein.com/cdn/shop/files/sumaiya-infl-min-300x300.png?v=1702891228&width=168",
    },
    {
      id: 3,
      name: "Sasi Haran",
      location: "Galle",
      rating: 5,
      comment:
        "I take this for cognitive support and have noticed improved focus and mental clarity since starting this supplement the 3-x Omega Fish Oil",
      image:
        "https://blubein.com/cdn/shop/files/sasi-haran.png?v=1702891261&width=168",
    },
    {
      id: 4,
      name: "Kalpana",
      location: "Jaffna",
      rating: 5,
      comment:
        "My skin is less dry and my hair looks healthier after 2 months of consistent use. Will continue taking this.",
      image:
        "https://blubein.com/cdn/shop/files/001_5.png?v=1716276498&width=168",
    },
    {
      id: 5,
      name: "Vicky",
      location: "Negombo",
      rating: 4,
      comment:
        "I wanted a natural testosterone booster and this product delivers. Feeling more energetic and focused.",
      image:
        "https://blubein.com/cdn/shop/files/001_1.png?v=1716285938&width=168",
    },
  ];

  // Certified products data
  const certifications = [
    {
      id: 1,
      name: "ISO 9001 Certified",
      description: "Ensures consistent quality and customer satisfaction.",
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcREQ_V4C1W_CkCotKik14f4eQEWZg81fiJo0Q&s",
    },
    {
      id: 2,
      name: "Eco-Friendly Manufacturing",
      description: "Sustainably produced with minimal environmental impact.",
      image:
        "https://img.freepik.com/premium-vector/black-eco-friendly-icon-with-v-shaped-leaves-8-white-background_95164-12268.jpg",
    },
    {
      id: 3,
      name: "FDA Approved",
      description:
        "Meets strict safety and quality standards approved by the U.S. Food & Drug Administration, ensuring reliability and consumer protection",
      image:
        "https://img.freepik.com/premium-vector/fda-approve-icon_989440-217.jpg?semt=ais_incoming&w=740&q=80",
    },
    {
      id: 4,
      name: "Cruetly Free",
      description:
        "Certified cruelty-free, ensuring no animal testing was conducted in the making of this product.",
      image:
        "https://thumbs.dreamstime.com/z/cruelty-free-concept-logo-design-rabbit-symbol-not-tested-animals-icon-vector-illustration-cruelty-free-logo-design-111470047.jpg",
    },
  ];

  const [currentReview, setCurrentReview] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [animatedStats, setAnimatedStats] = useState([false, false, false]);
  const statsRef = useRef(null);

  // Intersection Observer for statistics animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setAnimatedStats([true, true, true]);
          }
        });
      },
      { threshold: 0.5 }
    );

    if (statsRef.current) {
      observer.observe(statsRef.current);
    }

    return () => {
      if (statsRef.current) {
        observer.unobserve(statsRef.current);
      }
    };
  }, []);

  const nextReview = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentReview((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
      setIsTransitioning(false);
    }, 300);
  };

  const prevReview = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentReview((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
      setIsTransitioning(false);
    }, 300);
  };

  // Handle touch events for swipe on mobile
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 50) {
      // Left swipe
      nextReview();
    } else if (touchEnd - touchStart > 50) {
      // Right swipe
      prevReview();
    }
  };

  // Auto-slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      nextReview();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Render star ratings
  const renderStars = (rating) => {
    return Array(5)
      .fill(0)
      .map((_, i) => (
        <FontAwesomeIcon
          key={i}
          icon={faStar}
          className={i < rating ? "star filled" : "star"}
        />
      ));
  };

  return (
    <div className="about-page">
      <div className="banner-container">
        <img
          src={banner}
          alt="Morning Star Mart Health Products"
          className="banner-image"
        />
      </div>

      <div className="about-section">
        <h1 className="about-title">About Us</h1>
        <p className="about-content">
          Morning Star Wings (Pvt) Ltd is a Sri Lanka–based supplement and
          wellness company committed to empowering healthier lifestyles through
          science-backed nutrition and natural wellness solutions. We believe
          true vitality comes from within, and our mission is to provide safe,
          effective, and high-quality supplements that help people live
          stronger, longer, and better. Based in Sri Lanka, we provide a premium
          range of supplements carefully sourced from trusted and certified
          suppliers. Each product we offer is selected with care to ensure
          safety, quality, and effectiveness, giving our customers only the best
          in wellness. Our collection includes daily essentials like
          multivitamins and mineral blends to strengthen immunity, herbal and
          plant-based boosters for natural wellness, targeted nutrition to
          support skin, joints, and vitality, as well as safe detox and weight
          management solutions. Every product comes from reliable, certified
          sources and is developed with science-backed formulations that blend
          innovation with the power of nature. Built on credibility, customer
          satisfaction, and ethical business practices, Morning Star Wings is
          committed to becoming your trusted partner in wellness.
        </p>
      </div>

      {/* Statistics Section */}
      <div className="statistics-section" ref={statsRef}>
        <h2 className="statistics-title">Why Choose Us?</h2>
        <div className="statistics-grid">
          {statistics.map((stat, index) => (
            <div key={index} className="statistic-item">
              <div className="statistic-circle">
                <div
                  className={`statistic-value ${
                    animatedStats[index] ? "animated" : ""
                  }`}
                >
                  {stat.value}
                </div>
              </div>
              <div className="statistic-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <div className="section-header">
          <h2 className="section-title">Our Commitment</h2>
          <p className="section-subtitle">
            We are dedicated to your health and wellness journey
          </p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="feature-icon-image"
                />
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Certified Products Section */}
      <div className="certified-section">
        <div className="section-header">
          <h2 className="section-title">Our Certifications</h2>
          <p className="section-subtitle">Quality and trust you can rely on</p>
        </div>

        <div className="certifications-grid">
          {certifications.map((cert) => (
            <div key={cert.id} className="certification-card">
              <div className="certification-image-container">
                <img
                  src={cert.image}
                  alt={cert.name}
                  className="certification-image"
                  loading="lazy"
                />
              </div>
              <h3 className="certification-name">{cert.name}</h3>
              <p className="certification-desc">{cert.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="reviews-section">
        <div className="section-header">
          <h2 className="section-title">What Our Customers Say</h2>
          <p className="section-subtitle">
            Hear from health enthusiasts across Sri Lanka
          </p>
        </div>

        <div className="reviews-container">
          <button className="nav-button prev-button" onClick={prevReview}>
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>

          <div
            className={`review-card ${isTransitioning ? "fading" : ""}`}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="reviewer-info">
              <div className="reviewer-image-container">
                <img
                  src={reviews[currentReview].image}
                  alt={reviews[currentReview].name}
                  className="reviewer-image"
                  loading="lazy"
                />
              </div>
              <div className="reviewer-details">
                <h3 className="reviewer-name">{reviews[currentReview].name}</h3>
                <p className="reviewer-location">
                  {reviews[currentReview].location}
                </p>
              </div>
            </div>

            <div className="rating">
              {renderStars(reviews[currentReview].rating)}
            </div>

            <p className="review-comment">"{reviews[currentReview].comment}"</p>
          </div>

          <button className="nav-button next-button" onClick={nextReview}>
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>

        <div className="review-dots">
          {reviews.map((_, index) => (
            <button
              key={index}
              className={`dot ${index === currentReview ? "active" : ""}`}
              onClick={() => setCurrentReview(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;
