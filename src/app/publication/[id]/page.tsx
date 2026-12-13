"use client";

import { Newspaper } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Comments, PostCard } from "@/components/shared";
import { Btn, Empty, Header } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Publication() {
  const { id } = useParams<{ id: string }>();
  const post = useStore((s) => s.posts.find((p) => p.id === id));
  return (
    <div className="flex min-h-full flex-col bg-white">
      <Header title="Publication" />
      {!post ? (
        <Empty icon={<Newspaper size={30} />} title="Publication introuvable" text="Elle a peut-être été supprimée par son auteur." action={<Link href="/accueil"><Btn size="md">Retour au fil</Btn></Link>} />
      ) : (
        <>
          <PostCard post={post} full />
          <div className="flex-1 border-t-8 border-mist px-5 pt-4"><Comments scope="post" targetId={post.id} comments={post.comments} /></div>
        </>
      )}
    </div>
  );
}
