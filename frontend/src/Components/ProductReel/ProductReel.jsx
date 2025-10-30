import React, { useState, useRef, useEffect } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiVolume2,
  FiVolumeX,
  FiPlay,
  FiPause,
} from "react-icons/fi";
import "./ProductReel.css";

import glow from "../../Products/multivitamin/mul-2.mp4";

const ProductReel = ({ onClose }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Start with muted by default
  const [videoError, setVideoError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false); // Track user interaction
  const videoRefs = useRef([]);
  const sliderRef = useRef(null);
  const controlsTimeout = useRef(null);

  // Sample product data
  const products = [
    {
      id: 2,
      videoUrl:
        "https://cdn.shopify.com/s/files/1/0846/6900/6142/files/reelUp_c56bc4tebyq1745407915613_low.mp4?v=1745407933",
    },
  ];

  useEffect(() => {
    const currentVideo = videoRefs.current[currentSlide];
    if (!currentVideo) return;

    setIsLoading(true);
    setVideoError(false);

    // Reset all videos
    videoRefs.current.forEach((video, index) => {
      if (video && index !== currentSlide) {
        video.pause();
        video.currentTime = 0;
      }
    });

    // Try to play the current video
    const playVideo = async () => {
      try {
        // Only try to autoplay if user has interacted or if we're keeping it muted
        if (userInteracted || isMuted) {
          await currentVideo.play();
          setIsPlaying(true);
        }
        setIsLoading(false);
      } catch (error) {
        console.log("Autoplay prevented:", error);
        setIsPlaying(false);
        setIsLoading(false);
      }
    };

    playVideo();

    // Update slider position
    if (sliderRef.current) {
      sliderRef.current.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    // Show controls when changing slide
    setShowControls(true);
    resetControlsTimeout();
  }, [currentSlide, userInteracted, isMuted]);

  const resetControlsTimeout = () => {
    if (controlsTimeout.current) {
      clearTimeout(controlsTimeout.current);
    }

    // Hide controls after 3 seconds of inactivity
    controlsTimeout.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  const handleVideoInteraction = () => {
    setShowControls(true);
    setUserInteracted(true); // Mark that user has interacted
    resetControlsTimeout();
  };

  const goToPrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? products.length - 1 : prev - 1));
    handleVideoInteraction();
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev === products.length - 1 ? 0 : prev + 1));
    handleVideoInteraction();
  };

  const togglePlay = async () => {
    const currentVideo = videoRefs.current[currentSlide];
    if (!currentVideo) return;

    try {
      if (isPlaying) {
        currentVideo.pause();
        setIsPlaying(false);
      } else {
        await currentVideo.play();
        setIsPlaying(true);
      }
      setUserInteracted(true); // Mark that user has interacted
      handleVideoInteraction();
    } catch (error) {
      console.error("Playback error:", error);
      setVideoError(true);
    }
  };

  const toggleMute = () => {
    const currentVideo = videoRefs.current[currentSlide];
    if (currentVideo) {
      // Only allow unmuting if user has interacted
      if (!userInteracted && !isMuted) return;

      currentVideo.muted = !currentVideo.muted;
      setIsMuted(currentVideo.muted);
      setUserInteracted(true); // Mark that user has interacted
    }
    handleVideoInteraction();
  };

  const handleVideoLoaded = (index) => {
    if (index === currentSlide) {
      setIsLoading(false);
    }
  };

  const handleVideoError = (index) => {
    if (index === currentSlide) {
      setVideoError(true);
      setIsLoading(false);
    }
  };

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (controlsTimeout.current) {
        clearTimeout(controlsTimeout.current);
      }
    };
  }, []);

  return (
    <div className="product-reel-overlay">
      <div className="product-reel-container">
        <button className="close-btn" onClick={onClose}>
          <FiX />
        </button>

        <div className="product-content">
          {/* Video Slider Section */}
          <div className="media-section" onMouseMove={handleVideoInteraction}>
            <div className="media-slider-container">
              <div className="media-slider" ref={sliderRef}>
                {products.map((product, index) => (
                  <div key={product.id} className="media-slide">
                    <video
                      ref={(el) => (videoRefs.current[index] = el)}
                      className="product-media"
                      muted={isMuted}
                      loop
                      playsInline
                      onLoadedData={() => handleVideoLoaded(index)}
                      onError={() => handleVideoError(index)}
                      onClick={togglePlay}
                    >
                      <source src={product.videoUrl} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>

                    {isLoading && index === currentSlide && (
                      <div className="loading-overlay">
                        <div className="spinner"></div>
                      </div>
                    )}

                    {(!isPlaying || isLoading) &&
                      !videoError &&
                      index === currentSlide && (
                        <div className="play-controls">
                          <button className="play-btn" onClick={togglePlay}>
                            {isLoading ? (
                              <div className="spinner"></div>
                            ) : (
                              <FiPlay size={48} />
                            )}
                          </button>
                        </div>
                      )}

                    {isPlaying && index === currentSlide && showControls && (
                      <div className="pause-overlay" onClick={togglePlay}>
                        <FiPause size={48} className="pause-icon" />
                      </div>
                    )}

                    {videoError && index === currentSlide && (
                      <div className="error-overlay">
                        <p>Video failed to load</p>
                        <button onClick={togglePlay}>Retry</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`media-controls ${
                showControls ? "visible" : "hidden"
              }`}
            >
              <button className="nav-arrow left-arrow" onClick={goToPrev}>
                <FiChevronLeft />
              </button>

              <div className="media-pagination">
                {products.map((_, index) => (
                  <span
                    key={index}
                    className={`dot ${index === currentSlide ? "active" : ""}`}
                    onClick={() => {
                      setCurrentSlide(index);
                      handleVideoInteraction();
                    }}
                  />
                ))}
              </div>

              <button className="nav-arrow right-arrow" onClick={goToNext}>
                <FiChevronRight />
              </button>

              <button
                className="volume-btn"
                onClick={toggleMute}
                title={
                  !userInteracted && !isMuted
                    ? "Click play first to enable sound"
                    : ""
                }
              >
                {isMuted ? <FiVolumeX /> : <FiVolume2 />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductReel;
