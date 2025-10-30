import React from "react";
import "./OfferBanner.css";
import bans from "../BannerSlider/bneer.jpg";
import image3 from "../BannerSlider/gloe.jpg";

const OfferBanner = () => {
  // Modified offer data with product information
  const offers = [
    {
      id: 1,
      title: "Summer Sale",
      image: bans,
      buttonText: "Buy Now",
      featured: true,
    },
    {
      id: 3,
      title: "Limited Time",
      discount: "Buy 4 and get 20% off @ Rs.27,200",
      image: image3,
      buttonText: "Buy Now",
      featured: false,
    },
  ];

  // Modified handleBuyNow to accept product details
  const handleBuyNow = () => {
    const phoneNumber = "94761122168"; // Replace with your WhatsApp business number
    const message = `Hi, I'm interested in buying Product Please confirm availability and proceed with payment.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="ecom-offer__banner-container" id="special-price">
      <h2 className="ecom-offer__section-title">Today's Special Offers</h2>
      <div className="ecom-offer__grid">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className={`ecom-offer__card ${
              offer.featured ? "ecom-offer__card--featured" : ""
            }`}
          >
            <div className="ecom-offer__image-container">
              <img
                src={offer.image}
                alt={offer.title}
                className="ecom-offer__image"
              />
            </div>
            <div className="ecom-offer__content">
              <h3 className="ecom-offer__title">{offer.title}</h3>
              <p className="ecom-offer__discount">{offer.discount}</p>
              <p className="ecom-offer__category">
                {offer.productName} {offer.productPrice}
              </p>
              <button className="ecom-offer__button"
              onClick={handleBuyNow}
              >
                {offer.buttonText}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OfferBanner;
