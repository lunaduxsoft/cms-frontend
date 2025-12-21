import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

function Editor() {
  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p>Hello World!</p>',
  })

  return (
    <div className="border rounded-lg p-4">
      <EditorContent editor={editor} className="prose max-w-none" />
    </div>
  )
}

export { Editor }
