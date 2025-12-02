import React, { useEffect } from "react";
import "./Policies.css";

const RefundPolicy = () => {
  useEffect(() => {
    document.title = "Privacy Policy | Morning Star Mart Sri Lanka";

    const description =
      "Read MorningStarMart’s Privacy Policy to learn how we collect, use, and protect your data, and understand your rights over personal information.";

    let metaTag = document.querySelector("meta[name='description']");
    if (metaTag) {
      metaTag.setAttribute("content", description);
    } else {
      const newMeta = document.createElement("meta");
      newMeta.name = "description";
      newMeta.content = description;
      document.head.appendChild(newMeta);
    }
  }, []);
  return (
    <div className="policy-page">
      {/* Header */}

      <div className="policy-container">
        <div className="policy-content">
          <h1>Privacy Policy</h1>

          <div className="policy-section">
            <p>
              At Morning Star Wings (Pvt) Ltd., we value your privacy. This
              policy explains how we collect, use, and protect your information
              when you use our supplement website
            </p>

            <div className="policy-subsection">
              <div className="subsection-header">
                <div className="subsection-number">1</div>
                <h2>Information We Collect</h2>
              </div>
              <p>We may collect:</p>
              <ul className="policy-list">
                <li>
                  Name, address, phone number, and email for order processing
                </li>
                <li>
                  Payment details (processed securely through third-party
                  gateways).
                </li>
                <li>
                  Device and browser information (for analytics and site
                  improvement)
                </li>
              </ul>
            </div>
          </div>

          <div className="policy-section">
            <div className="subsection-header">
              <div className="subsection-number">2</div>
              <h2>How We Use Your Data</h2>
            </div>
            <p>Your data is used to:</p>
            <ul className="policy-list">
              <li>Process and deliver your orders</li>
              <li>Provide customer support and after-sales service</li>
              <li>Share product updates or promotions (only if you opt in)</li>
              <li>Improve our services and user experience</li>
            </ul>
          </div>

          <div className="policy-section">
            <div className="subsection-header">
              <div className="subsection-number">3</div>
              <h2>Data Protection</h2>
            </div>
            <p>
              We use appropriate security measures to safeguard your personal
              data. Payment information is processed through secure
              SSL-encrypted gateways and is not stored on our servers
            </p>
          </div>

          <div className="policy-section">
            <div className="subsection-header">
              <div className="subsection-number">4</div>
              <h2>Cookies</h2>
            </div>
            <p>
              Our website uses cookies to enhance performance and user
              experience. You may disable cookies through your browser settings,
              but some functions of the site may not work properly.
            </p>
          </div>

          <div className="policy-section">
            <div className="subsection-header">
              <div className="subsection-number">5</div>
              <h2>Data Sharing</h2>
            </div>
            <p>
              We do not sell or share your personal information with third
              parties except:
            </p>
            <ul className="policy-list">
              <li>Delivery partners to complete your order</li>
              <li>Payment processors for transaction verification.</li>
              <li>As required by law or government authorities</li>
            </ul>
          </div>

          <div className="policy-section">
            <div className="subsection-header">
              <div className="subsection-number">6</div>
              <h2>Contact Us</h2>
            </div>
            <p>
              If you have any questions regarding this Privacy Policy, please
              contact
            </p>
            <div className="contact-info">
              <p className="contact-email">healthylife@morningstarmart.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefundPolicy;
