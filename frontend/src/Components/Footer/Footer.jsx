import React from "react";
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa";

import { Link } from "react-router-dom";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import "./Footer.css";
import image1 from "../../assets/Footerlogos/1.png"
import image2 from "../../assets/Footerlogos/2.png"
import image3 from "../../assets/Footerlogos/3.png"
import image4 from "../../assets/Footerlogos/4.png"
import image5 from "../../assets/Footerlogos/5.png"
import image6 from "../../assets/Footerlogos/6.png"
const Footer = () => {
  // Function to handle WhatsApp redirection
  const handleWhatsAppClick = (number) => {
    const formattedNumber = number.replace(/\D/g, ""); // Remove non-digit characters
    const message = "Hello! I have a question about your products.";
    const url = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(
      message
    )}`;
    window.open(url, "_blank");
  };

  // Function to handle regular phone call
  const handlePhoneClick = (number) => {
    const formattedNumber = number.replace(/\D/g, ""); // Remove non-digit characters
    window.open(`tel:${formattedNumber}`, "_self");
  };

  return (
    <footer className="gym-footer__container">
      <div className="gym-footer__content">
        {/* Footer Top Section */}
        <div className="gym-footer__top">
          <div className="gym-footer__newsletter">
            <h3 className="gym-footer__heading">Join Our Fitness Community</h3>
            <p className="gym-footer__text">
              Subscribe to get updates on new products and special offers
            </p>
            <form className="gym-footer__form">
              <input
                type="email"
                placeholder="Your email address"
                className="gym-footer__input"
                required
              />
              <button type="submit" className="gym-footer__subscribe-btn">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Footer Middle Section */}
        <div className="gym-footer__middle">
          <div className="gym-footer__column">
            <h4 className="gym-footer__column-title">Quick Links</h4>
            <ul className="gym-footer__list">
              <li className="gym-footer__list-item">
                <a
                  href="/"
                  className="gym-footer__link"
                >
                  Home
                </a>
              </li>
              <li className="gym-footer__list-item">
                <a
                  href="/categories"
                  className="gym-footer__link"
                >
                  Shop
                </a>
              </li>
              <li className="gym-footer__list-item">
                <a
                  href="/about"
                  className="gym-footer__link"
                >
                  About Us
                </a>
              </li>
              <li className="gym-footer__list-item">
                <a
                  href="/contact"
                  className="gym-footer__link"
                >
                  Contact
                </a>
              </li>
              <li className="gym-footer__list-item">
                <Link to="/terms-conditions" className="gym-footer__link">
                  Terms and Conditions
                </Link>
              </li>
              <li className="gym-footer__list-item">
                <Link to="/privacy-policy" className="gym-footer__link">
                  Privacy Policy
                </Link>
              </li>
              <li className="gym-footer__list-item">
                <Link to="/refund-policy" className="gym-footer__link">
                  Refund & Return Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="gym-footer__column">
            <h4 className="gym-footer__column-title">Categories</h4>
            <ul className="gym-footer__list">
              <li className="gym-footer__list-item">
                <a
                  href="/categories"
                  className="gym-footer__link"
                >
                  All Products
                </a>
              </li>
              <li className="gym-footer__list-item">
                <a
                  href="#best-sellers"
                  className="gym-footer__link"
                >
                  Best Sellers
                </a>
              </li>
            </ul>
          </div>

          <div className="gym-footer__column">
            <h4 className="gym-footer__column-title">Contact Us</h4>
            <ul className="gym-footer__contact-list">
              <li className="gym-footer__contact-item">
                <MdLocationOn className="gym-footer__contact-icon" />
                <span>No 39 4/1, Canal row,Colombo 01</span>
              </li>
              <li
                className="gym-footer__contact-item gym-footer__clickable"
                onClick={() => handleWhatsAppClick("+94761122168")}
              >
                <FaWhatsapp className="gym-footer__contact-icon" />
                <span>+94 761122168</span>
              </li>
              <li
                className="gym-footer__contact-item gym-footer__clickable"
                onClick={() => handlePhoneClick("+94114994883")}
              >
                <MdPhone className="gym-footer__contact-icon" />
                <span>+94 114994883</span>
              </li>
              <li className="gym-footer__contact-item gym-footer__clickable">
                <MdEmail className="gym-footer__contact-icon" />
                <a
                  href="mailto:healthylife@morningstarmart.com"
                  className="gym-footer__email-link" style={{textDecoration:"none", color:"white"}}
                >
                  healthylife@morningstarmart.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom Section */}
        <div className="gym-footer__bottom">

          {/* Payment Logos Section */}
<div className="gym-footer__payments">
  <img src={image1} alt="Visa" />
  <img src={image2}  alt="MasterCard" />
  <img src={image3}  alt="American Express" />
  <img src={image4}  alt="Dialog Genie" />
  <img src={image5}  alt="eZ Cash" />
  <img src={image6}  alt="Koko" />
</div>



          <div className="gym-footer__social">
            <a
              href="https://www.facebook.com/profile.php?id=61578327072065"
              className="gym-footer__social-link"
              aria-label="Facebook"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaFacebook className="gym-footer__social-icon" />
            </a>
            <a
              href="https://www.instagram.com/morning_star_mart/"
              className="gym-footer__social-link"
              aria-label="Instagram"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaInstagram className="gym-footer__social-icon" />
            </a>
          </div>

          <div className="gym-footer__copyright">
            <p>
              &copy; {new Date().getFullYear()}{" "}
                Morning Star Mart              . All rights reserved. Developed by{" "}
              <a
                href="https://yatratechs.com"
                target="_blank"
                rel="noopener noreferrer"
                className="gym-footer__copyright-link" style={{textDecoration:"none"}}
              >
                YatraTechs
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
