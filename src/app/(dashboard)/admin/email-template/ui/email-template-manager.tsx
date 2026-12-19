"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Eye, FileText, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import EmptyState from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SegmentedControl from "@/components/ui/segmented-control";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import {
  CreateEmailTemplateState,
  EmailTemplateSummary,
  createEmailTemplateAction,
  deleteEmailTemplateAction,
} from "@/server/email-templates/actions";

import "quill/dist/quill.snow.css";
import "quill-better-table/dist/quill-better-table.css";
import "./email-editor.css";

type QuillEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

type QuillToolbarModule = {
  addHandler: (name: string, handler: (...args: unknown[]) => void) => void;
  container?: HTMLElement;
};

type QuillRange = {
  index: number;
  length: number;
};

type QuillWhitelistAttributor = {
  whitelist: string[] | undefined;
};

type RelativeRect = {
  x: number;
  y: number;
  x1: number;
  y1: number;
  width: number;
  height: number;
};

type QuillTableCellBlot = {
  domNode: HTMLElement;
};

type QuillTableContainerBlot = {
  insertRow: (
    compareRect: RelativeRect,
    isDown: boolean,
    editorWrapper: HTMLElement,
  ) => QuillTableCellBlot[] | undefined;
};

type QuillTableModule = {
  getTable: (
    range?: QuillRange | null,
  ) => [
    QuillTableContainerBlot | null,
    unknown | null,
    QuillTableCellBlot | null,
    number,
  ];
  insertTable: (rows: number, columns: number) => void;
};

const FONT_FAMILIES = [
  {
    label: "Sofia Pro",
    value: "Sofia Pro",
    css: '"Sofia Pro", "Helvetica", "Arial", sans-serif',
  },
  {
    label: "Slabo 13px",
    value: "Slabo 13px",
    css: '"Slabo 13px", "Times New Roman", serif',
  },
  {
    label: "Roboto Slab",
    value: "Roboto Slab",
    css: '"Roboto Slab", "Roboto", "Helvetica", sans-serif',
  },
  {
    label: "Inconsolata",
    value: "Inconsolata",
    css: '"Inconsolata", "Courier New", monospace',
  },
  {
    label: "Ubuntu Mono",
    value: "Ubuntu Mono",
    css: '"Ubuntu Mono", "Courier New", monospace',
  },
  {
    label: "Georgia",
    value: "Georgia",
    css: '"Georgia", serif',
  },
  {
    label: "Arial",
    value: "Arial",
    css: '"Arial", "Helvetica", sans-serif',
  },
  {
    label: "Verdana",
    value: "Verdana",
    css: '"Verdana", "Geneva", sans-serif',
  },
];

const FONT_SIZE_OPTIONS = ["12px", "14px", "16px", "18px", "24px", "32px"];

const COLOR_OPTIONS = [
  "#000000",
  "#E60000",
  "#FF9900",
  "#FFFF00",
  "#008A00",
  "#0066CC",
  "#9933FF",
  "#FFFFFF",
  "#FACC66",
  "#FFEBCC",
  "#FFFFCC",
  "#CCE8CC",
  "#CCE0F5",
  "#EBD6FF",
  "#BBBBBB",
  "#F06666",
  "#FFC266",
  "#FFFF66",
  "#66B966",
  "#66A3E0",
  "#C285FF",
  "#888888",
  "#A10000",
  "#B26B00",
  "#B2B200",
  "#006100",
  "#0047B2",
  "#6B24B2",
  "#444444",
  "#5C0000",
  "#663D00",
  "#666600",
  "#003700",
  "#002966",
  "#3D1466",
  "#F9C801",
];

const toolbarOptions = [
  [
    { font: FONT_FAMILIES.map((font) => font.value) },
    { size: FONT_SIZE_OPTIONS },
  ],
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ list: "ordered" }, { list: "bullet" }],
  ["link", "image", "blockquote", "code-block", "insertTable", "tableRow"],
  [{ align: [] }],
  [{ color: COLOR_OPTIONS }, { background: [] }, "customColor"],
  ["clean"],
];

let quillFormattingRegistered = false;
let quillToolbarStylesInjected = false;

const DEFAULT_TEXT_COLOR = "#000000";
const DEFAULT_TABLE_COLUMNS = 2;
const DEFAULT_TABLE_ROWS = 1;
const EMAIL_TABLE_BORDER_COLOR = "#cbd5e1";
const INSERT_TABLE_ICON = `
  <svg viewBox="0 0 18 18" aria-hidden="true">
    <rect x="2.5" y="2.5" width="9" height="9" rx="0.5" fill="none" stroke="currentColor" stroke-width="1.5"></rect>
    <line x1="2.5" y1="5.5" x2="11.5" y2="5.5" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="2.5" y1="8.5" x2="11.5" y2="8.5" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="5.5" y1="2.5" x2="5.5" y2="11.5" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="8.5" y1="2.5" x2="8.5" y2="11.5" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="14" y1="5" x2="14" y2="13" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="10" y1="9" x2="18" y2="9" stroke="currentColor" stroke-width="1.5"></line>
  </svg>
`;
const INSERT_ROW_ICON = `
  <svg viewBox="0 0 18 18" aria-hidden="true">
    <rect x="2.5" y="2.5" width="13" height="9" rx="0.5" fill="none" stroke="currentColor" stroke-width="1.5"></rect>
    <line x1="2.5" y1="5.5" x2="15.5" y2="5.5" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="6.8" y1="2.5" x2="6.8" y2="11.5" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="11.2" y1="2.5" x2="11.2" y2="11.5" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="9" y1="13" x2="9" y2="17" stroke="currentColor" stroke-width="1.5"></line>
    <line x1="7" y1="15" x2="11" y2="15" stroke="currentColor" stroke-width="1.5"></line>
  </svg>
`;

const EDITOR_SCROLL_HEIGHT = 360;

const normalizeHtml = (html: string) => {
  const trimmed = html.trim();
  if (
    trimmed === "" ||
    trimmed === "<p><br></p>" ||
    trimmed === "<p></p>" ||
    trimmed === "<div><br></div>"
  ) {
    return "";
  }
  return trimmed;
};

const enforceImageSize = (root: HTMLElement) => {
  const images = root.querySelectorAll<HTMLImageElement>("img");
  images.forEach((image) => {
    image.width = 100;
    image.height = 100;
    image.style.width = "100px";
    image.style.height = "100px";
    image.style.objectFit = "contain";
    image.style.display = "inline-block";
  });
};

const enforceAnchorAttributes = (root: HTMLElement) => {
  const anchors = root.querySelectorAll<HTMLAnchorElement>("a[href]");
  anchors.forEach((anchor) => {
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noopener noreferrer");
  });
};

const enforceTableStyles = (root: HTMLElement) => {
  const tables = root.querySelectorAll<HTMLTableElement>("table");
  tables.forEach((table) => {
    table.setAttribute("cellpadding", "0");
    table.setAttribute("cellspacing", "0");
    table.style.width = "100%";
    table.style.maxWidth = "100%";
    table.style.margin = "16px 0";
    table.style.borderCollapse = "collapse";
    table.style.tableLayout = "fixed";
    table.style.border = `1px solid ${EMAIL_TABLE_BORDER_COLOR}`;

    const cells = table.querySelectorAll<HTMLElement>("th, td");
    cells.forEach((cell) => {
      cell.style.border = `1px solid ${EMAIL_TABLE_BORDER_COLOR}`;
      cell.style.padding = "10px 12px";
      cell.style.verticalAlign = "top";
      cell.style.wordBreak = "break-word";
    });
  });
};

const enforceEditorContentStyles = (root: HTMLElement) => {
  enforceImageSize(root);
  enforceAnchorAttributes(root);
  enforceTableStyles(root);
};

const getRelativeRect = (
  targetRect: DOMRect | { x: number; y: number; width: number; height: number },
  container: HTMLElement,
): RelativeRect => {
  const containerRect = container.getBoundingClientRect();

  return {
    x: targetRect.x - containerRect.x - container.scrollLeft,
    y: targetRect.y - containerRect.y - container.scrollTop,
    x1:
      targetRect.x - containerRect.x - container.scrollLeft + targetRect.width,
    y1:
      targetRect.y - containerRect.y - container.scrollTop + targetRect.height,
    width: targetRect.width,
    height: targetRect.height,
  };
};

const QuillEditor = ({ value, onChange }: QuillEditorProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<any>(null);
  const handlerRef = useRef<(() => void) | null>(null);
  const customColorInputRef = useRef<HTMLInputElement | null>(null);
  const customColorChangeHandlerRef = useRef<((event: Event) => void) | null>(
    null,
  );
  const customColorSelectionRef = useRef<QuillRange | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initialize = async () => {
      const { default: Quill } = await import("quill");
      const { default: QuillBetterTable } = await import("quill-better-table");
      if (!isMounted || !containerRef.current) {
        return;
      }

      if (!quillFormattingRegistered) {
        Quill.register({ "modules/better-table": QuillBetterTable }, true);

        const Font = Quill.import("attributors/style/font");
        (Font as unknown as QuillWhitelistAttributor).whitelist =
          FONT_FAMILIES.map((font) => font.value);
        // @ts-ignore
        Quill.register(Font, true);

        const Size = Quill.import("attributors/style/size");
        (Size as unknown as QuillWhitelistAttributor).whitelist =
          FONT_SIZE_OPTIONS;
        // @ts-ignore
        Quill.register(Size, true);

        const Color = Quill.import("attributors/style/color");
        // Allow the editor to retain any custom color (not only our palette),
        // otherwise Quill strips colors when rehydrating saved HTML.
        (Color as unknown as QuillWhitelistAttributor).whitelist = undefined;
        // @ts-ignore
        Quill.register(Color, true);

        quillFormattingRegistered = true;
      }

      if (!quillToolbarStylesInjected && typeof document !== "undefined") {
        const styleElement = document.createElement("style");
        styleElement.setAttribute("data-email-template-toolbar", "true");
        const fontStyleRules = FONT_FAMILIES.map(
          (font) => `
            .ql-snow .ql-picker.ql-font .ql-picker-item[data-value="${font.value}"]::before,
            .ql-snow .ql-picker.ql-font .ql-picker-label[data-value="${font.value}"]::before {
              content: "${font.label}";
              font-family: ${font.css};
            }
            .ql-snow .ql-picker.ql-font .ql-picker-item[data-value="${font.value}"],
            .ql-snow .ql-picker.ql-font .ql-picker-label[data-value="${font.value}"] {
              font-family: ${font.css};
            }
          `,
        ).join("\n");

        const sizeStyleRules = FONT_SIZE_OPTIONS.map(
          (size) => `
            .ql-snow .ql-picker.ql-size .ql-picker-item[data-value="${size}"]::before,
            .ql-snow .ql-picker.ql-size .ql-picker-label[data-value="${size}"]::before {
              content: "${size}";
            }
            .ql-snow .ql-picker.ql-size .ql-picker-item[data-value="${size}"],
            .ql-snow .ql-picker.ql-size .ql-picker-label[data-value="${size}"] {
              font-size: ${size};
              line-height: 1.2;
            }
          `,
        ).join("\n");
        styleElement.textContent = `
          .ql-snow .ql-toolbar button.ql-customColor {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 2.5rem;
            color: #111827;
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.05em;
          }
          .ql-snow .ql-toolbar button.ql-insertTable {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 28px;
            color: #111827;
          }
          .ql-snow .ql-toolbar button.ql-tableRow {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 28px;
            color: #111827;
          }
          .ql-snow .ql-toolbar button.ql-customColor,
          .ql-snow .ql-toolbar button.ql-insertTable,
          .ql-snow .ql-toolbar button.ql-tableRow {
            line-height: 1;
            white-space: nowrap;
          }
          .ql-snow .ql-toolbar button.ql-insertTable svg,
          .ql-snow .ql-toolbar button.ql-tableRow svg {
            float: none;
            display: block;
            width: 18px;
            height: 18px;
          }
          .ql-snow .ql-toolbar button.ql-customColor .toolbar-button-label,
          .ql-snow .ql-toolbar button.ql-insertTable .toolbar-button-label,
          .ql-snow .ql-toolbar button.ql-tableRow .toolbar-button-label {
            color: #111827;
          }
          .ql-editor table {
            width: 100%;
            max-width: 100%;
            margin: 16px 0;
            border-collapse: collapse;
            table-layout: fixed;
          }
          .ql-editor td,
          .ql-editor th {
            border: 1px solid ${EMAIL_TABLE_BORDER_COLOR};
            padding: 10px 12px;
            vertical-align: top;
            word-break: break-word;
          }
          .ql-editor td p,
          .ql-editor th p {
            margin: 0;
          }
          ${fontStyleRules}
          ${sizeStyleRules}
        `;
        document.head.appendChild(styleElement);
        quillToolbarStylesInjected = true;
      }

      let quillInstance: any;

      const ensureCustomColorInput = () => {
        if (typeof document === "undefined") {
          return null;
        }
        if (!customColorInputRef.current) {
          const input = document.createElement("input");
          input.type = "color";
          input.style.position = "fixed";
          input.style.left = "-10000px";
          const handleColorChange = (event: Event) => {
            const target = event.target as HTMLInputElement;
            const nextColor = target.value || DEFAULT_TEXT_COLOR;

            const selection = customColorSelectionRef.current;
            if (selection) {
              quillInstance.setSelection(selection);
            }

            quillInstance.focus();
            quillInstance.format("color", nextColor);
            enforceEditorContentStyles(quillInstance.root);
            customColorSelectionRef.current = null;
          };
          customColorChangeHandlerRef.current = handleColorChange;
          input.addEventListener("change", handleColorChange);
          document.body.appendChild(input);
          customColorInputRef.current = input;
        }
        return customColorInputRef.current;
      };

      const resolveHexColor = (color: unknown) => {
        if (typeof color !== "string") {
          return DEFAULT_TEXT_COLOR;
        }
        if (/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(color)) {
          return color;
        }
        const match = color.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)/i);
        if (match) {
          const [red, green, blue] = match
            .slice(1, 4)
            .map((component) =>
              Math.min(255, Math.max(0, Number.parseInt(component, 10))),
            );
          const toHex = (value: number) => value.toString(16).padStart(2, "0");
          return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
        }
        return DEFAULT_TEXT_COLOR;
      };

      const toolbarHandlers = {
        customColor(this: { quill: any }) {
          const quill = this.quill;
          const selection =
            quill.getSelection() ??
            ({
              index: quill.getLength(),
              length: 0,
            } as QuillRange);

          customColorSelectionRef.current = {
            index: selection.index,
            length: selection.length,
          };

          const input = ensureCustomColorInput();
          if (!input) {
            return;
          }

          const format = quill.getFormat() as { color?: string };
          const currentColor = resolveHexColor(format.color);

          quill.focus();
          input.value = currentColor;
          input.click();
        },
        image(this: { quill: any }) {
          const rawUrl = window.prompt("Paste the image URL");
          if (!rawUrl) {
            return;
          }

          const url = rawUrl.trim();
          if (!/^https?:\/\/.+/i.test(url)) {
            toast.error(
              "Provide a valid image URL starting with http or https.",
            );
            return;
          }

          const quill = this.quill;
          const selection = quill.getSelection();
          const index = selection ? selection.index : quill.getLength();

          quill.insertEmbed(index, "image", url, "user");
          enforceEditorContentStyles(quill.root);
          quill.setSelection(index + 1);
        },
        insertTable(this: { quill: any }) {
          const quill = this.quill;
          const tableModule = quill.getModule("better-table") as
            | QuillTableModule
            | undefined;

          if (!tableModule) {
            toast.error("Table support is not available right now.");
            return;
          }

          quill.focus();
          const currentRange = quill.getSelection(true);
          if (currentRange) {
            quill.setSelection(
              currentRange.index,
              currentRange.length,
              "silent",
            );
          } else {
            quill.setSelection(quill.getLength(), 0, "silent");
          }

          try {
            const [table, , cell] = tableModule.getTable(quill.getSelection());
            if (table && cell) {
              const editorWrapper = quill.root.parentNode as HTMLElement | null;
              if (!editorWrapper) {
                toast.error("Unable to update the current table right now.");
                return;
              }

              const compareRect = getRelativeRect(
                cell.domNode.getBoundingClientRect(),
                editorWrapper,
              );
              const affectedCells = table.insertRow(
                compareRect,
                true,
                editorWrapper,
              );

              quill.update(Quill.sources.USER);

              if (affectedCells?.[0]) {
                quill.setSelection(
                  quill.getIndex(affectedCells[0]),
                  0,
                  Quill.sources.SILENT,
                );
              }
            } else {
              tableModule.insertTable(
                DEFAULT_TABLE_ROWS,
                DEFAULT_TABLE_COLUMNS,
              );
            }
          } catch (error) {
            console.error("[email-template] insert table/row failed", error);
            toast.error("Unable to add the table row. Please try again.");
            return;
          }

          window.requestAnimationFrame(() => {
            enforceEditorContentStyles(quill.root);
          });
        },
        tableRow(this: { quill: any }) {
          const quill = this.quill;
          const tableModule = quill.getModule("better-table") as
            | QuillTableModule
            | undefined;

          if (!tableModule) {
            toast.error("Table support is not available right now.");
            return;
          }

          const [table, , cell] = tableModule.getTable();
          if (!table || !cell) {
            toast.info("Place the cursor inside a table to add a row.");
            return;
          }

          try {
            const editorWrapper = quill.root.parentNode as HTMLElement | null;
            if (!editorWrapper) {
              toast.error("Unable to update the current table right now.");
              return;
            }

            const compareRect = getRelativeRect(
              cell.domNode.getBoundingClientRect(),
              editorWrapper,
            );
            const affectedCells = table.insertRow(
              compareRect,
              true,
              editorWrapper,
            );

            quill.update(Quill.sources.USER);

            if (affectedCells?.[0]) {
              quill.setSelection(
                quill.getIndex(affectedCells[0]),
                0,
                Quill.sources.SILENT,
              );
            }
          } catch (error) {
            console.error("[email-template] insert row failed", error);
            toast.error("Unable to add a table row. Please try again.");
            return;
          }

          window.requestAnimationFrame(() => {
            enforceEditorContentStyles(quill.root);
          });
        },
      };

      quillInstance = new Quill(containerRef.current, {
        theme: "snow",
        modules: {
          "better-table": {
            operationMenu: {
              items: {
                unmergeCells: { text: "Unmerge cells" },
              },
              color: {
                colors: ["#fff", "#e8e8e8", "#0e2f75"],
                text: "Background Colors",
              },
            },
          },
          keyboard: {
            bindings: QuillBetterTable.keyboardBindings,
          },
          toolbar: {
            container: toolbarOptions,
            handlers: toolbarHandlers,
          },
        },
      });

      quillRef.current = quillInstance;

      // Keep the editor height fixed and make the inner content scrollable.
      const editorContainer = quillInstance.root
        .parentElement as HTMLElement | null;
      if (editorContainer) {
        editorContainer.style.height = `${EDITOR_SCROLL_HEIGHT}px`;
        editorContainer.style.maxHeight = `${EDITOR_SCROLL_HEIGHT}px`;
        editorContainer.style.overflowY = "hidden";
      }

      const editorElement = quillInstance.root as HTMLElement;
      editorElement.style.height = "100%";
      editorElement.style.maxHeight = "100%";
      editorElement.style.overflowY = "auto";

      if (value) {
        quillInstance.clipboard.dangerouslyPasteHTML(value);
        enforceEditorContentStyles(quillInstance.root);
      }

      const handleChange = () => {
        enforceEditorContentStyles(quillInstance.root);
        const html = quillInstance.root.innerHTML;
        onChange(normalizeHtml(html));
      };

      handlerRef.current = handleChange;
      quillInstance.on("text-change", handleChange);

      const toolbar = quillInstance.getModule("toolbar") as
        | QuillToolbarModule
        | undefined;
      if (toolbar && typeof window !== "undefined") {
        const toolbarElement = toolbar.container;

        if (toolbarElement) {
          const customColorButton =
            toolbarElement.querySelector<HTMLButtonElement>(
              "button.ql-customColor",
            );
          if (customColorButton) {
            customColorButton.setAttribute("type", "button");
            customColorButton.setAttribute("title", "Custom text color");
            customColorButton.setAttribute("aria-label", "Custom text color");
            customColorButton.innerHTML =
              '<span class="toolbar-button-label">Clr</span>';
          }

          const insertTableButton =
            toolbarElement.querySelector<HTMLButtonElement>(
              "button.ql-insertTable",
            );
          if (insertTableButton) {
            insertTableButton.setAttribute("type", "button");
            insertTableButton.setAttribute("title", "Insert 2-column table");
            insertTableButton.setAttribute(
              "aria-label",
              "Insert 2-column table",
            );
            insertTableButton.innerHTML = INSERT_TABLE_ICON;
          }

          const insertTableRowButton =
            toolbarElement.querySelector<HTMLButtonElement>(
              "button.ql-tableRow",
            );
          if (insertTableRowButton) {
            insertTableRowButton.setAttribute("type", "button");
            insertTableRowButton.setAttribute("title", "Add table row");
            insertTableRowButton.setAttribute("aria-label", "Add table row");
            insertTableRowButton.innerHTML = INSERT_ROW_ICON;
          }
        }
      }
    };

    initialize();

    return () => {
      isMounted = false;
      if (quillRef.current && handlerRef.current) {
        quillRef.current.off("text-change", handlerRef.current);
      }
      if (customColorInputRef.current && customColorChangeHandlerRef.current) {
        customColorInputRef.current.removeEventListener(
          "change",
          customColorChangeHandlerRef.current,
        );
      }
      if (customColorInputRef.current) {
        customColorInputRef.current.remove();
      }

      quillRef.current = null;
      handlerRef.current = null;
      customColorInputRef.current = null;
      customColorChangeHandlerRef.current = null;
      customColorSelectionRef.current = null;
    };
  }, []);

  useEffect(() => {
    const quill = quillRef.current;
    if (!quill) {
      return;
    }

    const currentHtml = quill.root.innerHTML;
    enforceEditorContentStyles(quill.root);
    const normalizedCurrent = normalizeHtml(currentHtml);
    const normalizedValue = normalizeHtml(value);

    if (normalizedValue !== normalizedCurrent) {
      const selection = quill.getSelection();
      quill.clipboard.dangerouslyPasteHTML(value || "");
      enforceEditorContentStyles(quill.root);
      if (selection) {
        quill.setSelection(selection);
      }
    }
  }, [value]);

  return <div ref={containerRef} className="min-h-[360px]" />;
};

// Placeholder in the shape of the editor, shown until Quill is ready
const EditorSkeleton = ({ className }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={cn("overflow-hidden rounded-md border bg-background", className)}
  >
    <div className="flex flex-wrap items-center gap-1.5 border-b bg-muted/40 p-2">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-6 w-16" />
      <Skeleton className="h-6 w-20" />
      {Array.from({ length: 9 }, (_, index) => (
        <Skeleton key={index} className="size-6" />
      ))}
    </div>
    <div className="space-y-3 p-5" style={{ height: EDITOR_SCROLL_HEIGHT }}>
      <Skeleton className="h-3.5 w-2/3" />
      <Skeleton className="h-3.5 w-11/12" />
      <Skeleton className="h-3.5 w-4/5" />
      <Skeleton className="h-3.5 w-1/2" />
    </div>
  </div>
);

type EmailTemplateManagerProps = {
  initialTemplates: EmailTemplateSummary[];
};

const createEmailTemplateInitialState: CreateEmailTemplateState = {
  success: false,
  error: undefined,
  template: undefined,
};

const EmailTemplateManager = ({
  initialTemplates,
}: EmailTemplateManagerProps) => {
  const formRef = useRef<HTMLFormElement | null>(null);
  const editorCardRef = useRef<HTMLElement | null>(null);
  const [templates, setTemplates] =
    useState<EmailTemplateSummary[]>(initialTemplates);
  const [templateName, setTemplateName] = useState("");
  const [subject, setSubject] = useState("");
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(
    null,
  );
  const [deletingTemplateId, setDeletingTemplateId] = useState<string | null>(
    null,
  );
  const [body, setBody] = useState("");
  const wasEditingOnSubmit = useRef(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isDeletePending, startDeleteTransition] = useTransition();

  const [state, formAction, isPending] = useActionState<
    CreateEmailTemplateState,
    FormData
  >(createEmailTemplateAction, createEmailTemplateInitialState);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (state.success) {
      const template = state.template;

      if (template) {
        setTemplates((prev) => [
          template,
          ...prev.filter((tpl) => tpl.id !== template.id),
        ]);
      }

      const wasEditing = wasEditingOnSubmit.current;
      setBody("");
      setTemplateName("");
      setSubject("");
      setEditingTemplateId(null);
      formRef.current?.reset();
      wasEditingOnSubmit.current = false;
      toast.success(
        wasEditing ? "Email template updated" : "Email template saved",
      );
    } else if (state.error) {
      toast.error(state.error);
    }
  }, [state.success, state.error, state.template]);

  const latestTemplates = useMemo(() => {
    return [...templates].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [templates]);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<"html" | "text">("html");

  const handlePreview = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!normalizeHtml(body)) {
      toast.info("Add some content before previewing.");
      return;
    }
    setPreviewTab("html");
    setIsPreviewOpen(true);
  };

  const closePreview = () => setIsPreviewOpen(false);

  const handleFormSubmit = () => {
    wasEditingOnSubmit.current = editingTemplateId !== null;
  };

  const handleEditTemplate = (template: EmailTemplateSummary) => {
    setTemplateName(template.templateName);
    setSubject(template.subject);
    setBody(template.bodyHtml);
    setEditingTemplateId(template.id);
    wasEditingOnSubmit.current = false;
    if (isPreviewOpen) {
      setIsPreviewOpen(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingTemplateId(null);
    setTemplateName("");
    setSubject("");
    setBody("");
    formRef.current?.reset();
    wasEditingOnSubmit.current = false;
  };

  const handleDeleteTemplate = (templateId: string) => {
    if (isDeletePending && deletingTemplateId === templateId) {
      return;
    }

    if (typeof window !== "undefined") {
      const confirmed = window.confirm(
        "Delete this template permanently? This action cannot be undone.",
      );
      if (!confirmed) {
        return;
      }
    }

    setDeletingTemplateId(templateId);
    startDeleteTransition(() => {
      deleteEmailTemplateAction(templateId)
        .then((result) => {
          if (!result.success) {
            toast.error(
              result.error ??
                "Unable to delete email template. Try again later.",
            );
            return;
          }

          setTemplates((prev) => prev.filter((tpl) => tpl.id !== templateId));

          if (editingTemplateId === templateId) {
            setEditingTemplateId(null);
            setTemplateName("");
            setSubject("");
            setBody("");
            formRef.current?.reset();
            wasEditingOnSubmit.current = false;
          }

          toast.success("Email template deleted");
        })
        .catch((error) => {
          console.error("[email-template] delete error", error);
          toast.error("Unable to delete email template. Try again later.");
        })
        .finally(() => {
          setDeletingTemplateId(null);
        });
    });
  };

  const renderTextPreview = (html: string) =>
    normalizeHtml(html)
      .replace(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi, "[Image: $1]")
      .replace(
        /<a [^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi,
        (_match, href: string, text: string) => {
          const label = text.replace(/<[^>]+>/g, "").trim();
          if (!label) {
            return href;
          }
          return label === href ? href : `${label} (${href})`;
        },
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

  const formatTimestamp = (value: string) =>
    new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }).format(new Date(value));

  // On narrow screens the form sits above the list; bring it into view when a
  // template is opened for editing further down the page
  const revealEditor = () => {
    const card = editorCardRef.current;
    if (card && card.getBoundingClientRect().top < 0) {
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="grid items-start gap-6 @5xl:grid-cols-[minmax(0,1fr)_24rem]">
      <section
        ref={editorCardRef}
        aria-label={editingTemplateId ? "Edit template" : "New template"}
        className="scroll-mt-24 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs motion-safe:animate-fade-in-up"
      >
        <header className="flex items-start justify-between gap-4 border-b px-5 py-4">
          {/* A new key when switching between new and edit, so the title fades */}
          <div
            key={editingTemplateId ?? "new"}
            className="min-w-0 space-y-1 motion-safe:animate-fade-in"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
              {editingTemplateId ? "Edit template" : "New template"}
              {editingTemplateId ? (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground">
                  Editing
                </span>
              ) : null}
            </h2>
            <p className="text-sm text-muted-foreground">
              {editingTemplateId
                ? "Your changes replace the saved version of this template."
                : "Write a reusable email your team can send to leads."}
            </p>
          </div>
        </header>

        <form
          ref={formRef}
          action={formAction}
          onSubmit={handleFormSubmit}
          className="grid gap-5 px-5 pt-5"
          autoComplete="off"
        >
          {editingTemplateId ? (
            <input type="hidden" name="templateId" value={editingTemplateId} />
          ) : null}

          <div className="grid gap-5 @2xl:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="templateName">Template name</Label>
              <Input
                id="templateName"
                name="templateName"
                type="text"
                placeholder="Welcome follow-up"
                required
                value={templateName}
                onChange={(event) => setTemplateName(event.target.value)}
                className="h-10 bg-background"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="subject">Subject line</Label>
              <Input
                id="subject"
                name="subject"
                type="text"
                placeholder="Welcome to EU Prime Serwis"
                required
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                className="h-10 bg-background"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Email body</Label>
            <input type="hidden" name="body" value={body} readOnly />
            <div className="email-editor relative">
              <EditorSkeleton className="email-editor-skeleton" />
              {isMounted ? (
                <QuillEditor value={body} onChange={setBody} />
              ) : null}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Format your email using the editor. Inline styles are stored for
              HTML emails, a plain-text version is generated automatically, and
              links open in a new tab. Use the table button for a 2-column row
              and `Row+` to add more rows.
            </p>
          </div>

          {state.error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive motion-safe:animate-fade-in"
            >
              {state.error}
            </p>
          ) : null}

          <div className="-mx-5 flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 px-5 py-3">
            <Button
              type="button"
              variant="outline"
              className="bg-background"
              onClick={handlePreview}
              disabled={isPending}
            >
              <Eye />
              Preview
            </Button>
            <div className="flex items-center gap-2">
              {editingTemplateId ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleCancelEdit}
                  disabled={isPending}
                >
                  Cancel edit
                </Button>
              ) : null}
              <Button type="submit" disabled={isPending} className="min-w-36">
                {isPending ? (
                  <>
                    <Spinner />
                    {editingTemplateId ? "Updating..." : "Saving..."}
                  </>
                ) : editingTemplateId ? (
                  "Update template"
                ) : (
                  "Save template"
                )}
              </Button>
            </div>
          </div>
        </form>
      </section>

      <section
        aria-label="Saved templates"
        className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs motion-safe:animate-fade-in-up @5xl:sticky @5xl:top-24"
        style={{ animationDelay: "80ms" }}
      >
        <header className="flex items-start justify-between gap-3 border-b px-5 py-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold tracking-tight">
              Templates
            </h2>
            <p className="text-sm text-muted-foreground">
              Most recently updated first
            </p>
          </div>
          <span className="rounded-full bg-foreground/[0.07] px-2 text-xs leading-5 tabular-nums text-muted-foreground">
            {latestTemplates.length}
          </span>
        </header>

        {latestTemplates.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No templates yet"
            description="Create your first template using the form."
          />
        ) : (
          <ul className="divide-y @5xl:max-h-[calc(100vh-14rem)] @5xl:overflow-y-auto">
            {latestTemplates.map((template, index) => {
              const isEditing = editingTemplateId === template.id;
              const isDeleting =
                isDeletePending && deletingTemplateId === template.id;

              return (
                <li
                  key={template.id}
                  className={cn(
                    "relative flex items-start gap-3 px-5 py-4 transition-[background-color,opacity] duration-200 hover:bg-muted/40 motion-safe:animate-fade-in-up",
                    isEditing && "bg-muted/50 hover:bg-muted/50",
                    isDeleting && "opacity-50"
                  )}
                  // The first templates fade in one after another
                  style={{ animationDelay: `${120 + Math.min(index, 10) * 40}ms` }}
                >
                  {isEditing ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-primary"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200",
                      isEditing
                        ? "border-transparent bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground"
                    )}
                  >
                    <FileText className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-medium">
                      {template.templateName}
                    </h3>
                    <p className="truncate text-sm text-muted-foreground">
                      {template.subject}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/80">
                      Updated {formatTimestamp(template.updatedAt)} UTC
                    </p>
                  </div>
                  <div className="-mr-2 flex shrink-0 items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:text-foreground"
                      onClick={() => {
                        handleEditTemplate(template);
                        revealEditor();
                      }}
                      disabled={isPending || isDeleting}
                      aria-label="Edit template"
                      title="Edit"
                    >
                      <Pencil />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:ring-destructive"
                      onClick={() => handleDeleteTemplate(template.id)}
                      disabled={isPending || isDeleting}
                      aria-label="Delete template"
                      title="Delete"
                    >
                      {isDeleting ? <Spinner /> : <Trash2 />}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <DialogPrimitive.Root
        open={isPreviewOpen}
        onOpenChange={(open) => {
          if (!open) closePreview();
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] motion-safe:data-[state=closed]:animate-fade-out motion-safe:data-[state=open]:animate-fade-in" />
          <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-background shadow-2xl outline-none motion-safe:data-[state=closed]:animate-dialog-out motion-safe:data-[state=open]:animate-dialog-in">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b px-6 py-4">
              <div className="min-w-0 space-y-1">
                <DialogPrimitive.Title className="text-lg font-semibold tracking-tight">
                  Preview
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-sm text-muted-foreground">
                  Switch between HTML and plain-text views.
                </DialogPrimitive.Description>
              </div>
              <div className="flex items-center gap-2">
                <SegmentedControl
                  label="Preview format"
                  value={previewTab}
                  onValueChange={setPreviewTab}
                  options={[
                    { value: "html", label: "HTML" },
                    { value: "text", label: "Plain text" }
                  ]}
                  className="w-auto"
                />
                <DialogPrimitive.Close asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Close preview"
                  >
                    <X />
                  </Button>
                </DialogPrimitive.Close>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto bg-muted/40 p-4 sm:p-6">
              {normalizeHtml(body) ? (
                // A new key per tab, so switching fades the content in
                <div key={previewTab} className="motion-safe:animate-fade-in">
                  {previewTab === "html" ? (
                    <div className="mx-auto max-w-[640px] overflow-hidden rounded-lg border bg-white shadow-xs">
                      <div className="border-b border-neutral-200 px-6 py-3 text-sm text-neutral-900">
                        <span className="text-neutral-500">Subject: </span>
                        <span className="font-medium">
                          {subject || "(No subject)"}
                        </span>
                      </div>
                      <div className="ql-snow">
                        <div
                          className="ql-editor email-preview"
                          dangerouslySetInnerHTML={{ __html: body }}
                        />
                      </div>
                    </div>
                  ) : (
                    <pre className="mx-auto max-w-[640px] whitespace-pre-wrap break-words rounded-lg border bg-background p-5 font-mono text-[13px] leading-relaxed">
                      {renderTextPreview(body)}
                    </pre>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Add content in the editor to preview it here.
                </p>
              )}
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
};

export default EmailTemplateManager;
