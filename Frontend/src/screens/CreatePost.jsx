import { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, MessageSquare, Send, Tag, Upload } from "lucide-react";
import { getApiUrl } from "../config/api";
import { POST_CATEGORIES } from "../constants/categories";
import Loading from "../components/ui/Loading";
import ImageUploadZone from "../components/create-post/ImageUploadZone";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import useToast from "../hooks/useToast";

const CreatePost = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const [category, setCategory] = useState("");
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timer);
  }, [error]);

  const goBack = () => {
    const from = location.state?.from;
    if (from && from !== "/create" && !from.startsWith("/auth")) {
      navigate(from, { replace: true });
    } else if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/feed", { replace: true });
    }
  };

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        await axios.get(getApiUrl("/api/profiles/me"), {
          withCredentials: true,
        });

        if (isMounted) {
          setAuthChecked(true);
        }
      } catch (error) {
        console.error("Error checking authentication:", error);
        if (isMounted) {
          navigate("/auth?tab=login", { replace: true });
        }
      }
    };
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      setPreview(null);
      setFileName("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      setPreview(null);
      setFileName("");
      return;
    }

    setError("");
    setFileName(file.name);

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (loading) return;
    const form = e.currentTarget;
    const image = form.elements.image.files[0];
    if (!image) {
      setError("Please select an image.");
      return;
    }
    if (!category) {
      setError("Please select a category so creators can discover your shot.");
      return;
    }
    setLoading(true);
    setError("");
    const formData = new FormData(form);
    formData.set("category", category);

    try {
      await axios.post(getApiUrl("/api/posts"), formData);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Shot published!");
      goBack();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!authChecked) return <Loading />;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-5 py-10">
      <EmptyStateCanvas decorationsOnly iconCount={10} />
      <div className="relative z-10 w-full max-w-[480px]">
        {/* Header */}
        <div className="mb-7">
          <div className="mb-1.5 flex items-center gap-2">
            <Upload size={14} strokeWidth={1.75} className="text-faint" aria-hidden="true" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
              New Publication
            </span>
          </div>
          <h1 className="m-0 text-2xl font-bold tracking-[-0.02em] text-ink">Upload Photo</h1>
          <p className="mt-1.5 mb-0 text-[13px] text-subtle">
            Share a photograph with the community.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2 rounded-lg border border-red-600/20 bg-red-600/8 px-3.5 py-2.5 text-xs text-danger"
          >
            <AlertCircle size={13} strokeWidth={2} className="shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        <form className="flex flex-col gap-5" onSubmit={submitHandler}>
          <ImageUploadZone preview={preview} fileName={fileName} onFileChange={handleFileChange} />

          {/* Caption */}
          <div>
            <label
              htmlFor="caption"
              className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-subtle"
            >
              <MessageSquare size={12} strokeWidth={2} aria-hidden="true" />
              Caption
              <span className="font-normal text-faint">— optional</span>
            </label>
            <textarea
              id="caption"
              name="caption"
              placeholder="Write a caption or photography notes…"
              className="h-[88px] w-full resize-none rounded-xl border border-line-subtle bg-surface px-3.5 py-3 text-[13px] text-ink outline-none transition-colors duration-150 focus:border-line-strong"
            />
          </div>

          {/* Category (required) */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-subtle">
              <Tag size={12} strokeWidth={2} aria-hidden="true" />
              Category
              <span className="text-danger" aria-hidden="true">
                *
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Post category">
              {POST_CATEGORIES.map((item) => {
                const active = category === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCategory(item.value);
                      if (error) setError("");
                    }}
                    className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                      active
                        ? "border-ink bg-ink font-semibold text-bg"
                        : "border-line bg-surface text-muted hover:border-line-2 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-surface-2" />

          {/* Actions */}
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={goBack}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-line-subtle bg-transparent px-4 py-[11px] text-[13px] font-medium text-subtle transition-colors duration-150 hover:border-line-strong hover:text-ink"
            >
              <ArrowLeft size={13} strokeWidth={2} aria-hidden="true" />
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex flex-2 items-center justify-center gap-2 rounded-[10px] border-none bg-ink px-4 py-[11px] text-[13px] font-semibold text-bg transition-colors duration-150 hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-ink"
            >
              {loading ? (
                "Publishing…"
              ) : (
                <>
                  <Send size={14} strokeWidth={2} aria-hidden="true" />
                  Publish to Feed
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      {loading && <Loading />}
    </main>
  );
};

export default CreatePost;
