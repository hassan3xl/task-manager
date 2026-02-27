import { Button } from "../ui/button";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  RemoveFormatting,
} from "lucide-react";

export const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) return null;

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-1 pr-2 border-r border-zinc-200 dark:border-zinc-800">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
          className="h-8 w-8 text-zinc-600 dark:text-zinc-400"
          title="Undo"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
          className="h-8 w-8 text-zinc-600 dark:text-zinc-400"
          title="Redo"
        >
          <Redo className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-zinc-200 dark:border-zinc-800">
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          className={`h-8 font-medium ${
            editor.isActive("heading", { level: 1 })
              ? "bg-zinc-200 dark:bg-zinc-800"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
        >
          H1
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={`h-8 font-medium ${
            editor.isActive("heading", { level: 2 })
              ? "bg-zinc-200 dark:bg-zinc-800"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
        >
          H2
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={`h-8 font-medium ${
            editor.isActive("heading", { level: 3 })
              ? "bg-zinc-200 dark:bg-zinc-800"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
        >
          H3
        </Button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-zinc-200 dark:border-zinc-800">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`h-8 w-8 ${
            editor.isActive("bold")
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`h-8 w-8 ${
            editor.isActive("italic")
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`h-8 w-8 ${
            editor.isActive("strike")
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
          title="Strikethrough"
        >
          <Strikethrough className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-zinc-200 dark:border-zinc-800">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`h-8 w-8 ${
            editor.isActive("bulletList")
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
          title="Bullet List"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`h-8 w-8 ${
            editor.isActive("orderedList")
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
          title="Numbered List"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-1 px-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`h-8 w-8 ${
            editor.isActive("codeBlock")
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
          title="Code Block"
        >
          <Code className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`h-8 w-8 ${
            editor.isActive("blockquote")
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
              : "text-zinc-600 dark:text-zinc-400"
          }`}
          title="Blockquote"
        >
          <Quote className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() =>
            editor.chain().focus().clearNodes().unsetAllMarks().run()
          }
          className="h-8 w-8 text-zinc-600 dark:text-zinc-400"
          title="Clear Formatting"
        >
          <RemoveFormatting className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
