"use client";

import { HeartIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState, useTransition } from "react";
import { toggleLikeAction, getLikeStatusAction, submitCommentAction } from "@/app/actions/social";
import type { ItemComment } from "@/lib/data";

const DEVICE_ID_KEY = "cofengo_device_id";

function getOrCreateDeviceId(): string {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export default function ItemSocial({
  itemId,
  initialLikeCount,
  comments,
}: {
  itemId: string;
  initialLikeCount: number;
  comments: ItemComment[];
}) {
  const [deviceId] = useState<string | null>(() =>
    typeof window !== "undefined" ? getOrCreateDeviceId() : null
  );
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isLikePending, startLikeTransition] = useTransition();
  const [showComments, setShowComments] = useState(false);
  const [formState, setFormState] = useState<{ ok: boolean; message: string } | null>(null);
  const [isSubmitting, startSubmitTransition] = useTransition();

  useEffect(() => {
    if (!deviceId) return;
    let cancelled = false;
    getLikeStatusAction(itemId, deviceId)
      .then((status) => {
        if (!cancelled) {
          setLiked(status.liked);
          setLikeCount(status.count);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [itemId, deviceId]);

  const handleToggleLike = () => {
    if (!deviceId || isLikePending) return;
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount((c) => c + (nextLiked ? 1 : -1));
    startLikeTransition(async () => {
      try {
        const result = await toggleLikeAction(itemId, deviceId);
        setLiked(result.liked);
        setLikeCount(result.count);
      } catch {
        setLiked(!nextLiked);
        setLikeCount((c) => c - (nextLiked ? 1 : -1));
      }
    });
  };

  const handleSubmitComment = (formData: FormData) => {
    startSubmitTransition(async () => {
      const result = await submitCommentAction(formData);
      setFormState(result);
    });
  };

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
      <button
        type="button"
        onClick={handleToggleLike}
        disabled={!deviceId}
        aria-label={liked ? "Beğeniyi kaldır" : "Beğen"}
        className={`flex items-center gap-1 rounded-full border px-2.5 py-1 transition-colors ${
          liked
            ? "border-caramel bg-caramel/10 text-caramel-dark"
            : "border-cardline text-espresso-light hover:border-caramel"
        }`}
      >
        <HeartIcon size={15} weight={liked ? "fill" : "regular"} />
        <span>{likeCount}</span>
      </button>

      <button
        type="button"
        onClick={() => setShowComments((v) => !v)}
        className="text-espresso-light hover:text-caramel-dark"
      >
        {comments.length > 0 ? `${comments.length} yorum` : "Yorum yap"}
      </button>

      {showComments && (
        <div className="mt-1 w-full rounded-xl border border-cardline bg-cream-dark/30 p-3">
          {comments.length > 0 && (
            <ul className="space-y-2">
              {comments.map((c) => (
                <li key={c.id} className="text-sm">
                  <span className="font-semibold text-espresso">{c.authorName}</span>{" "}
                  <span className="text-espresso-light">{c.comment}</span>
                </li>
              ))}
            </ul>
          )}

          <form
            action={handleSubmitComment}
            className={comments.length > 0 ? "mt-3 space-y-2" : "space-y-2"}
          >
            <input type="hidden" name="itemId" value={itemId} />
            <input
              name="authorName"
              placeholder="Adınız"
              required
              maxLength={60}
              className="w-full rounded-lg border border-cardline bg-cream px-3 py-1.5 text-sm text-espresso"
            />
            <textarea
              name="comment"
              placeholder="Yorumunuz..."
              required
              maxLength={500}
              rows={2}
              className="w-full rounded-lg border border-cardline bg-cream px-3 py-1.5 text-sm text-espresso"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-espresso px-3 py-1.5 text-xs font-semibold text-cream hover:bg-espresso-light disabled:opacity-60"
            >
              {isSubmitting ? "Gönderiliyor..." : "Yorumu Gönder"}
            </button>
            {formState && (
              <p className={`text-xs ${formState.ok ? "text-sage" : "text-red-600"}`}>
                {formState.message}
              </p>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
