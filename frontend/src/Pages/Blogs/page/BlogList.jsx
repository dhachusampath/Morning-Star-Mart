// pages/BlogList.jsx
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import "./blog.css";
import heroImg from "../../../Components/Product/banners.jpeg";
import heroImg2 from "../../../Components/Product/banner-5.jpeg";
import heroImg3 from "../../../Components/Product/blog-3.jpeg";
import heroImg4 from "../../../Components/Product/blogss.jpeg";
import heroImg5 from "../../../Components/Product/bans-4.jpeg";
const BlogList = () => {
  // ====== SEO DATA (STATIC FROM GOOGLE SHEET) ======
  const SEO_DATA = {
    title: "Blog | Morning Star Mart Sri Lanka",
    description:
      "Read expert articles on vitamins, supplements, nutrition, fitness, and wellness. Stay updated with MorningStarMart Sri Lanka’s latest health tips.",
  };

  // ====== UPDATE TITLE + META DESCRIPTION ======
  useEffect(() => {
    // Update title
    const titleTag = document.getElementById("dynamic-title");
    if (titleTag) titleTag.innerText = SEO_DATA.title;
    else document.title = SEO_DATA.title;

    // Update description
    const descTag = document.getElementById("dynamic-desc");
    if (descTag) {
      descTag.setAttribute("content", SEO_DATA.description);
    }

    // Update canonical
    const canonical = document.getElementById("dynamic-canonical");
    if (canonical) {
      canonical.setAttribute("href", window.location.href);
    }
  }, []);

  return (
    <div className="bloglist-wrapper">
      <h1 className="bloglist-heading">Morning Mart Blog</h1>

      <div className="bloglist-item">
        <Link
          to="/blog/3x-omega-3-fish-oil-benefits"
          className="bloglist-img-wrap"
        >
          <img src={heroImg} className="bloglist-thumb" alt="Blog Thumbnail" />
        </Link>

        <div className="bloglist-content">
          <h2 className="bloglist-title">
            <Link to="/blog/3x-omega-3-fish-oil-benefits">
              Discover the Top Hidden Health Benefits of 3X Omega-3 Fish Oil
            </Link>
          </h2>

          <p className="bloglist-desc">
            When it comes to supplements that truly make a difference in your
            health, 3X Omega-3 Fish Oil stands out. Unlike standard fish oil,
            this triple-strength formula is packed with concentrated omega-3
            fatty acids, including EPA and DHA, giving your body maximum
            benefits in every dose.
          </p>
        </div>
      </div>

      <div className="bloglist-item">
        <Link
          to="/how-to-use-total-wellness-trio-pro-optimal-health-morning-star-mart"
          className="bloglist-img-wrap"
        >
          <img src={heroImg2} className="bloglist-thumb" alt="Blog Thumbnail" />
        </Link>

        <div className="bloglist-content">
          <h2 className="bloglist-title">
            <Link
              to="/how-to-use-total-wellness-trio-pro-optimal-health-morning-star-mart
"
            >
              How to Use Total Wellness Trio Pro (Multi Vitamin, Omega & Testo)
              for Optimal Health
            </Link>
          </h2>

          <p className="bloglist-desc">
            In today’s busy world, taking care of your health can sometimes feel
            like another task on your to-do list. With hectic schedules,
            less-than-perfect diets, and everyday stress, our bodies often miss
            out on the nutrients they need to thrive. That’s where Total
            Wellness Trio Pro comes in a complete wellness stack that combines a
            Multi Vitamin, Omega, and Testo support to boost energy, immunity,
            and vitality.
          </p>
        </div>
      </div>

      <div className="bloglist-item">
        <Link
          to="/xtreme-booster-natural-testosterone-support-men"
          className="bloglist-img-wrap"
        >
          <img src={heroImg3} className="bloglist-thumb" alt="Blog Thumbnail" />
        </Link>

        <div className="bloglist-content">
          <h2 className="bloglist-title">
            <Link
              to="/xtreme-booster-natural-testosterone-support-men
"
            >
              Xtreme Booster | Natural Testosterone Support for Men: Benefits &
              Guide | Morning Star Mart
            </Link>
          </h2>

          <p className="bloglist-desc">
            In today’s fast-paced world, men face multiple challenges that
            affect their overall health, energy levels, and testosterone
            production. Stress, processed foods, sedentary lifestyles, and aging
            can all contribute to lower testosterone levels, leading to reduced
            vitality, decreased muscle mass, low energy, and even mood swings.
          </p>
        </div>
      </div>

      <div className="bloglist-item">
        <Link
          to="/vitamin-c-chewable-tablets-benefits-immunity-skin-health"
          className="bloglist-img-wrap"
        >
          <img src={heroImg4} className="bloglist-thumb" alt="Blog Thumbnail" />
        </Link>

        <div className="bloglist-content">
          <h2 className="bloglist-title">
            <Link
              to="/vitamin-c-chewable-tablets-benefits-immunity-skin-health
"
            >
              Vitamin C Chewable Tablets: Benefits for Immunity, Skin & Overall
              Health | Morning Star Mart
            </Link>
          </h2>

          <p className="bloglist-desc">
            Choosing the right plywood is one of the most important decisions
            when planning your home interiors. Whether it’s for furniture,
            wardrobes, or cabinets, the plywood you select directly impacts
            durability, aesthetics, and overall functionality. With so many
            options available, from different types of plywood, plywood grades,
            and plywood thicknesses, it can be challenging to make the right
            choice.
          </p>
        </div>
      </div>

      <div className="bloglist-item">
        <Link
          to="/vitamin-c-chewable-tablets-benefits-immunity-skin-health"
          className="bloglist-img-wrap"
        >
          <img src={heroImg5} className="bloglist-thumb" alt="Blog Thumbnail" />
        </Link>

        <div className="bloglist-content">
          <h2 className="bloglist-title">
            <Link
              to="/micronized-creatine-monohydrate-for-beginners-tips-benefits-morning-star-mart 
"
            >
              In the world of technical SEO, few files are as small yet as
              powerful as robots.txt.
            </Link>
          </h2>

          <p className="bloglist-desc">
            Understanding what is robots.txt, how it works, and how to optimize
            it properly can significantly improve SEO performance. A
            well-structured robots.txt file ensures search engines crawl the
            right pages, avoid unnecessary sections, and use crawl budget
            efficiently. On the other hand, a poorly configured file can block
            important pages, cause indexing issues, and harm visibility.
          </p>
        </div>
      </div>
      <div className="bloglist-divider"></div>
    </div>
  );
};

export default BlogList;
