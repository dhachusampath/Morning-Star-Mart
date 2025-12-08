// pages/BlogPage2.jsx
import React, { useEffect } from "react";
import "./blog.css";
import heroImg from "../../../Components/Product/banner-5.jpeg";

const BlogPage2 = () => {
  useEffect(() => {
    document.title =
      "How to Use Total Wellness Trio Pro for Optimal Health | Morning Star Mart";

    const metaDesc = document.querySelector("meta[name='description']");
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Discover how to use Morning Star Mart’s Total Wellness Trio Pro Multivitamin, Omega & Testo to improve energy, immunity, vitality, and overall health."
      );
    } else {
      const newMeta = document.createElement("meta");
      newMeta.name = "description";
      newMeta.content =
        "Discover how to use Morning Star Mart’s Total Wellness Trio Pro Multivitamin, Omega & Testo to improve energy, immunity, vitality, and overall health.";
      document.head.appendChild(newMeta);
    }
  }, []);

  return (
    <div className="blog-container">
      <img src={heroImg} className="blog-detail-hero" />

      <h1 className="blog-detail-title">
        How to Use Total Wellness Trio Pro (Multi Vitamin, Omega & Testo) for
        Optimal Health
      </h1>

      <div className="blog-detail-desc">
        {/* INTRO */}
        <h2>Introduction</h2>
        <p>
          In today’s busy world, taking care of your health can sometimes feel
          like another task on your to-do list. With hectic schedules,
          less-than-perfect diets, and everyday stress, our bodies often miss
          out on the nutrients they need to thrive. That’s where{" "}
          <strong>Total Wellness Trio Pro</strong> comes in — a complete
          wellness stack that combines a Multi Vitamin, Omega, and Testo support
          to boost energy, immunity, and vitality.
        </p>

        {/* WHAT IS TOTAL WELLNESS TRIO PRO */}
        <h2>What Is Total Wellness Trio Pro?</h2>
        <p>
          Total Wellness Trio Pro is a smart, all-in-one supplement system
          designed to simplify your wellness routine. Instead of juggling
          multiple bottles, you get three key health essentials in one
          convenient package:
        </p>
        <ul>
          <li>
            <strong>Multi Vitamins:</strong> replenishes vital nutrients your
            body needs daily.
          </li>
          <li>
            <strong>Omega (Omega-3 fatty acids):</strong> supports heart, brain,
            and joint health.
          </li>
          <li>
            <strong>Testo:</strong> promotes strength, stamina, and hormonal
            balance.
          </li>
        </ul>

        {/* POWER OF MULTIVITAMIN */}
        <h2>The Power of Multi Vitamin Support</h2>
        <p>
          Our diet doesn’t always provide the essential vitamins and minerals
          required for optimal function. Multivitamin support helps fill
          nutrient gaps to:
        </p>
        <ul>
          <li>Boost immune system strength.</li>
          <li>Improve energy levels throughout the day.</li>
          <li>Support metabolic function and cell repair.</li>
          <li>Enhance overall health and vitality.</li>
        </ul>

        {/* WHY MULTIVITAMIN MATTERS */}
        <h2>Why the Multi Vitamin in Trio Pro is Essential</h2>
        <p>
          Total Wellness Trio Pro combines 360-degree nutrition support with
          active ingredients that ensure your body always has the nutrients it
          needs to perform at its best — especially during stressful or busy
          days.
        </p>

        {/* OMEGA */}
        <h2>Why Omega Fatty Acids Matter</h2>
        <p>
          Omega fatty acids play a crucial role in boosting cardiovascular
          health. They help maintain healthy cholesterol levels, reduce
          inflammation, and support healthy blood flow.
        </p>

        <h2>Benefits of the Omega Component</h2>
        <ul>
          <li>Supports joint flexibility and healthy mobility.</li>
          <li>Promotes glowing skin by enhancing hydration and elasticity.</li>
          <li>Boosts heart and brain function.</li>
          <li>Helps reduce inflammation.</li>
        </ul>
        <p>
          The Omega complex in Trio Pro provides a balanced ratio of EPA and
          DHA, two essential fatty acids your body needs every day.
        </p>

        {/* TESTO SUPPORT */}
        <h2>The Role of Testo Support for Vitality and Performance</h2>
        <p>
          As we age, natural testosterone levels drop, leading to fatigue, lower
          stamina, and reduced motivation. The Testo formula in Trio Pro
          supports healthy hormone balance and vitality naturally.
        </p>

        <h3>Testo Support Helps You:</h3>
        <ul>
          <li>Boost stamina and endurance.</li>
          <li>Enhance muscle strength and recovery.</li>
          <li>Improve focus and mental clarity.</li>
          <li>Support motivation and confidence.</li>
        </ul>

        {/* HOW TO USE */}
        <h2>How to Use Total Wellness Trio Pro for Optimal Results</h2>

        <h3>1. When to Take It</h3>
        <ul>
          <li>
            Take your serving in the morning with breakfast or your first meal.
          </li>
          <li>
            If you work out, taking it post-exercise can enhance recovery.
          </li>
        </ul>

        <h3>2. Dosage</h3>
        <ul>
          <li>Follow the exact serving instructions on the product label.</li>
          <li>
            Do not exceed recommended dosage unless advised by your doctor.
          </li>
        </ul>

        {/* DAILY BENEFITS */}
        <h2>Key Benefits of Daily Use</h2>
        <ul>
          <li>Steady increase in energy and stamina.</li>
          <li>Enhanced immune system strength.</li>
          <li>Better skin, hair, and joint health.</li>
          <li>Improved mood and mental focus.</li>
          <li>Faster recovery from workouts.</li>
        </ul>

        {/* EXPECTED RESULTS */}
        <h2>Here’s what you can expect</h2>
        <ul>
          <li>Week 1–2: More energy and improved mood.</li>
          <li>Week 3–4: Better stamina and strength.</li>
          <li>
            Week 5+: Noticeable improvements in performance, wellness &
            vitality.
          </li>
        </ul>

        {/* CONCLUSION */}
        <h2>Conclusion</h2>
        <p>
          Your body deserves the best, and Total Wellness Trio Pro delivers
          exactly that — a scientifically balanced blend that fuels your energy,
          focus, and overall wellness. By understanding how each part of the
          trio works and sticking to a consistent routine, you can experience
          real improvements in vitality, stamina, and clarity.
        </p>
        <p>
          Whether you're chasing fitness goals, managing a busy lifestyle, or
          simply striving to feel your best every day, Total Wellness Trio Pro
          is your trusted partner for complete wellness.
        </p>
        <p>
          <strong>
            Fuel your body. Empower your mind. Unlock your full potential one
            day at a time.
          </strong>
        </p>
      </div>
    </div>
  );
};

export default BlogPage2;
