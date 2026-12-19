"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { fieldClassName } from "@/components/ui/field-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export type ComposerLead = {
  id: string;
  name: string;
  email: string | null;
};

export type ComposerMailbox = { id: string; label: string };

type EmailComposerProps = {
  open: boolean;
  onClose: () => void;
  onSent?: () => void;
  lead: ComposerLead;
  // The mailbox it's sent from
  mailboxId: string | null;
  // With these, the mailbox can be changed. `mailboxId` is picked at first.
  mailboxes?: ComposerMailbox[];
  templates: ComposerTemplate[];
};

export type ComposerTemplate = {
  id: string;
  name: string;
  subject: string;
  bodyHtml: string | null;
  bodyText: string | null;
};

const htmlToPlainText = (html: string) =>
  html
    .replace(
      /<a [^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi,
      (_match, href: string, text: string) => {
        const label = text.replace(/<[^>]+>/g, "").trim();
        if (!label) {
          return href;
        }
        return label === href ? href : `${label} (${href})`;
      }
    )
    .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, " | ")
    .replace(/<\/tr>/gi, "\n")
    .replace(/<\/?(table|tbody|thead)>/gi, "\n")
    .replace(/<\/?(p|div|section|h[1-6])>/gi, "\n\n")
    .replace(/<li>\s*/gi, "- ")
    .replace(/<\/li>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(ul|ol)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

const plainTextToHtml = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, "<br />")}</p>`)
    .join("");

const EmailComposer = ({
  open: isOpen,
  onClose,
  onSent,
  lead,
  mailboxId,
  mailboxes,
  templates
}: EmailComposerProps) => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [pickedMailboxId, setPickedMailboxId] = useState<string | null>(null);
  const workspaceEmailId = pickedMailboxId ?? mailboxId;

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  );
  const [subject, setSubject] = useState("");
  const [textBody, setTextBody] = useState("");
  const [htmlBody, setHtmlBody] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setPickedMailboxId(null);
      setSelectedTemplateId(null);
      setSubject("");
      setTextBody("");
      setHtmlBody(null);
      setFeedback(null);
      setError(null);
    }
  }, [isOpen]);

  const applyTemplate = (templateId: string) => {
    const template = templates.find((tpl) => tpl.id === templateId);
    if (!template) {
      return;
    }

    try {
      setSubject(template.subject);
      const plainText = template.bodyText?.trim().length
        ? template.bodyText
        : template.bodyHtml
        ? htmlToPlainText(template.bodyHtml)
        : "";
      setTextBody(plainText);
      setHtmlBody(template.bodyHtml ?? null);
      setFeedback(null);
      setError(null);
    } catch (templateError) {
      console.error(
        "[email-composer] template generation error",
        templateError
      );
      setError("Unable to generate the email template. Please try again.");
    }
  };

  const handleTemplateChange = (value: string) => {
    setSelectedTemplateId(value);
    applyTemplate(value);
  };

  const handleSend = async () => {
    if (!workspaceEmailId) {
      setError(
        mailboxes
          ? "Choose the mailbox to send from."
          : "No workspace mailbox is assigned to you. Contact an administrator."
      );
      return;
    }

    const trimmedSubject = subject.trim();
    const trimmedTextBody = textBody.trim();

    if (!trimmedSubject || !trimmedTextBody) {
      setError("Please add a subject and a message.");
      return;
    }

    const templateHtml =
      selectedTemplateId !== null
        ? htmlBody ?? plainTextToHtml(trimmedTextBody)
        : plainTextToHtml(trimmedTextBody);

    setIsSending(true);
    setError(null);
    setFeedback(null);

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          leadId: lead.id,
          subject: trimmedSubject,
          textBody: trimmedTextBody,
          htmlBody: templateHtml,
          workspaceEmailId,
          replyTo: user?.email
        })
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message ?? "Failed to send email.");
      }

      setFeedback("Email sent successfully.");
      toast.success("Email sent successfully.");
      onSent?.();
      router.refresh();
      setTimeout(onClose, 800);
    } catch (err) {
      console.error("[email-composer] send failed", err);
      setError(
        // fetch() throws a TypeError when the request doesn't get through
        err instanceof TypeError
          ? "Couldn't reach the server. Check your connection and try again."
          : err instanceof Error
          ? err.message
          : "Unexpected error while sending email."
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-2xl gap-0 overflow-hidden p-0 max-sm:h-dvh sm:rounded-xl">
        <div className="flex min-h-0 flex-col sm:max-h-[calc(100dvh-4rem)]">
          <DialogHeader className="space-y-1.5 border-b px-6 py-5 pr-12 text-left">
            <DialogTitle className="leading-snug">
              Email {lead.name || lead.email}
            </DialogTitle>
            <DialogDescription className="break-words">
              To {lead.email ?? "no email address"}
              {mailboxes ? null : ", sent from your workspace mailbox"}.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {mailboxes ? (
              <div className="grid gap-2">
                <label htmlFor="mailbox" className="text-sm font-medium">
                  Send from
                </label>
                <Select
                  value={workspaceEmailId ?? ""}
                  onValueChange={setPickedMailboxId}
                  disabled={mailboxes.length === 0}
                >
                  <SelectTrigger id="mailbox" className={fieldClassName}>
                    <SelectValue
                      placeholder={
                        mailboxes.length === 0
                          ? "Connect a mailbox first"
                          : "Choose a mailbox"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {mailboxes.map((mailbox) => (
                      <SelectItem key={mailbox.id} value={mailbox.id}>
                        {mailbox.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <div className="grid gap-2">
              <label htmlFor="template" className="text-sm font-medium">
                Template
              </label>
              <Select
                value={selectedTemplateId ?? ""}
                onValueChange={handleTemplateChange}
                disabled={templates.length === 0}
              >
                <SelectTrigger id="template" className={fieldClassName}>
                  <SelectValue
                    placeholder={
                      templates.length === 0
                        ? "No templates available"
                        : "Choose a template (optional)"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <label htmlFor="subject" className="text-sm font-medium">
                Subject
              </label>
              <Input
                id="subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="What is this email about?"
                className={fieldClassName}
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="textBody" className="text-sm font-medium">
                Message
              </label>
              <Textarea
                id="textBody"
                value={textBody}
                onChange={(event) => {
                  setTextBody(event.target.value);
                  if (selectedTemplateId && htmlBody) {
                    setHtmlBody(null);
                  }
                }}
                rows={10}
                placeholder="Write your message…"
                className={cn(fieldClassName, "h-auto py-2.5 leading-relaxed")}
              />
            </div>
          </div>

          <DialogFooter className="shrink-0 items-center gap-3 border-t px-6 py-4 sm:space-x-0">
            <p
              role="status"
              className={cn(
                "w-full text-sm sm:mr-auto sm:w-auto",
                error
                  ? "text-destructive"
                  : "text-emerald-600 dark:text-emerald-400"
              )}
            >
              {error ?? feedback}
            </p>
            <Button
              variant="ghost"
              type="button"
              onClick={onClose}
              disabled={isSending}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSend}
              disabled={isSending || !workspaceEmailId || Boolean(feedback)}
              className="w-full bg-brand text-brand-foreground hover:bg-brand/85 sm:w-auto"
            >
              {isSending ? <Spinner /> : <Send />}
              {isSending ? "Sending…" : "Send email"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmailComposer;
