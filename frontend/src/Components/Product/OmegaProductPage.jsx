import React from "react";
import "./Omega.css";

const OmegaProductPage = () => {
  return (
    <div className="container">
      {/* What's Inside Matters */}
      <section className="section">
        <h2 className="section-title">What's Inside Matters</h2>
        <div className="grid">
          {[
            { img: "https://blubein.com/cdn/shop/files/sardine.jpg?v=1751455892&width=300", title: "Mega-Omega-3 Fish Oil" },
            { img: "https://blubein.com/cdn/shop/files/epa.jpg?v=1751456043&width=300", title: "Olive Oil Extract" },
            { img: "https://blubein.com/cdn/shop/files/dha.jpg?v=1751456185&width=300", title: "Lemon Oil Extract" },
            { img: "https://blubein.com/cdn/shop/files/vanilla.jpg?v=1751456244&width=300", title: "Vanilla Extract" },
            { img: "https://blubein.com/cdn/shop/files/fish.jpg?v=1751456395&width=300", title: "Triglyceride Form" },
          ].map((item, idx) => (
            <div key={idx} className="card">
              <img src={item.img} alt={item.title} className="card-img" />
              <p className="card-text">{item.title}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Promise of Quality */}
      <section className="section">
        <h2 className="section-title">Our Promise of Quality</h2>
        <div className="grid">
          {[
            { img: "https://blubein.com/cdn/shop/files/mercury_free.svg?crop=center&height=100&v=1755588132&width=100", title: "Heavy Metal Free" },
            { img: "https://blubein.com/cdn/shop/files/Tri_Glycerides_Form.svg?crop=center&height=100&v=1755588133&width=100", title: "Rigorous Tests" },
            { img: "https://blubein.com/cdn/shop/files/FDA.svg?crop=center&height=100&v=1755588132&width=100", title: "Non-GMO" },
            { img: "https://blubein.com/cdn/shop/files/No_fishy_burps.svg?crop=center&height=100&v=1755588133&width=100", title: "Lab Verified" },
            { img: "https://blubein.com/cdn/shop/files/Unbox_Health_Logo.svg?crop=center&height=100&v=1755588133&width=100", title: "100% Safe" },
          
          ].map((item, idx) => (
            <div key={idx} className="card">
              <img src={item.img} alt={item.title} className="card-img" />
              <p className="card-text">{item.title}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Triple Strength */}
      <section className="section highlight">
        <h2 className="section-title">
          Triple Strength Omega-3 - Clean, Powerful, Absorbable
        </h2>
        <div className="grid-3">
          {[
            {
              img: "/images/strength.png",
              heading: "3X",
              sub: "Triple Strength Formula",
              desc: "3x more Omega-3 per serving compared to standard fish oils.",
            },
            {
              img: "/images/absorption.png",
              heading: "2X",
              sub: "Absorption Power",
              desc: "Designed for double absorption efficiency.",
            },
            {
              img: "/images/tested.png",
              heading: "Tested",
              sub: "Quality & Safety",
              desc: "Third-party tested for purity and potency.",
            },
          ].map((item, idx) => (
            <div key={idx} className="card">
              <img src={item.img} alt={item.sub} className="card-img big" />
              <h3 className="big-heading">{item.heading}</h3>
              <p className="sub">{item.sub}</p>
              <p className="desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who is Omega-3 Made For */}
      <section className="section">
        <h2 className="section-title">Who is Omega-3 Made For?</h2>
        <div className="grid">
          {[
            { img: "https://blubein.com/cdn/shop/files/healthy-heart_1cad8d01-f7fa-412c-999b-189b1016b242.jpg?v=1755694268&width=600", title: "For Cardiovascular Wellness" },
            { img: "https://blubein.com/cdn/shop/files/Focus_and_Memory.jpg?v=1755694268&width=600", title: "For Focus & Memory" },
            { img: "https://blubein.com/cdn/shop/files/skin-health.jpg?v=1755694268&width=600", title: "For Eye Health" },
            { img: "https://blubein.com/cdn/shop/files/joint-pain.jpg?v=1755694268&width=600", title: "For Joint & Mobility" },
          ].map((item, idx) => (
            <div key={idx} className="card">
              <img src={item.img} alt={item.title} className="card-img" />
              <p className="card-text">{item.title}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default OmegaProductPage;
