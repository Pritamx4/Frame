import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { getApiUrl } from "../config/api";

const usePostActions = ({ setPosts, caption, setCaption, setUpdatePostId, setMenuOpenId }) => {
  const queryClient = useQueryClient();

  const handleDelete = async (postId) => {
    try {
      await axios.delete(getApiUrl(`/api/posts/${postId}`));
      setPosts((currentPosts) => currentPosts.filter((post) => post._id !== postId));
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setMenuOpenId(null);
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const handleUpdate = async (postId) => {
    try {
      await axios.patch(getApiUrl(`/api/posts/${postId}`), { caption });
      setPosts((currentPosts) =>
        currentPosts.map((post) => (post._id === postId ? { ...post, caption } : post))
      );
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      setUpdatePostId(null);
      setCaption("");
      setMenuOpenId(null);
    } catch (error) {
      console.error("Error updating post:", error);
    }
  };

  return { handleDelete, handleUpdate };
};

export default usePostActions;
