import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { getApiUrl } from "../config/api";
import useToast from "./useToast";

const usePostActions = ({ setPosts, caption, setCaption, setUpdatePostId, setMenuOpenId }) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = async (postId) => {
    try {
      await axios.delete(getApiUrl(`/api/posts/${postId}`));
      setPosts((currentPosts) => currentPosts.filter((post) => post._id !== postId));
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setMenuOpenId(null);
      toast.success("Shot deleted.");
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error(error.response?.data?.message || "Failed to delete shot.");
    }
  };

  const handleUpdate = async (postId, { category } = {}) => {
    try {
      const payload = { caption };
      if (category) payload.category = category;

      await axios.patch(getApiUrl(`/api/posts/${postId}`), payload);
      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post._id === postId ? { ...post, caption, ...(category ? { category } : {}) } : post
        )
      );
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      setUpdatePostId(null);
      setCaption("");
      setMenuOpenId(null);
      toast.success("Post updated.");
    } catch (error) {
      console.error("Error updating post:", error);
      toast.error(error.response?.data?.message || "Failed to update post.");
    }
  };

  return { handleDelete, handleUpdate };
};

export default usePostActions;
