"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSettings } from "@/contexts/SettingsContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea";


import { Button, Spinner } from "@/components/ui";
import Image from "next/image";
import usePostForm from "@/features/posts/hooks/usePostForm";
import useImageUpload from "@/features/posts/hooks/useImageUpload";
import useEditPost from "@/features/posts/hooks/useEditPost";
import SkeletonLoader from "@/components/ui/SkeletonLoader";

export default function EditJot() {
  const [imageRemoved, setImageRemoved]=  useState(false);
  const { id } = useParams();
  const router = useRouter();

  const { settings } = useSettings();
  const { addNotification } = useNotifications();

  const { post, loading, updating, update } = useEditPost(id);

  const { title, content, setTitle, setContent } = usePostForm(
    settings.autoSave,
  );

  const {
    setSelectedFile,
    selectedFile,
    setImagePreview,
    imagePreview,
    selectImage,
    dragActive,
    removeImage,
    handleDrag,
    handleDrop,
  } = useImageUpload();

  // hydrate form when post loads
  useEffect(() => {
    if (post) {
      setTitle(post.title);
      setContent(post.content);
      // hydrate image preview when editing an existing post
      if (post.image) {
        setImagePreview(post.image);
        setSelectedFile(null);
      }
    }
  }, [post]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await update({
        title,
        content,
        image: imageRemoved ? null : selectedFile || post?.image ,
      });

      router.push("/dashboard/home");
    } catch (err) {
      addNotification(err.message, "error");
    }
  };

  if (loading) {
    return (
        <div className="flex justify-center items-center h-screen w-full">
          <SkeletonLoader />
        </div>
    );
  }

  return (
    <div>
      <section className="flex justify-center items-center max-w-2xl mx-auto">
        <form
          onSubmit={handleSubmit}
          className="bg-gray-200 dark:text-white text-black dark:bg-gray-500/10 dark:shadow-[0_0_20px_rgba(255, 255, 255, 0.1)] shadow-[0_0_20px_rgba(0,0,0,0.7)] rounded-lg p-8 w-[90%] lg:my-10"
        >
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="mb-5"
            required
          />

          <label className="inline-block w-auto max-w-max ring dark:ring-white ring-black px-2 rounded-lg mb-4 text-sm xl:text-base">
            Choose Image
            <Input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files[0];
                setSelectedFile(file);
                setImagePreview(URL.createObjectURL(file));
                setImageRemoved(false);
              }}
            />
          </label>

          {!imagePreview && (
            <div
              className={`w-full h-55 border-2 border-dashed rounded-lg mb-4 flex items-center justify-center cursor-pointer transition-colors ${
                dragActive
                  ? "border-cyan-500 dark:border-cyan-900 bg-cyan-50 dark:bg-black/90"
                  : "border-black dark:border-white bg-cyan-50 dark:bg-black/90"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <p className="text-gray-600 text-center dark:text-gray-100">
                {dragActive ? (
                  "Drop image here"
                ) : (
                  <>
                    <span className="md:hidden">Live preview will be displayed here</span>
                    <span className="hidden md:inline">
                      Drag image here to upload
                    </span>
                  </>
                )}
              </p>
            </div>
          )}

          {imagePreview && (
            <div className="mb-4 xl-text-lg text-center">
              <div
                className="relative w-[95%] max-w-4xl mx-auto mb-3 overflow-hidden rounded-lg"
                style={{ aspectRatio: "16/9" }}
              >
                <Image
                  src={imagePreview}
                  alt="preview"
                  fill
                  className="object-contain"
                />
              </div>
              <Button
                type="button"
                variant="destructive"
                className="bg-red-700 dark:bg-red-850"
                onClick={() => {
                  setImagePreview(null);
                  setSelectedFile(null);
                  setImageRemoved(true);
                }}
              >
                Remove Image
              </Button>
            </div>
          )}

          <Textarea

            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="write your content here...."
            rows="4"
            className="mb-5"
            required
          />

          <Button
            type="submit"
            disabled={updating}
            variant="special"
            className="w-full"
          >
            {updating ? (
              <span className="flex items-center justify-center gap-3">
                Updating... <Spinner size="sm" />
              </span>
            ) : (
              <>Update Jot</>
            )}
          </Button>
        </form>
      </section>
    </div>
  );
}
