import type { Experience, ExperienceType } from '@/domain/entities/Experience'
import type { ExperienceRepository } from '@/application/ports/ExperienceRepository'

/**
 * LocalFileSystemAdapter — Infrastructure Adapter
 * 
 * Persists experiences as Markdown (.md) files in the user-selected workspace.
 * Uses the Web File System Access API.
 */
export class LocalFileSystemAdapter implements ExperienceRepository {
  private directoryHandle: FileSystemDirectoryHandle

  constructor(directoryHandle: FileSystemDirectoryHandle) {
    this.directoryHandle = directoryHandle
  }

  private async getFolderHandle(type: ExperienceType): Promise<FileSystemDirectoryHandle> {
    // Map types to folder names for organization
    const folderName = this.typeToFolderName(type)
    return await this.directoryHandle.getDirectoryHandle(folderName, { create: true })
  }

  private typeToFolderName(type: ExperienceType): string {
    const map: Record<ExperienceType, string> = {
      anecdote: 'anecdotas',
      learning: 'aprendizaje',
      idea: 'ideas',
      snippet: 'snippets'
    }
    return map[type]
  }

  async findAll(): Promise<Experience[]> {
    const experiences: Experience[] = []
    const types: ExperienceType[] = ['anecdote', 'learning', 'idea', 'snippet']
    
    for (const type of types) {
      try {
        const folder = await this.getFolderHandle(type)
        for await (const entry of (folder as any).values()) { // Cast for TS compatibility in some environments
          if (entry.kind === 'file' && entry.name.endsWith('.md')) {
            const file = await entry.getFile()
            const content = await file.text()
            const experience = this.parseMarkdown(content)
            if (experience && !experience.deletedAt) {
              experiences.push(experience)
            }
          }
        }
      } catch (err) {
        console.warn(`Could not read folder for type ${type}:`, err)
      }
    }
    return experiences
  }

  async findById(id: string): Promise<Experience | null> {
    const all = await this.findAll()
    return all.find(e => e.id === id) ?? null
  }

  async save(experience: Experience): Promise<void> {
    const folder = await this.getFolderHandle(experience.type)
    const fileName = `${this.slugify(experience.title)}--${experience.id}.md`
    const fileHandle = await folder.getFileHandle(fileName, { create: true })
    const writable = await fileHandle.createWritable()
    await writable.write(this.toMarkdown(experience))
    await writable.close()
  }

  async update(experience: Experience): Promise<void> {
    const folder = await this.getFolderHandle(experience.type)
    const newFileName = `${this.slugify(experience.title)}--${experience.id}.md`
    
    // Check if a file for this ID already exists with a different name
    try {
      for await (const entry of (folder as any).values()) {
        if (entry.kind === 'file' && entry.name.endsWith(`--${experience.id}.md`)) {
          if (entry.name !== newFileName) {
            await folder.removeEntry(entry.name)
          }
        }
      }
    } catch (err) {
      console.warn('Failed to clean up old experience file:', err)
    }

    // Save the new/updated file
    const fileHandle = await folder.getFileHandle(newFileName, { create: true })
    const writable = await fileHandle.createWritable()
    await writable.write(this.toMarkdown(experience))
    await writable.close()
  }

  async moveToTrash(id: string): Promise<void> {
    // Soft delete: set deletedAt and move to .trash folder
    const exp = await this.findById(id)
    if (!exp) return

    const trashedExp = { ...exp, deletedAt: new Date() }
    const trashFolder = await this.directoryHandle.getDirectoryHandle('.trash', { create: true })
    const fileName = `${this.slugify(exp.title)}--${exp.id}.md`
    const fileHandle = await trashFolder.getFileHandle(fileName, { create: true })
    const writable = await fileHandle.createWritable()
    await writable.write(this.toMarkdown(trashedExp))
    await writable.close()

    // Delete from original folder
    const originalFolder = await this.getFolderHandle(exp.type)
    await originalFolder.removeEntry(fileName)
  }

  async findTrashed(): Promise<Experience[]> {
    const experiences: Experience[] = []
    try {
      const trashFolder = await this.directoryHandle.getDirectoryHandle('.trash', { create: true })
      for await (const entry of (trashFolder as any).values()) {
        if (entry.kind === 'file' && entry.name.endsWith('.md')) {
          const file = await entry.getFile()
          const content = await file.text()
          const exp = this.parseMarkdown(content)
          if (exp) experiences.push(exp)
        }
      }
    } catch (err) {
      console.warn('Trash folder empty or inaccessible:', err)
    }
    return experiences
  }

  async restore(id: string): Promise<void> {
    const trashed = await this.findTrashed()
    const exp = trashed.find(e => e.id === id)
    if (!exp) return

    const restoredExp = { ...exp, deletedAt: undefined }
    await this.save(restoredExp as Experience)

    // Remove from trash
    const trashFolder = await this.directoryHandle.getDirectoryHandle('.trash')
    const fileName = `${this.slugify(exp.title)}--${exp.id}.md`
    await trashFolder.removeEntry(fileName)
  }

  async deleteForever(id: string): Promise<void> {
    const trashed = await this.findTrashed()
    const exp = trashed.find(e => e.id === id)
    if (!exp) return

    const trashFolder = await this.directoryHandle.getDirectoryHandle('.trash')
    const fileName = `${this.slugify(exp.title)}--${exp.id}.md`
    await trashFolder.removeEntry(fileName)
  }

  // --- Helpers ---

  private toMarkdown(exp: Experience): string {
    return `---
id: ${exp.id}
type: ${exp.type}
title: "${exp.title.replace(/"/g, '\\"')}"
projectName: "${exp.projectName?.replace(/"/g, '\\"') || ''}"
year: ${exp.year || ''}
tags: [${exp.tags.map(t => `"${t}"`).join(', ')}]
createdAt: ${exp.createdAt.toISOString()}
updatedAt: ${exp.updatedAt.toISOString()}
deletedAt: ${exp.deletedAt?.toISOString() || ''}
---

${exp.content}
`
  }

  private parseMarkdown(content: string): Experience | null {
    try {
      const match = content.match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/)
      if (!match) return null

      const yamlStr = match[1]
      const body = match[2]

      // Simple YAML parsing (could use a library, but keeping it light)
      const data: any = {}
      yamlStr.split('\n').forEach(line => {
        const [key, ...rest] = line.split(': ')
        if (key && rest.length > 0) {
          const val = rest.join(': ').trim()
          if (val.startsWith('"') && val.endsWith('"')) {
            data[key] = val.slice(1, -1).replace(/\\"/g, '"')
          } else if (val.startsWith('[') && val.endsWith(']')) {
             // Basic array parse
             data[key] = val.slice(1, -1).split(', ').map(v => v.trim().replace(/^"|"$/g, ''))
          } else {
            data[key] = val
          }
        }
      })

      return {
        id: data.id,
        type: data.type,
        title: data.title,
        content: body,
        projectName: data.projectName || undefined,
        year: data.year ? parseInt(data.year) : undefined,
        tags: data.tags || [],
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
        deletedAt: data.deletedAt ? new Date(data.deletedAt) : undefined
      }
    } catch (error) {
      console.error('Failed to parse Markdown experience:', error)
      return null
    }
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD') // remove accents
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s-]/g, '') // remove special chars
      .replace(/[\s_]+/g, '-') // spaces and underscores to dashes
      .replace(/^-+|-+$/g, '') // trim dashes
  }
}
