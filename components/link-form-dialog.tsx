"use client";

import { Pencil, Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createLink, updateLink } from "@/app/dashboard/actions";
import type { FieldErrors } from "@/app/dashboard/schemas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

type LinkFormDialogProps = {
  link?: { id: number; originalUrl: string; shortCode: string };
};

export function LinkFormDialog({ link }: LinkFormDialogProps) {
  const isEdit = link !== undefined;
  const [open, setOpen] = useState(false);
  const [originalUrl, setOriginalUrl] = useState(link?.originalUrl ?? "");
  const [shortCode, setShortCode] = useState(link?.shortCode ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setOriginalUrl(link?.originalUrl ?? "");
      setShortCode(link?.shortCode ?? "");
      setErrors({});
    }
  }

  function onSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = link
        ? await updateLink({ id: link.id, originalUrl, shortCode })
        : await createLink({
            originalUrl,
            shortCode: shortCode.trim() === "" ? undefined : shortCode,
          });

      if (result.success) {
        toast.success(isEdit ? "Link updated" : "Link created");
        setOpen(false);
        return;
      }
      setErrors(result.fieldErrors ?? {});
      if (!result.fieldErrors) toast.error(result.error);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          isEdit ? (
            <Button variant="ghost" size="icon-sm" aria-label="Edit link" />
          ) : (
            <Button />
          )
        }
      >
        {isEdit ? (
          <Pencil />
        ) : (
          <>
            <Plus data-icon="inline-start" />
            New link
          </>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit link" : "Create link"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update the destination or the short code."
                : "Paste a long URL to get a short link."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field data-invalid={errors.originalUrl ? true : undefined}>
              <FieldLabel htmlFor="originalUrl">Destination URL</FieldLabel>
              <Input
                id="originalUrl"
                type="url"
                placeholder="https://example.com/a/very/long/url"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                aria-invalid={errors.originalUrl ? true : undefined}
                required
              />
              <FieldError>{errors.originalUrl?.[0]}</FieldError>
            </Field>
            <Field data-invalid={errors.shortCode ? true : undefined}>
              <FieldLabel htmlFor="shortCode">Short code</FieldLabel>
              <Input
                id="shortCode"
                placeholder={isEdit ? undefined : "Leave empty to generate"}
                value={shortCode}
                onChange={(e) => setShortCode(e.target.value)}
                aria-invalid={errors.shortCode ? true : undefined}
                required={isEdit}
              />
              <FieldDescription>
                3–32 letters, numbers, dashes or underscores.
              </FieldDescription>
              <FieldError>{errors.shortCode?.[0]}</FieldError>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner data-icon="inline-start" />}
              {isEdit ? "Save changes" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
