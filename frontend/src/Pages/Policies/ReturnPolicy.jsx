import React ,{useEffect}from "react";
import "./Policies.css";

const ReturnPolicy = () => {


    useEffect(() => {
    document.title = "Refund & Return Policy | Morning Star Mart Sri Lanka";

    const description =
      "Read MorningStarMart’s Refund Policy to understand our process for returns, refunds, and exchanges, ensuring a smooth, secure shopping experience.";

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
    <div className="policy-container">
      <div className="policy-content">
        <h1>Refund & Return Policy</h1>

        <div className="policy-section">
          <p>
            We want you to be satisfied with every purchase from Morning Star
            Wings (Pvt) Ltd. Please read our simple return and refund policy
            below.
          </p>
          <h2>1. Returns</h2>
          <p>
            Due to the nature of health and nutritional supplements, we can only
            accept returns if:
          </p>
          <ul>
            <li>
              The product is unopened, unused, and in its original packaging.
            </li>
            <li>Damaged products will not be refunded</li>
            <li>The request is made within 2 days of receiving the product</li>
            <li>A valid proof of purchase is provided.</li>
            <li>The customer will be liable for return and shipping costs.</li>
          </ul>
        </div>

        <div className="policy-section">
          <h2>2. Damaged or Incorrect Products</h2>
          <p>If you receive a damaged or wrong product:</p>
          <ol>
            <li>Contact us within 48 hours of delivery.</li>
            <li>
              Send clear photos of the issue to our support email or WhatsApp
            </li>
            <li>Once verified, we will offer a replacement or refund.</li>
          </ol>
        </div>

        <div className="policy-section">
          <h2>3. Refunds</h2>
          <p>
            Approved refunds are processed within 7–10 working days to your
            original payment method. Shipping costs are non-refundable unless
            the issue is caused by us
          </p>
        </div>

        <div className="policy-section">
          <h2>4.Cancellations</h2>
          <p>
            Orders can be cancelled before dispatch. Once shipped, the order
            cannot be cancelled.
            <br />
          </p>
        </div>

        <div className="policy-section">
          <h2>5. Contact for Returns</h2>

          <ul>
            <li>+94 76 11 22 168</li>
            <li>Morning Star Wings (Pvt) Ltd.</li>
            <li>39/4 Canal Row, Colombo 01, Sri Lanka</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReturnPolicy;
