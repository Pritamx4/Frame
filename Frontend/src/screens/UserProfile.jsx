import axios from "axios";
import { useEffect, useState } from "react";
import { getApiUrl } from "../config/api";
import Loading from "../components/Loading";

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [posts, setPosts] = useState([]);
    const [postsLoading, setPostsLoading] = useState(true);

    const handleShare = async () => {
        const profileUrl = window.location.origin + `/profile/${user.username}`;

        try {
            if (navigator.share) {
                await navigator.share({
                    title: `${profile.nickname || user.username}'s Profile`,
                    text: `Check out ${profile.nickname || user.username}'s profile on Frame!`,
                    url: profileUrl,
                });
            } else {
                await navigator.clipboard.writeText(profileUrl);
                alert("Profile link copied!");
            }
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("Share failed:", error);
            }
        }
    };

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const response = await axios.get(getApiUrl("/api/profile/me"));

                setUser(response.data.user);
                setProfile(response.data.profile);

                const postsResponse = await axios.get(
                    getApiUrl("/api/posts/me"),
                );

                setPosts(postsResponse.data.posts || []);
            } catch (error) {
                console.error("Error fetching user profile:", error);

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("isLoggedIn");
                    window.location.href = "/auth?tab=login";
                    return;
                }

                setError("Failed to fetch user profile");
            } finally {
                {
                    /* User Posts */
                }
                <div className="w-full mt-8">
                    <h2 className="text-xl font-bold mb-6">Posts</h2>

                    {postsLoading ? (
                        <Loading />
                    ) : posts.length === 0 ? (
                        <p className="text-gray-500 text-center py-10">
                            No posts yet.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {posts.map((post) => (
                                <div
                                    key={post._id}
                                    className="aspect-square overflow-hidden rounded-xl bg-white/5"
                                >
                                    <img
                                        src={post.imageUrl}
                                        alt={post.caption || "User post"}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>;
                setLoading(false);
                setPostsLoading(false);
            }
        };

        fetchUserProfile();
    }, []);

    if (loading) return <Loading />;
    if (!user || !profile) {
        return <div>{error || "Profile Not Found"}</div>;
    }

    return (
        <div className="w-full">
            {/* Banner */}
            <div className="relative">
                <img
                    src={profile.banner || "./mclarenw1.jpeg"}
                    alt="Banner"
                    className="w-full h-64 object-cover"
                />
            </div>

            {/* Profile Picture Section */}
            <div className="relative">
                <div className="absolute -top-20 left-8">
                    <div className="w-44 h-44 rounded-full border-8 border-black bg-gray-100">
                        <img
                            src={profile.avatar || "./mclarenw1.jpeg"}
                            alt="Profile"
                            className="w-full h-full rounded-full object-cover"
                        />
                    </div>
                </div>
            </div>

            <div className="w-full px-8 pb-8">
                <div className="flex justify-end gap-4 py-4">
                    <button
                        onClick={() => alert("Follow clicked")}
                        className="flex h-12 w-24 items-center justify-center rounded-full border-2 border-white text-white"
                    >
                        Follow
                    </button>
                    <button
                        onClick={handleShare}
                        className="flex h-12 w-24 items-center justify-center rounded-full border-2 border-white text-white"
                    >
                        Share
                    </button>
                </div>

                <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-start md:justify-between ">
                    <div className="min-w-0 md:w-1/2">
                        <h1 className="text-3xl font-bold">
                            {profile.nickname || user.username}
                        </h1>
                        <p className="mt-1 font-semibold text-gray-600">
                            @{user.username || "Unknown"}
                        </p>
                        <p className="mt-4">
                            {profile.bio || "No bio available."}
                        </p>
                        <p className="mt-2 text-gray-600">
                            {profile.location || "No location available."} ·{" "}
                            {profile.skills?.length
                                ? profile.skills.join(", ")
                                : "No skills available."}
                        </p>
                    </div>

                    <div className="flex h-20 w-full max-w-100 items-center rounded-2xl border border-white/20 bg-white/6 md:mt-16 md:w-100 md:justify-end">
                        <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
                            <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                                {profile.postsCount || 0}
                            </p>
                            <p className="mt-2 text-sm leading-none text-white/70">
                                Posts
                            </p>
                        </div>
                        <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
                            <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                                {profile.followers || 0}
                            </p>
                            <p className="mt-2 text-sm leading-none text-white/70">
                                Followers
                            </p>
                        </div>
                        <div className="flex h-12 flex-1 flex-col items-center justify-center">
                            <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                                {profile.following || 0}
                            </p>
                            <p className="mt-2 text-sm leading-none text-white/70">
                                Following
                            </p>
                        </div>
                    </div>
                </div>
                <hr className="w-full border-0 h-px bg-gray-300 dark:bg-gray-700 my-6" />

                {/* User Posts */}
                <div className="w-full mt-8">
                    <h2 className="text-xl font-bold mb-6">Posts</h2>

                    {postsLoading ? (
                        <Loading />
                    ) : posts.length === 0 ? (
                        <p className="text-gray-500 text-center py-10">
                            No posts yet.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {posts.map((post) => (
                                <div
                                    key={post._id}
                                    className="group relative aspect-square overflow-hidden rounded-xl bg-white/5"
                                >
                                    <img
                                        src={post.image}
                                        alt={post.caption || "User post"}
                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />

                                    {post.caption && (
                                        <div className="absolute inset-0 flex items-end bg-black/0 p-4 opacity-0 transition-all duration-200 group-hover:bg-black/60 group-hover:opacity-100">
                                            <p className="text-sm text-white line-clamp-3">
                                                {post.caption}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
export default UserProfile;
