
<script setup>
const applicationForm =
 "https://forms.gle/kYATX5K4b1L5JtnH9";
</script>

<template>
  <div class="home-page">

    <!-- NAVBAR -->
    <header class="navbar">
      <div class="nav-container">

        <a href="/" class="brand">
          <div class="brand-logo">OB</div>
          <div class="brand-text">
            <strong>OBPIS</strong>
            <span>BUSINESS PERMIT SYSTEM</span>
          </div>
        </a>

        <nav class="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How It Works</a>
        </nav>

        <router-link to="/login" class="login-link">
          <span>♙</span> Admin Login
        </router-link>

      </div>
    </header>

    <!-- HERO SECTION -->
    <main>

      <section id="home" class="hero">
        <div class="hero-content">

          <div class="welcome-badge">
            BUTUAN CITY • AGUSAN DEL NORTE
          </div>

          <h1>
            Your Business Permit,
            <span>Made Simpler.</span>
          </h1>

          <p class="hero-description">
            Welcome to the Butuan City Agusan del Norte
            Online Business Permit Processing and Issuance
            System. A convenient way to start your business
            permit application online.
          </p>

          <div class="hero-actions">
            <a
              :href="applicationForm"
              target="_blank"
              rel="noopener noreferrer"
              class="apply-button"
            >
              Apply for Business Permit
              <span>→</span>
            </a>

            <a href="#about" class="learn-button">
              Learn More
            </a>
          </div>

          <div class="hero-note">
            <span>✓</span>
            Submit your application online through our official
            application form.
          </div>

        </div>

        <div class="hero-illustration">
          <div class="illustration-circle"></div>

          <div class="government-card">
            <div class="government-icon">🏛️</div>
            <h3>BUSINESS PERMIT</h3>
            <p>Online Application Portal</p>

            <div class="permit-line"></div>
            <div class="permit-line short"></div>

            <div class="permit-stamp">OBPIS</div>
          </div>

          <div class="floating-card">
            <span>✓</span>
            Online Application
          </div>
        </div>
      </section>

      <!-- ABOUT SECTION -->
      <section id="about" class="about-section">

        <div class="section-heading">
          <span class="section-label">ABOUT THE SYSTEM</span>
          <h2>Welcome to OBPIS</h2>
          <p>
            Butuan City Agusan del Norte Online Business Permit.
          </p>
        </div>

        <div class="about-grid">

          <div class="about-card">
            <div class="card-icon">🌐</div>
            <h3>Online Application</h3>
            <p>
              Applicants can submit their business permit
              information through our online Google Form.
            </p>
          </div>

          <div class="about-card">
            <div class="card-icon">📋</div>
            <h3>Application Review</h3>
            <p>
              Submitted applications are reviewed and
              processed by authorized administrators.
            </p>
          </div>

          <div class="about-card">
            <div class="card-icon">✉️</div>
            <h3>Email Verification</h3>
            <p>
              Applicants provide an email address so they
              can be contacted regarding their application.
            </p>
          </div>

        </div>
      </section>

      <!-- HOW IT WORKS -->
      <section id="how-it-works" class="steps-section">

        <div class="section-heading">
          <span class="section-label">APPLICATION GUIDE</span>
          <h2>How to Apply</h2>
          <p>Follow these simple steps to submit your application.</p>
        </div>

        <div class="steps-grid">

          <div class="step">
            <div class="step-number">01</div>
            <h3>Open the Application Form</h3>
            <p>
              Click the Apply for Business Permit button.
            </p>
          </div>

          <div class="step">
            <div class="step-number">02</div>
            <h3>Complete Your Information</h3>
            <p>
              Fill out the required business and personal
              information in the form.
            </p>
          </div>

          <div class="step">
            <div class="step-number">03</div>
            <h3>Provide Your Email</h3>
            <p>
              Enter your email address for application
              communication and verification.
            </p>
          </div>

          <div class="step">
            <div class="step-number">04</div>
            <h3>Submit Your Application</h3>
            <p>
              Submit the completed form for administrator
              review.
            </p>
          </div>

        </div>

        <div class="apply-banner">
          <div>
            <h2>Ready to apply for your business permit?</h2>
            <p>Start your application through our online form.</p>
          </div>

          <a
            :href="applicationForm"
            target="_blank"
            rel="noopener noreferrer"
            class="apply-button"
          >
            Apply Now →
          </a>
        </div>

      </section>

    </main>

    <!-- FOOTER -->
    <footer class="footer">
      <div class="footer-content">
        <div class="footer-brand">
          <strong>OBPIS</strong>
          <p>
            Online Business Permit Processing and Issuance System
          </p>
        </div>

        <div class="footer-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <router-link to="/login">Admin Login</router-link>
        </div>
      </div>

      <div class="copyright">
        © 2026 OBPIS. Butuan City, Agusan del Norte.
        All Rights Reserved.
      </div>
    </footer>

  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.home-page {
  min-height: 100vh;
  font-family: Arial, Helvetica, sans-serif;
  color: #263d2c;
  background: #fff;
}

/* NAVBAR */

.navbar {
  background: white;
  border-bottom: 1px solid #e9eee9;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-container {
  max-width: 1200px;
  margin: auto;
  min-height: 82px;
  padding: 12px 25px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 25px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: #245832;
}

.brand-logo {
  background: #245832;
  color: white;
  width: 45px;
  height: 45px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-weight: bold;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.brand-text strong {
  font-size: 21px;
}

.brand-text span {
  font-size: 9px;
  letter-spacing: 1px;
  color: #87948a;
}

.nav-links {
  display: flex;
  gap: 32px;
}

.nav-links a,
.footer-links a {
  text-decoration: none;
  color: #536257;
  font-size: 13px;
  font-weight: 600;
}

.nav-links a:hover,
.footer-links a:hover {
  color: #245832;
}

.login-link {
  text-decoration: none;
  background: #245832;
  color: white;
  padding: 13px 20px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: bold;
}

/* HERO */

.hero {
  max-width: 1200px;
  min-height: 560px;
  padding: 75px 25px;
  margin: auto;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  align-items: center;
  gap: 45px;
}

.welcome-badge {
  display: inline-block;
  padding: 9px 14px;
  border-radius: 30px;
  background: #e9f3e9;
  color: #367145;
  font-size: 10px;
  font-weight: bold;
  letter-spacing: 1px;
}

.hero h1 {
  max-width: 600px;
  font-size: clamp(38px, 5vw, 58px);
  line-height: 1.13;
  margin: 25px 0 18px;
  color: #1e3927;
}

.hero h1 span {
  display: block;
  color: #438252;
}

.hero-description {
  max-width: 520px;
  line-height: 1.9;
  color: #758078;
  font-size: 15px;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-top: 30px;
}

.apply-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 16px 23px;
  background: #245832;
  color: white;
  text-decoration: none;
  border-radius: 7px;
  font-size: 13px;
  font-weight: bold;
  transition: 0.2s;
}

.apply-button:hover {
  background: #194425;
  transform: translateY(-2px);
}

.learn-button {
  color: #245832;
  border: 1px solid #dce7dc;
  padding: 15px 22px;
  border-radius: 7px;
  text-decoration: none;
  font-size: 13px;
  font-weight: bold;
}

.hero-note {
  margin-top: 25px;
  font-size: 11px;
  color: #7d8980;
}

.hero-note span {
  color: #438252;
  margin-right: 7px;
}

/* ILLUSTRATION */

.hero-illustration {
  min-height: 380px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  background: #edf5ed;
  border-radius: 25px;
  overflow: hidden;
}

.illustration-circle {
  width: 290px;
  height: 290px;
  border-radius: 50%;
  background: #d8e9d9;
  position: absolute;
}

.government-card {
  position: relative;
  z-index: 1;
  width: 260px;
  padding: 30px;
  background: white;
  border-radius: 15px;
  box-shadow: 0 15px 40px rgba(30, 65, 42, 0.12);
  text-align: center;
}

.government-icon {
  font-size: 58px;
}

.government-card h3 {
  font-size: 15px;
  color: #245832;
  margin: 17px 0 7px;
}

.government-card p {
  font-size: 11px;
  color: #849087;
}

.permit-line {
  height: 5px;
  width: 100%;
  background: #e9eee9;
  border-radius: 5px;
  margin-top: 15px;
}

.permit-line.short {
  width: 65%;
  margin: 10px auto;
}

.permit-stamp {
  border: 2px solid #438252;
  color: #438252;
  padding: 7px;
  margin: 20px auto 0;
  width: 90px;
  font-weight: bold;
  transform: rotate(-7deg);
}

.floating-card {
  position: absolute;
  z-index: 2;
  bottom: 30px;
  right: 15px;
  background: white;
  padding: 15px;
  border-radius: 9px;
  box-shadow: 0 8px 25px #00000012;
  font-size: 11px;
  font-weight: bold;
}

.floating-card span {
  color: #438252;
  margin-right: 6px;
}

/* SECTIONS */

.about-section,
.steps-section {
  padding: 85px 25px;
}

.about-section {
  background: #f6f8f5;
}

.section-heading {
  text-align: center;
  margin-bottom: 45px;
}

.section-label {
  color: #438252;
  font-size: 10px;
  font-weight: bold;
  letter-spacing: 2px;
}

.section-heading h2 {
  font-size: 32px;
  margin: 12px 0;
  color: #243d2c;
}

.section-heading p {
  color: #849087;
  font-size: 13px;
}

.about-grid,
.steps-grid {
  max-width: 1100px;
  margin: auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
}

.about-card {
  background: white;
  padding: 30px;
  border-radius: 12px;
  border: 1px solid #e9eee9;
}

.card-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  background: #eaf3ea;
  border-radius: 10px;
  font-size: 23px;
}

.about-card h3,
.step h3 {
  font-size: 16px;
  margin-top: 22px;
  color: #294b32;
}

.about-card p,
.step p {
  font-size: 12px;
  line-height: 1.8;
  color: #849087;
}

/* STEPS */

.steps-grid {
  grid-template-columns: repeat(4, 1fr);
}

.step {
  padding: 15px;
}

.step-number {
  color: #438252;
  font-size: 30px;
  font-weight: bold;
}

/* BANNER */

.apply-banner {
  max-width: 1100px;
  margin: 65px auto 0;
  padding: 35px;
  background: #245832;
  color: white;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.apply-banner h2 {
  font-size: 21px;
  margin: 0 0 10px;
}

.apply-banner p {
  font-size: 12px;
  color: #d4e5d6;
}

.apply-banner .apply-button {
  background: white;
  color: #245832;
  white-space: nowrap;
}

/* FOOTER */

.footer {
  background: #173c25;
  color: white;
  padding: 45px 25px 20px;
}

.footer-content {
  max-width: 1100px;
  margin: auto;
  display: flex;
  justify-content: space-between;
  gap: 25px;
}

.footer-brand strong {
  font-size: 22px;
}

.footer-brand p {
  color: #c1d3c4;
  font-size: 11px;
}

.footer-links {
  display: flex;
  align-items: center;
  gap: 25px;
}

.footer-links a {
  color: #d4e5d6;
}

.copyright {
  max-width: 1100px;
  margin: 35px auto 0;
  padding-top: 20px;
  border-top: 1px solid #ffffff25;
  text-align: center;
  color: #c1d3c4;
  font-size: 10px;
}

/* RESPONSIVE */

@media (max-width: 800px) {
  .nav-container {
    flex-wrap: wrap;
  }

  .nav-links {
    order: 3;
    width: 100%;
    justify-content: center;
    gap: 20px;
  }

  .hero {
    grid-template-columns: 1fr;
    padding-top: 55px;
  }

  .hero-illustration {
    min-height: 320px;
  }

  .about-grid {
    grid-template-columns: 1fr;
  }

  .steps-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .nav-container {
    padding: 12px;
  }

  .brand-text span {
    font-size: 8px;
  }

  .login-link {
    padding: 11px;
    font-size: 11px;
  }

  .nav-links {
    gap: 15px;
  }

  .nav-links a {
    font-size: 11px;
  }

  .hero {
    padding: 45px 18px;
  }

  .hero h1 {
    font-size: 39px;
  }

  .steps-grid {
    grid-template-columns: 1fr;
  }

  .apply-banner,
  .footer-content {
    flex-direction: column;
    align-items: flex-start;
  }

  .apply-banner {
    padding: 25px;
  }

  .government-card {
    width: 230px;
  }
}
</style>
