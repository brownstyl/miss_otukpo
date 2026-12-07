import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/toastContext";
import { NewsFormSchema, type NewsFormValues } from "@/features/admin/contentSchemas";
import { formatDate } from "@/lib/format";
import type { NewsInput } from "@/types/inputs";
import type { NewsPost } from "@/types/models";

export function NewsEditor({
  news,
  saving,
  onSave,
}: {
  news: NewsPost[];
  saving: boolean;
  onSave: (input: NewsInput) => Promise<boolean>;
}) {
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<string>(news[0]?.id ?? "new");
  const form = useForm<NewsFormValues>({
    resolver: zodResolver(NewsFormSchema),
    defaultValues: { title: "", slug: "", excerpt: "", body: "", status: "draft" },
  });
  const selected = news.find((post) => post.id === selectedId) ?? null;
  const { reset, formState } = form;

  useEffect(() => {
    if (news.length > 0 && selectedId === "new") return;
    if (selectedId !== "new" && !news.some((post) => post.id === selectedId)) {
      setSelectedId(news[0]?.id ?? "new");
    }
  }, [news, selectedId]);

  useEffect(() => {
    reset({
      title: selected?.title ?? "",
      slug: selected?.slug ?? "",
      excerpt: selected?.excerpt ?? "",
      body: selected?.body ?? "",
      status: selected?.status ?? "draft",
    });
  }, [reset, selected]);

  useEffect(() => {
    if (!formState.isDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [formState.isDirty]);

  const select = (id: string) => {
    if (formState.isDirty && !window.confirm("Discard unsaved changes?")) return;
    setSelectedId(id);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    const ok = await onSave({
      id: selected?.id,
      slug: values.slug,
      title: values.title,
      excerpt: values.excerpt,
      body: values.body,
      status: values.status,
      coverImage: selected?.coverImage ?? null,
    });
    if (ok) toast({ title: "News saved", description: "The change is in the audit log.", variant: "success" });
  });

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.4fr] lg:items-start">
      <Card>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-heading-md text-ink-900">Posts</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => select("new")}>
            New post
          </Button>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          {news.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => select(post.id)}
              className={`rounded-control border px-3 py-2 text-left ${
                post.id === selectedId ? "border-gold-500 bg-gold-300/20" : "border-line bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-caption font-semibold text-ink-900">{post.title}</span>
                <Badge variant={post.status === "published" ? "success" : "warning"}>
                  {post.status}
                </Badge>
              </div>
              <span className="mt-1 block text-[0.7rem] text-ink-600">
                {formatDate(post.publishedAt ?? post.createdAt)}
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="text-heading-md text-ink-900">
          {selected ? "Edit post" : "New post"}
        </h3>
        <form className="mt-4 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <Input label="Title" error={formState.errors.title?.message} {...form.register("title")} />
          <Input
            label="Slug"
            hint="Lowercase words joined by hyphens"
            error={formState.errors.slug?.message}
            {...form.register("slug")}
          />
          <Textarea
            label="Excerpt"
            error={formState.errors.excerpt?.message}
            {...form.register("excerpt")}
          />
          <Textarea
            label="Body (Markdown subset)"
            className="min-h-48"
            error={formState.errors.body?.message}
            {...form.register("body")}
          />
          <Select label="Status" {...form.register("status")}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </Select>
          <div>
            <Button type="submit" isLoading={saving}>
              Save post
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
