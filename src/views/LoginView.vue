<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../api";

const router = useRouter();

const identifier = ref("");
const password = ref("");
const message = ref("");
const loading = ref(false);
const showPassword = ref(false);

async function handleLogin() {
    message.value = "";

    if (!identifier.value || !password.value) {
        message.value = "Please enter your username/email and password.";
        return;
    }

    loading.value = true;

    try {
        const response = await api.post("/auth/login", {
            identifier: identifier.value,
            password: password.value
        });

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        // CHECK ROLE BEFORE ROUTING
        if (response.data.user.role === "admin") {
            router.push("/dashboard");
        } else {
            alert("Login successful. You are an Applicant.");
            router.push("/"); // Send applicants to the Home page
        }

    } catch (error) {
        message.value =
            error.response?.data?.message ||
            "Unable to connect to the server.";

    } finally {
        loading.value = false;
    }
}


async function handleGoogleLogin(response) {
    message.value = "";
    loading.value = true;

    try {
        const result = await api.post("/auth/google", {
            credential: response.credential
        });

        localStorage.setItem("token", result.data.token);
        localStorage.setItem("user", JSON.stringify(result.data.user));

        // CHECK ROLE BEFORE ROUTING
        if (result.data.user.role === "admin") {
            router.push("/dashboard");
        } else {
            alert("Login successful. You are an Applicant.");
            router.push("/"); // Send applicants to the Home page
        }

    } catch (error) {
        message.value =
            error.response?.data?.message ||
            "Google login failed. Please try again.";

    } finally {
        loading.value = false;
    }
}

onMounted(() => {
    const script = document.createElement("script");

    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = () => {
        if (!window.google) {
            message.value = "Unable to load Google Sign-In.";
            return;
        }

        window.google.accounts.id.initialize({
            client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
            callback: handleGoogleLogin
        });

        window.google.accounts.id.renderButton(
            document.getElementById("google-button"),
            {
                theme: "outline",
                size: "large",
                shape: "rectangular",
                text: "continue_with",
                width: 320
            }
        );
    };

    document.head.appendChild(script);
});

</script>

<template>
    <div class="login-page">

        <div class="login-container">

            <!-- LEFT BRANDING PANEL -->
            <section class="branding-panel">

                <div class="brand-content">

                    <div class="brand-logo">
                        <span>OB</span>
                    </div>

                    <h1>OBPIS</h1>

                    <h2>
                        Online Business Permit
                        Processing and Issuance System
                    </h2>

                    <div class="brand-line"></div>

                    <p>
                        A simpler and faster way to process your
                        business permits online.
                    </p>

                    <div class="building-art">
                        <div class="building-roof"></div>

                        <div class="building">
                            <div class="building-top"></div>

                            <div class="building-columns">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>

                            <div class="building-door"></div>
                        </div>

                        <div class="building-base"></div>
                    </div>

                </div>

                <div class="branding-footer">
                    <span>SECURE ONLINE SERVICES</span>
                    <span>© 2026 OBPIS</span>
                </div>

            </section>

            <!-- RIGHT LOGIN PANEL -->
            <section class="login-panel">

                <div class="login-content">

                    <div class="mobile-logo">
                        <div class="mobile-logo-icon">OB</div>
                        <span>OBPIS</span>
                    </div>

                    <div class="welcome-text">
                        <span class="welcome-label">WELCOME!!!</span>

                        <h2>Sign in to your account</h2>

                        <p>
                            Enter your credentials to access the
                            business permit portal.
                        </p>
                    </div>

                    <form @submit.prevent="handleLogin">

                        <div class="form-group">
                            <label for="identifier">
                                Username or Email
                            </label>

                            <div class="input-wrapper">
                                <span class="input-icon">✉</span>

                                <input
                                    id="identifier"
                                    v-model="identifier"
                                    type="text"
                                    placeholder="Enter username or email"
                                    autocomplete="username"
                                    required
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="password">
                                Password
                            </label>

                            <div class="input-wrapper">
                                <span class="input-icon">♙</span>

                                <input
                                    id="password"
                                    v-model="password"
                                    :type="showPassword ? 'text' : 'password'"
                                    placeholder="Enter your password"
                                    autocomplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    class="password-toggle"
                                    @click="showPassword = !showPassword"
                                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                                >
                                    {{ showPassword ? "Hide" : "Show" }}
                                </button>
                            </div>
                        </div>

                        <div v-if="message" class="error-message">
                            <span>!</span>
                            {{ message }}
                        </div>

                        <button
                            type="submit"
                            class="login-button"
                            :disabled="loading"
                        >
                            {{ loading ? "Signing in..." : "Sign In" }}
                            <span v-if="!loading">→</span>
                        </button>

                    </form>

                    <div class="google-divider">
    <span>OR CONTINUE WITH</span>
</div>

<div class="google-login">
    <div id="google-button"></div>
</div>

                    <div class="security-note">
                        <span class="security-icon">✓</span>
                        Your account and information are protected.
                    </div>

                </div>

                <div class="login-footer">
                    <span>OBPIS Online Portal</span>
                    <span>Business Permit Services</span>
                </div>

            </section>

        </div>

    </div>
</template>

<style scoped>
* {
    box-sizing: border-box;
}

.login-page {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 35px;
    background:
        radial-gradient(circle at 10% 10%, #e1eee3, transparent 35%),
        #f2f5f1;
    font-family: Arial, Helvetica, sans-serif;
}

.login-container {
    width: 100%;
    max-width: 1100px;
    min-height: 650px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    background: white;
    border-radius: 18px;
    overflow: hidden;
    box-shadow: 0 18px 55px rgba(30, 65, 42, 0.12);
}

/* BRANDING PANEL */

.branding-panel {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 55px 50px 30px;
    color: white;
    background: linear-gradient(145deg, #245832, #163d26);
}

.branding-panel::before {
    content: "";
    position: absolute;
    width: 350px;
    height: 350px;
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 50%;
    right: -150px;
    top: -130px;
}

.branding-panel::after {
    content: "";
    position: absolute;
    width: 260px;
    height: 260px;
    border: 1px solid rgba(255,255,255,0.10);
    border-radius: 50%;
    left: -140px;
    bottom: -100px;
}

.brand-content {
    position: relative;
    z-index: 1;
}

.brand-logo {
    width: 55px;
    height: 55px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 2px solid rgba(255,255,255,0.8);
    border-radius: 13px;
    font-size: 19px;
    font-weight: 800;
    margin-bottom: 25px;
}

.brand-content h1 {
    font-size: 42px;
    letter-spacing: 3px;
    margin: 0 0 12px;
}

.brand-content h2 {
    max-width: 370px;
    font-size: 19px;
    line-height: 1.5;
    font-weight: 500;
    margin: 0;
    color: #e0eee3;
}

.brand-line {
    width: 55px;
    height: 4px;
    background: #a8d5a9;
    margin: 25px 0;
    border-radius: 5px;
}

.brand-content p {
    max-width: 350px;
    line-height: 1.8;
    color: #d0e1d3;
    font-size: 14px;
}

/* BUILDING ILLUSTRATION */

.building-art {
    height: 230px;
    margin-top: 35px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    opacity: 0.9;
}

.building-roof {
    width: 230px;
    height: 0;
    border-left: 35px solid transparent;
    border-right: 35px solid transparent;
    border-bottom: 45px solid #d9e8d9;
}

.building {
    width: 180px;
    height: 125px;
    background: #e7efe5;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
}

.building-top {
    height: 13px;
    width: 100%;
    background: #aac8ac;
}

.building-columns {
    width: 100%;
    display: flex;
    justify-content: space-evenly;
    padding-top: 12px;
}

.building-columns span {
    width: 17px;
    height: 70px;
    background: #aac8ac;
    border-radius: 4px 4px 0 0;
}

.building-door {
    position: absolute;
    bottom: 0;
    width: 35px;
    height: 53px;
    background: #245832;
    border: 4px solid #aac8ac;
    border-bottom: none;
}

.building-base {
    width: 220px;
    height: 12px;
    background: #aac8ac;
}

.branding-footer {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    gap: 10px;
    font-size: 10px;
    letter-spacing: 1px;
    color: #c3d9c6;
}

/* LOGIN PANEL */

.login-panel {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 70px 65px 30px;
}

.login-content {
    width: 100%;
    max-width: 390px;
    margin: auto;
}

.welcome-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 2px;
    color: #438252;
}

.welcome-text h2 {
    font-size: 27px;
    color: #263d2c;
    margin: 12px 0 10px;
}

.welcome-text p {
    color: #858b86;
    font-size: 13px;
    line-height: 1.6;
    margin-bottom: 35px;
}

/* INPUT FIELDS */

.form-group {
    margin-bottom: 22px;
}

.form-group label {
    display: block;
    color: #34453a;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 9px;
}

.input-wrapper {
    height: 50px;
    display: flex;
    align-items: center;
    border: 1px solid #dfe6df;
    background: #f9fbf9;
    border-radius: 8px;
    transition: 0.2s;
}

.input-wrapper:focus-within {
    border-color: #438252;
    box-shadow: 0 0 0 3px rgba(67,130,82,0.10);
    background: white;
}

.input-icon {
    width: 42px;
    text-align: center;
    color: #6a9674;
    font-size: 17px;
}

.input-wrapper input {
    width: 100%;
    height: 100%;
    border: none;
    outline: none;
    background: transparent;
    color: #28392d;
    font-size: 13px;
    padding: 0 10px 0 0;
}

.input-wrapper input::placeholder {
    color: #aab2ab;
}

.password-toggle {
    border: none;
    background: transparent;
    color: #438252;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    padding: 10px;
}

/* LOGIN BUTTON */

.login-button {
    width: 100%;
    height: 51px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    border: none;
    border-radius: 8px;
    background: #245832;
    color: white;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    margin-top: 25px;
    transition: 0.2s;
}

.login-button:hover {
    background: #194425;
    transform: translateY(-1px);
    box-shadow: 0 5px 15px rgba(36,88,50,0.2);
}

.login-button:disabled {
    opacity: 0.65;
    cursor: not-allowed;
    transform: none;
}

/* ERROR AND SECURITY */

.error-message {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 11px;
    color: #c0392b;
    background: #fff1ef;
    border: 1px solid #f5d1cc;
    border-radius: 7px;
    font-size: 12px;
}

.error-message span {
    width: 18px;
    height: 18px;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    background: #c0392b;
    color: white;
    font-weight: bold;
}

.security-note {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #89938b;
    font-size: 11px;
    margin-top: 30px;
}

.security-icon {
    width: 17px;
    height: 17px;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    background: #e5f1e7;
    color: #438252;
    font-weight: bold;
}

.login-footer {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    color: #a0a7a1;
    font-size: 10px;
    border-top: 1px solid #edf0ed;
    padding-top: 20px;
}

.mobile-logo {
    display: none;
}

/* RESPONSIVE DESIGN */

@media (max-width: 800px) {
    .login-page {
        padding: 20px;
    }

    .login-container {
        grid-template-columns: 1fr;
        max-width: 480px;
        min-height: auto;
    }

    .branding-panel {
        display: none;
    }

    .login-panel {
        padding: 45px 35px 25px;
        min-height: 580px;
    }

    .mobile-logo {
        display: flex;
        align-items: center;
        gap: 12px;
        color: #245832;
        font-size: 21px;
        font-weight: 800;
        margin-bottom: 40px;
    }

    .mobile-logo-icon {
        width: 42px;
        height: 42px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        color: white;
        background: #245832;
        font-size: 15px;
    }
}

@media (max-width: 480px) {
    .login-page {
        padding: 12px;
    }

    .login-panel {
        padding: 35px 22px 22px;
    }

    .welcome-text h2 {
        font-size: 23px;
    }

    .login-footer {
        font-size: 9px;
    }
}

.google-divider {
    display: flex;
    align-items: center;
    gap: 15px;
    margin: 25px 0 20px;
    color: #9aa39b;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
}

.google-divider::before,
.google-divider::after {
    content: "";
    flex: 1;
    height: 1px;
    background: #e5eae5;
}

.google-login {
    display: flex;
    justify-content: center;
    width: 100%;
    min-height: 40px;
}
</style>