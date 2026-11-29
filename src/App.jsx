
import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import spibLogo from "./assets/spib-logo.png";
import work1 from "./assets/works/work1.png";
import work2 from "./assets/works/work2.png";
import "./App.css";

const whatsapp1 =
  "https://wa.me/919632620437?text=Hi%20SPIB.CO!%20I%20am%20interested%20in%20custom%20printing.";

const whatsapp2 =
  "https://wa.me/919148727378?text=Hi%20SPIB.CO!%20I%20am%20interested%20in%20custom%20printing.";

const instagram = "https://www.instagram.com/spib.co/";

function App() {
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // CUSTOMER REVIEWS
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [reviewPhoto, setReviewPhoto] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  // LOAD REVIEWS FROM SUPABASE
  useEffect(() => {
    const fetchReviews = async () => {
      setReviewsLoading(true);

      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error loading reviews:", error.message);
      } else {
        setReviews(data || []);
      }

      setReviewsLoading(false);
    };

    fetchReviews();
  }, []);

  // LOADING SCREEN
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  // SCROLL ANIMATIONS
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  // CUSTOMER PHOTO SELECTION
  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    setReviewError("");
    setReviewPhoto(null);

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setReviewError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setReviewError("Photo size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setReviewPhoto(file);
  };

  // SUBMIT CUSTOMER REVIEW AND PHOTO
  const handleReviewSubmit = async (event) => {
    event.preventDefault();

    setReviewError("");
    setReviewSuccess("");

    const name = reviewName.trim();
    const feedback = reviewFeedback.trim();

    if (name.length < 2 || name.length > 50) {
      setReviewError("Name must contain 2–50 characters.");
      return;
    }

    if (reviewRating < 1 || reviewRating > 5) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (feedback.length < 5 || feedback.length > 1000) {
      setReviewError("Feedback must contain 5–1000 characters.");
      return;
    }

    setReviewSubmitting(true);

    let photoUrl = null;
    let uploadedFilePath = null;

    try {
      // UPLOAD PHOTO IF CUSTOMER SELECTED ONE
      if (reviewPhoto) {
        const extensionMap = {
          "image/jpeg": "jpg",
          "image/png": "png",
          "image/webp": "webp",
        };

        const extension = extensionMap[reviewPhoto.type];

        const fileName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${extension}`;

        uploadedFilePath = fileName;

        const { error: uploadError } = await supabase.storage
          .from("review-photos")
          .upload(fileName, reviewPhoto, {
            cacheControl: "3600",
            upsert: false,
            contentType: reviewPhoto.type,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: publicUrlData } = supabase.storage
          .from("review-photos")
          .getPublicUrl(fileName);

        photoUrl = publicUrlData.publicUrl;
      }

      // SAVE REVIEW IN DATABASE
      const { data, error } = await supabase
        .from("reviews")
        .insert([
          {
            name,
            rating: reviewRating,
            feedback,
            photo_url: photoUrl,
          },
        ])
        .select()
        .single();

      if (error) {
        // REMOVE UPLOADED PHOTO IF REVIEW SAVE FAILS
        if (uploadedFilePath) {
          await supabase.storage
            .from("review-photos")
            .remove([uploadedFilePath]);
        }

        throw new Error(error.message);
      }

      setReviews((previousReviews) => [data, ...previousReviews]);

      setReviewName("");
      setReviewRating(0);
      setReviewFeedback("");
      setReviewPhoto(null);

      const photoInput = document.getElementById("review-photo");
      if (photoInput) photoInput.value = "";

      setReviewSuccess(
        "Thank you! Your review has been submitted successfully."
      );
    } catch (error) {
      console.error("Review submission error:", error);

      setReviewError(
        "Unable to submit your review. Please try again."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const closeReviewForm = () => {
    setShowReviewForm(false);
    setReviewError("");
    setReviewSuccess("");
  };

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  const works = [
    { image: work1, title: "CUSTOM CREATIONS", number: "01" },
    { image: work2, title: "PREMIUM PRINTS", number: "02" },
  ];

  const reasons = [
    {
      number: "01",
      title: "QUALITY PRINTS",
      description:
        "Clean, detailed prints made to bring your designs to life.",
    },
    {
      number: "02",
      title: "YOUR OWN DESIGN",
      description:
        "Bring your own ideas or let us help create something unique.",
    },
    {
      number: "03",
      title: "MADE FOR EVERYONE",
      description:
        "Custom printing for individuals, colleges, teams and brands.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "SHARE YOUR IDEA",
      description:
        "Tell us what you want to print and share your design.",
    },
    {
      number: "02",
      title: "DISCUSS YOUR ORDER",
      description:
        "Connect with us to discuss your requirements and details.",
    },
    {
      number: "03",
      title: "WE CREATE",
      description:
        "We prepare your custom print with care and attention.",
    },
    {
      number: "04",
      title: "GET YOUR ORDER",
      description:
        "Your custom creation is ready for delivery.",
    },
  ];

  return (
    <div className="website">

      {/* PREMIUM LOADING SCREEN */}
      {isLoading && (
        <div className="loading-screen">
          <div className="loading-content">
            <img src={spibLogo} alt="SPIB.CO" className="loading-logo" />
            <p className="loading-tagline">WEAR YOUR STORY.</p>
            <div className="loading-line">
              <div className="loading-line-progress"></div>
            </div>
            <p className="loading-caption">CREATING YOUR EXPERIENCE</p>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="navbar">
        <a href="#home" className="logo" onClick={closeMenu}>
          <img src={spibLogo} alt="SPIB.CO Logo" />
        </a>

        <button
          className={`menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>
          <a href="#home" onClick={closeMenu}>HOME</a>
          <a href="#showcase" onClick={closeMenu}>OUR WORK</a>
          <a href="#services" onClick={closeMenu}>SERVICES</a>
          <a href="#about" onClick={closeMenu}>ABOUT</a>
          <a href="#contact" onClick={closeMenu}>CONTACT</a>
          <a
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
          >
            INSTAGRAM ↗
          </a>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="reveal">
          <p className="eyebrow">CUSTOM PRINTING STUDIO</p>
          <h1>
            WEAR YOUR<br />
            <span>STORY.</span>
          </h1>
          <p className="hero-description">
            Your ideas. Our creativity.
            <br />
            Premium custom printing made for you.
          </p>
          <a href="#showcase" className="main-button">
            EXPLORE OUR WORK
          </a>
          <p className="hero-bottom">
            QUALITY · CREATIVITY · IDENTITY
          </p>
        </div>
      </section>

      {/* ABOUT */}
      <section className="intro reveal" id="about">
        <p className="eyebrow">WELCOME TO SPIB.CO</p>
        <h2>MORE THAN JUST A T-SHIRT.</h2>
        <p>
          We bring your ideas to life through custom T-shirt printing,
          personalised designs and premium logo printing.
          From individual creations to large bulk orders,
          we make every print meaningful.
        </p>
      </section>

      {/* OUR WORK */}
      <section className="showcase" id="showcase">
        <div className="reveal">
          <p className="eyebrow">OUR CREATIONS</p>
          <h2>MADE TO BE SEEN.</h2>
          <p>Every design has a story. Here are some of ours.</p>
        </div>

        <div className="work-grid">
          {works.map((work) => (
            <div className="work-card reveal" key={work.number}>
              <div className="work-image">
                <img src={work.image} alt={work.title} loading="lazy" />
              </div>
              <div className="work-info">
                <span>{work.number}</span>
                <h3>{work.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE SPIB */}
      <section className="why-section" id="why">
        <div className="reveal">
          <p className="eyebrow">THE SPIB DIFFERENCE</p>
          <h2>WHY CHOOSE SPIB?</h2>
          <p className="section-description">
            Every detail matters. We focus on making your ideas wearable.
          </p>
        </div>

        <div className="reason-grid">
          {reasons.map((reason) => (
            <div className="reason-card reveal" key={reason.number}>
              <span className="reason-number">{reason.number}</span>
              <h3>{reason.title}</h3>
              <p>{reason.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="services" id="services">
        <div className="reveal">
          <p className="eyebrow">WHAT WE DO</p>
          <h2>OUR SERVICES.</h2>
        </div>

        <div className="service-grid">
          <div className="service-card reveal">
            <span className="service-number">01</span>
            <h3>CUSTOM T-SHIRTS</h3>
            <p>Turn your ideas and designs into wearable creations.</p>
          </div>
          <div className="service-card reveal">
            <span className="service-number">02</span>
            <h3>LOGO PRINTING</h3>
            <p>Custom logo printing for brands, businesses and teams.</p>
          </div>
          <div className="service-card reveal">
            <span className="service-number">03</span>
            <h3>BULK ORDERS</h3>
            <p>Custom printing for colleges, events and organisations.</p>
          </div>
        </div>
      </section>

      {/* HOW TO ORDER */}
      <section className="order-process" id="order">
        <div className="reveal">
          <p className="eyebrow">SIMPLE & EASY</p>
          <h2>HOW TO ORDER.</h2>
          <p className="section-description">
            Your custom printing journey starts with just one message.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((step) => (
            <div className="step-card reveal" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>

        <a
          href={whatsapp1}
          target="_blank"
          rel="noopener noreferrer"
          className="main-button"
        >
          START YOUR ORDER
        </a>
      </section>

      {/* CUSTOMER STORIES */}
      <section className="reviews-section reveal" id="reviews">
        <p className="eyebrow">YOUR EXPERIENCE MATTERS</p>
        <h2>MADE WITH YOU IN MIND.</h2>

        <div className="review-content">
          <span className="review-quote">“</span>
          <p>
            Every order has a story. We would love to make yours
            part of SPIB.CO.
          </p>
          <span className="review-caption">
            REAL EXPERIENCES · REAL STORIES
          </span>

          <button
            type="button"
            className="review-link"
            onClick={() => {
              setShowReviewForm(true);
              setReviewError("");
              setReviewSuccess("");
            }}
          >
            SHARE YOUR EXPERIENCE ↗
          </button>
        </div>

        {/* REVIEW SUMMARY */}
        {reviews.length > 0 && (
          <div className="review-summary">
            <div className="review-average">{averageRating}</div>
            <div className="review-summary-details">
              <div className="review-stars">
                {"★".repeat(Math.round(Number(averageRating)))}
                {"☆".repeat(5 - Math.round(Number(averageRating)))}
              </div>
              <p>
                Based on {reviews.length} customer review
                {reviews.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        )}

        {/* CUSTOMER REVIEW CARDS */}
        <div className="customer-reviews-grid">
          {reviewsLoading ? (
            <p className="reviews-status">LOADING CUSTOMER STORIES...</p>
          ) : reviews.length === 0 ? (
            <p className="reviews-status">
              BE THE FIRST TO SHARE YOUR EXPERIENCE.
            </p>
          ) : (
            reviews.map((review) => (
              <article className="customer-review-card" key={review.id}>
                <div className="customer-review-stars">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </div>

                <p className="customer-review-text">
                  “{review.feedback}”
                </p>

                {/* CUSTOMER T-SHIRT PHOTO */}
                {review.photo_url && (
                  <div className="customer-review-photo">
                    <img
                      src={review.photo_url}
                      alt={`T-shirt shared by ${review.name}`}
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="customer-review-author">
                  <span className="customer-review-avatar">
                    {review.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <h3>{review.name}</h3>
                    <span>
                      {new Date(review.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {/* REVIEW FORM MODAL */}
      {showReviewForm && (
        <div
          className="review-modal-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeReviewForm();
            }
          }}
        >
          <div
            className="review-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
          >
            <button
              type="button"
              className="review-modal-close"
              onClick={closeReviewForm}
              aria-label="Close review form"
            >
              ×
            </button>

            <p className="eyebrow">YOUR VOICE MATTERS</p>
            <h2 id="review-modal-title">SHARE YOUR EXPERIENCE.</h2>
            <p className="review-modal-description">
              Your feedback helps us make SPIB.CO better.
            </p>

            {reviewSuccess ? (
              <div className="review-success">
                <span>✓</span>
                <h3>THANK YOU!</h3>
                <p>{reviewSuccess}</p>
                <button
                  type="button"
                  className="review-submit-button"
                  onClick={closeReviewForm}
                >
                  DONE
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit}>
                <label htmlFor="review-name">YOUR NAME</label>
                <input
                  id="review-name"
                  type="text"
                  placeholder="Enter your name"
                  value={reviewName}
                  onChange={(event) => setReviewName(event.target.value)}
                  minLength={2}
                  maxLength={50}
                  required
                />

                <label>YOUR RATING</label>
                <div
                  className="review-star-picker"
                  role="group"
                  aria-label="Select your rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className={star <= reviewRating ? "selected" : ""}
                      onClick={() => setReviewRating(star)}
                      aria-label={`${star} star${star === 1 ? "" : "s"}`}
                      aria-pressed={reviewRating === star}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <label htmlFor="review-feedback">YOUR EXPERIENCE</label>
                <textarea
                  id="review-feedback"
                  placeholder="Tell us about your experience with SPIB.CO..."
                  value={reviewFeedback}
                  onChange={(event) => setReviewFeedback(event.target.value)}
                  minLength={5}
                  maxLength={1000}
                  rows={5}
                  required
                />

                <p className="review-character-count">
                  {reviewFeedback.length}/1000 characters
                </p>

                {/* CUSTOMER PHOTO UPLOAD */}
                <label htmlFor="review-photo">
                  UPLOAD YOUR T-SHIRT PHOTO
                  <span className="photo-optional"> (OPTIONAL)</span>
                </label>

                <input
                  id="review-photo"
                  className="review-photo-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                />

                <p className="review-photo-hint">
                  JPG, PNG or WEBP · Maximum 5 MB
                </p>

                {reviewPhoto && (
                  <p className="review-photo-selected">
                    ✓ Selected: {reviewPhoto.name}
                  </p>
                )}

                {reviewError && (
                  <p className="review-error">{reviewError}</p>
                )}

                <button
                  type="submit"
                  className="review-submit-button"
                  disabled={reviewSubmitting}
                >
                  {reviewSubmitting
                    ? "SUBMITTING..."
                    : "SUBMIT REVIEW"}
                </button>

                <p className="review-privacy-note">
                  Your review and uploaded photo will be visible to everyone
                  visiting SPIB.CO.
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CONTACT */}
      <section className="contact reveal" id="contact">
        <p className="eyebrow">LET'S CREATE SOMETHING</p>
        <h2>HAVE AN IDEA?</h2>
        <p>Let's bring it to life with SPIB.CO.</p>

        <div className="whatsapp-options">
          <a
            href={whatsapp1}
            target="_blank"
            rel="noopener noreferrer"
            className="main-button"
          >
            WHATSAPP – 1
          </a>
          <a
            href={whatsapp2}
            target="_blank"
            rel="noopener noreferrer"
            className="main-button"
          >
            WHATSAPP – 2
          </a>
        </div>

        <a
          href={instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="instagram-contact"
        >
          <span className="instagram-symbol"></span>
          <span>FOLLOW US ON INSTAGRAM</span>
          <strong>@spib.co ↗</strong>
        </a>

        <p className="contact-note">
          Reach out for custom designs, enquiries and bulk orders.
        </p>
      </section>

      {/* FOOTER */}
      <footer>
        <a href="#home" className="footer-logo-link">
          <img src={spibLogo} alt="SPIB.CO" className="footer-logo" />
        </a>

        <p className="footer-tagline">WEAR YOUR STORY.</p>

        <div className="footer-links">
          <a href="#home">HOME</a>
          <a href="#showcase">OUR WORK</a>
          <a href="#services">SERVICES</a>
          <a href="#contact">CONTACT</a>
          <a
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
          >
            INSTAGRAM ↗
          </a>
        </div>

        <div className="footer-contact">
          <a href={whatsapp1} target="_blank" rel="noopener noreferrer">
            +91 96326 20437
          </a>
          <span>·</span>
          <a href={whatsapp2} target="_blank" rel="noopener noreferrer">
            +91 91487 27378
          </a>
        </div>

        <p className="copyright">
          © 2026 SPIB.CO. ALL RIGHTS RESERVED.
        </p>
      </footer>

      {/* FLOATING WHATSAPP */}
      <div className="floating-whatsapp">
        {showWhatsApp && (
          <div className="whatsapp-popup">
            <div className="popup-header">
              <div>
                <h3>LET'S CONNECT.</h3>
                <p>Choose any WhatsApp number</p>
              </div>
              <button
                className="popup-close"
                onClick={() => setShowWhatsApp(false)}
                aria-label="Close WhatsApp popup"
              >
                ×
              </button>
            </div>

            <a
              href={whatsapp1}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-option"
            >
              <span>01</span>
              <div>
                <strong>WHATSAPP 1</strong>
                <p>+91 96326 20437</p>
              </div>
              <span>↗</span>
            </a>

            <a
              href={whatsapp2}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-option"
            >
              <span>02</span>
              <div>
                <strong>WHATSAPP 2</strong>
                <p>+91 91487 27378</p>
              </div>
              <span>↗</span>
            </a>

            <p className="popup-footer">
              SPIB.CO · WEAR YOUR STORY.
            </p>
          </div>
        )}

        <button
          className="floating-order-button"
          onClick={() => setShowWhatsApp(!showWhatsApp)}
          aria-expanded={showWhatsApp}
        >
          <span>☏</span>
          ORDER NOW
        </button>
      </div>
    </div>
  );
}

export default App;
