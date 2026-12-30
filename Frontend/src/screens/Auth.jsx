import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { AlertCircle, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { getApiUrl } from "../config/api";
import BrandIcon from "../components/ui/BrandIcon";
import Loading from "../components/ui/Loading";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import AuthField from "../components/auth/AuthField";

const TABS = [
  { key: "login", label: "Sign In" },
  { key: "register", label: "Register" },
];

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isLogin = searchParams.get("tab") !== "register";

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
  };

  const handleTabChange = (loginState) => {
    setSearchParams({ tab: loginState ? "login" : "register" });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const endpoint = isLogin ? getApiUrl("/api/auth/login") : getApiUrl("/api/auth/register");

    const payload = isLogin
      ? {
          username: formData.username,
          email: formData.username.includes("@") ? formData.username : undefined,
          password: formData.password,
        }
      : formData;

    try {
      const { data } = await axios.post(endpoint, payload);

      if (!data.accessToken) {
        throw new Error("Access token was not received from server.");
      }

      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("isLoggedIn", "true");
      navigate("/feed");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isLogin && err.response?.status === 401
            ? "Invalid credentials."
            : err.message || "Something went wrong. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const lowerError = error.toLowerCase();
  const hasUsernameError = Boolean(error) && (isLogin || lowerError.includes("username"));
  const hasEmailError = Boolean(error) && !isLogin && lowerError.includes("email");
  const hasPasswordError = Boolean(error) && (isLogin || lowerError.includes("password"));

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0A0A] px-4 py-6">
      <EmptyStateCanvas decorationsOnly iconCount={10} />

      <div className="relative z-10 w-full max-w-[400px] border border-[#1E1E1E] bg-[#111111] px-8 pt-9 pb-8">
        {/* Brand Header */}
        <div className="mb-7 flex select-none flex-col items-center text-center">
          <div className="mb-3.5 flex items-center justify-center text-[#EDEDED]">
            <BrandIcon size={44} strokeWidth={1.5} />
          </div>
          <h1 className="m-0 text-[22px] font-bold tracking-[-0.03em] text-[#EDEDED]">
            {isLogin ? "Welcome back" : "Create an account"}
          </h1>
          <p className="mt-1.5 mb-0 text-[13px] text-[#666666]">
            {isLogin
              ? "Sign in to explore your photography feed"
              : "Join the minimal visual archive"}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="mb-6 flex border border-[#1F1F1F] bg-[#0A0A0A] p-[3px]">
          {TABS.map(({ key, label }) => {
            const active = (key === "login") === isLogin;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleTabChange(key === "login")}
                className={`flex-1 border-none py-[9px] text-xs transition-all duration-150 ${
                  active
                    ? "bg-[#1E1E1E] font-semibold text-[#EDEDED]"
                    : "bg-transparent font-medium text-[#666666]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-[18px] flex items-start gap-2.5 border border-[#7F1D1D]/70 border-l-2 border-l-red-500 bg-red-600/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#FCA5A5]"
          >
            <AlertCircle
              size={14}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        {/* Form Fields */}
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <AuthField
            label={isLogin ? "Username or Email" : "Username"}
            name="username"
            placeholder={isLogin ? "Enter your username or email" : "Choose a username"}
            value={formData.username}
            onChange={handleChange}
            hasError={hasUsernameError}
            icon={<UserRound size={15} strokeWidth={1.5} aria-hidden="true" />}
          />

          {!isLogin && (
            <AuthField
              label="Email Address"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              hasError={hasEmailError}
              icon={<Mail size={15} strokeWidth={1.5} aria-hidden="true" />}
            />
          )}

          <AuthField
            label="Password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            hasError={hasPasswordError}
            icon={<Lock size={15} strokeWidth={1.5} aria-hidden="true" />}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 flex border-none bg-transparent p-1 text-[#555555] transition-colors duration-150 hover:text-[#EDEDED]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={15} strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Eye size={15} strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            }
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center gap-2 border-none bg-[#EDEDED] px-[18px] py-3 text-[13px] font-semibold text-[#0A0A0A] transition-colors duration-150 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-[#EDEDED]"
          >
            {loading ? "Please wait…" : isLogin ? "Sign In" : "Create Account"}
          </button>
        </form>

        {/* Footer Switcher */}
        <div className="mt-6 border-t border-[#1C1C1C] pt-[18px] text-center">
          <p className="m-0 text-xs text-[#666666]">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => handleTabChange(!isLogin)}
              className="border-none bg-transparent p-0 text-xs font-semibold text-[#EDEDED] underline"
            >
              {isLogin ? "Register" : "Sign in"}
            </button>
          </p>
        </div>
      </div>

      {loading && <Loading />}
    </div>
  );
};

export default Auth;
