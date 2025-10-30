import React, { useState } from "react";
import Navbar from "../Components/Navbar/Navbar";
import BannerSlider from "../Components/BannerSlider/BannerSlider";
import OfferBanner from "../Components/OfferBanner/OfferBanner";
import BestSellers from "../Components/BestSellers/BestSellers";
import Footer from "../Components/Footer/Footer";
import ReviewsSlider from "../Components/ReviewsSlider/ReviewsSlider";
import FitnessProducts from "../Fitness/FitnessProducts";
const Home = () => {
  return (
    <div className="home-page">
      <main>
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
