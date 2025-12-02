import React, { useState, useEffect } from "react";
import "./ContactPage.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  /* -----------------------------------------------------
     👉 UPDATE META TITLE + DESCRIPTION (NO HELMET)
  ----------------------------------------------------- */
  useEffect(() => {
    // Set Meta Title
    document.title = "Contact | Morning Star Mart Sri Lanka";

    // Set Meta Description
    const metaDescription = document.querySelector("meta[name='description']");
    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Contact MorningStarMart Sri Lanka for support, product inquiries, and assistance. Get phone, email, and online help for all supplement questions."
      );
    } else {
      // If meta tag does NOT exist, create it
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content =
        "Contact MorningStarMart Sri Lanka for support, product inquiries, and assistance. Get phone, email, and online help for all supplement questions.";
      document.head.appendChild(meta);
    }

    // Canonical URL
    const canonicalUrl = "https://morningstarmart.com/contact";

    let linkTag = document.querySelector("link[rel='canonical']");
    if (linkTag) {
      linkTag.setAttribute("href", canonicalUrl);
    } else {
      const link = document.createElement("link");
      link.rel = "canonical";
      link.href = canonicalUrl;
      document.head.appendChild(link);
    }
  }, []);

  /* -----------------------------------------------------
     FORM HANDLING
  ----------------------------------------------------- */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        "https://api.morningstarmart.com/api/contact",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success("Message sent successfully!");
        setFormData({
          name: "",
          email: "",
          phone: "",
          message: "",
        });
      } else {
        toast.error(data.message || "Failed to send message.");
      }
    } catch (err) {
      console.error("Error submitting form:", err);
      toast.error("Something went wrong. Please try again later.");
    }
  };

  return (
    <div className="contact-page-wrapper">
      <div className="contact-page">
        <div className="contact-overlay">
          <div className="contact-container">
            <div className="contact-header">
              <h1>CONTACT US</h1>
              <h2>Feel free to get in touch with Morning Star Mart</h2>
            </div>

            <div className="contact-content">
              <div className="contact-info">
                <div className="info-section">
                  <h3>Address</h3>
                  <p>Morning Star Wings(pvt)Ltd</p>
                  <p>No 39 4/1, Canal row, Colombo 01</p>
                </div>

                <div className="info-section">
                  <h3>Contact</h3>
                  <p>
                    <a
                      href="mailto:healthylife@morningstarmart.com"
                      className="contact-link"
                    >
                      healthylife@morningstarmart.com
                    </a>
                  </p>
                  <p>
                    <a href="tel:+94114441930" className="contact-link">
                      +94114441930
                    </a>
                  </p>
                  <p>
                    <a href="tel:+94761122168" className="contact-link">
                      +94761122168
                    </a>
                  </p>
                </div>

                <div className="info-section">
                  <h3>Timing</h3>
                  <p>Mon - Sat: 8.00 am to 6.00 pm</p>
                  <p>Sunday: CLOSED</p>
                </div>
              </div>

              <div className="contact-form-container">
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Your name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label>Email address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Write Message</label>
                    <textarea
                      name="message"
                      rows="5"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      className="form-textarea"
                    ></textarea>
                  </div>

                  <button type="submit" className="submit-btn">
                    SEND MESSAGE
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer position="top-center" autoClose={3000} />
    </div>
  );
};

export default ContactPage;
