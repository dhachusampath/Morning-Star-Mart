import React, { useEffect } from "react";
import Navbar from "../Components/Navbar/Navbar";
import BannerSlider from "../Components/BannerSlider/BannerSlider";
import OfferBanner from "../Components/OfferBanner/OfferBanner";
import BestSellers from "../Components/BestSellers/BestSellers";
import Footer from "../Components/Footer/Footer";
import ReviewsSlider from "../Components/ReviewsSlider/ReviewsSlider";
import FitnessProducts from "../Fitness/FitnessProducts";

const Home = () => {
  useEffect(() => {
    // Set Page Title
    document.title = "Best Vitamins and Supplements Online | MorningStarMart";

    // Set Meta Description
    // Set Meta Description
    let metaDescription = document.querySelector("meta[name='description']");

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Shop premium vitamins, minerals, omega-3, collagen, ashwagandha, ACV, and vitamin C supplements at MorningStarMart."
      );
    } else {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      metaDescription.content =
        "Shop premium vitamins, minerals, omega-3, collagen, ashwagandha, ACV, and vitamin C supplements at MorningStarMart.";
      document.head.appendChild(metaDescription);
    }
  }, []);

  return (
    <div className="home-page">
      <main>
        <h1 style={{ display: "none" }}>Morning Star Mart</h1>
        <BannerSlider />
        <FitnessProducts />
        <OfferBanner />
        <BestSellers />
        <ReviewsSlider />
      </main>
    </div>
  );
};

export default Home;
