import { useEffect } from 'react'
import { EditorPanel } from '@/components/EditorPanel'
import { PreviewPanel } from '@/components/PreviewPanel'
import { useAppStore } from '@/store'
import { resumeTemplate } from '@/data/resume-template'

function App() {
  const setMarkdownContent = useAppStore((s) => s.setMarkdownContent)

  useEffect(() => {
    setMarkdownContent(resumeTemplate)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-screen w-screen flex bg-page">
      {/* Editor Panel - Left */}
      <div className="w-1/2 h-full p-3 pr-1.5">
        <EditorPanel />
      </div>

      {/* Preview Panel - Right */}
      <div className="w-1/2 h-full p-3 pl-1.5">
        <PreviewPanel />
      </div>
    </div>
  )
}

export default App
