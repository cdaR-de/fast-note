import { writable, type Writable } from 'svelte/store';

// Type definitions
interface NoteData {
  id: string;
  title: string;
  content: string;
  tags: string[];
  folder: string; // Klasör sistemi için
  isFavorite: boolean; // Favori sistemi için
  createdAt: Date;
  updatedAt: Date;
  links: string[];
  backlinks: string[];
}

interface NoteUpdate {
  title?: string;
  content?: string;
  tags?: string[];
  updatedAt?: Date;
}

// Note structure with proper typing
class Note implements NoteData {
  id: string;
  title: string;
  content: string;
  tags: string[];
  folder: string;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
  links: string[];
  backlinks: string[];

  constructor(
    id: string, 
    title: string, 
    content: string = '', 
    tags: string[] = [], 
    folder: string = '',
    isFavorite: boolean = false,
    createdAt: Date = new Date(), 
    updatedAt: Date = new Date()
  ) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.tags = tags;
    this.folder = folder;
    this.isFavorite = isFavorite;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.links = []; // Zettelkasten links
    this.backlinks = []; // Reverse links
  }
}

// Create stores with proper typing
export const notes: Writable<Note[]> = writable([]);
export const selectedNote: Writable<Note | null> = writable(null);
export const searchQuery: Writable<string> = writable('');
export const currentFilter: Writable<string> = writable('all'); // all, favorites, tags

// Store methods
export const notesStore = {
  // Load notes from localStorage
  async loadNotes(): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        const savedNotes = localStorage.getItem('neural-notes');
        if (savedNotes) {
          const notesData: any[] = JSON.parse(savedNotes);
          
          // Convert back to Note objects
          const loadedNotes: Note[] = notesData.map((noteData: any) => {
            const note = new Note(
              noteData.id,
              noteData.title,
              noteData.content,
              noteData.tags || [],
              noteData.folder || '',
              noteData.isFavorite || false,
              new Date(noteData.createdAt),
              new Date(noteData.updatedAt)
            );
            note.links = noteData.links || [];
            note.backlinks = noteData.backlinks || [];
            return note;
          });
          
          notes.set(loadedNotes);
        } else {
          // Create sample notes
          const sampleNotes: Note[] = [
            new Note('1', 'Hoş Geldiniz', '# Hoş Geldiniz!\n\nBu Neural Notes uygulamasına hoş geldiniz.\n\n## Özellikler\n- Zettelkasten bağlantıları: `[[diğer not]]` yazın\n- Zihin haritası görünümü\n- Markdown desteği\n- Klasör sistemi\n- Favori notlar\n\n## Başlangıç\nYeni bir not oluşturmak için sol paneldeki + butonuna tıklayın.', ['başlangıç', 'yardım'], '', true),
            new Note('2', 'Zettelkasten Sistemi', '# Zettelkasten Sistemi\n\n## Nasıl Çalışır?\n\n`[[not adı]]` yazdığınızda otomatik olarak bağlantı oluşturulur.\n\n### Örnek\nBu not [[Hoş Geldiniz]] ile bağlantılı.\n\n## Avantajları\n- Bilgi ağları oluşturma\n- İlişkili notları keşfetme\n- Bilgi birikimi', ['zettelkasten', 'sistem'], '')
          ];
          
          notes.set(sampleNotes);
          await this.saveNotes();
        }
      }
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  },

  // Save notes to localStorage
  async saveNotes(): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        const currentNotes = get(notes);
        localStorage.setItem('neural-notes', JSON.stringify(currentNotes, null, 2));
      }
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  },

  // Create new note
  async createNote(title: string = 'Yeni Not', content: string = ''): Promise<Note> {
    const id = Date.now().toString();
    const newNote = new Note(id, title, content);
    
    notes.update((currentNotes: Note[]) => {
      const updatedNotes = [...currentNotes, newNote];
      this.saveNotes();
      return updatedNotes;
    });
    
    return newNote;
  },

  // Update note
  async updateNote(id: string, updates: NoteUpdate): Promise<void> {
    notes.update((currentNotes: Note[]) => {
      const updatedNotes = currentNotes.map((note: Note) => {
        if (note.id === id) {
          const updatedNote = { ...note, ...updates, updatedAt: new Date() };
          
          // Extract Zettelkasten links
          updatedNote.links = this.extractLinks(updatedNote.content);
          
          return updatedNote;
        }
        return note;
      });
      
      // Update backlinks
      this.updateBacklinks(updatedNotes);
      this.saveNotes();
      return updatedNotes;
    });
  },

  // Delete note
  async deleteNote(id: string): Promise<void> {
    notes.update((currentNotes: Note[]) => {
      const filteredNotes = currentNotes.filter((note: Note) => note.id !== id);
      this.saveNotes();
      return filteredNotes;
    });
  },

  // Extract Zettelkasten links from content
  extractLinks(content: string): string[] {
    const linkRegex = /\[\[([^\]]+)\]\]/g;
    const links: string[] = [];
    let match;
    
    while ((match = linkRegex.exec(content)) !== null) {
      links.push(match[1]);
    }
    
    return links;
  },

  // Update backlinks for all notes
  updateBacklinks(allNotes: Note[]): void {
    if (!allNotes) return;
    
    allNotes.forEach((note: Note) => {
      note.backlinks = [];
    });
    
    allNotes.forEach((note: Note) => {
      note.links.forEach((linkTitle: string) => {
        const targetNote = allNotes.find((n: Note) => n.title === linkTitle);
        if (targetNote && targetNote.id !== note.id) {
          if (!targetNote.backlinks.includes(note.title)) {
            targetNote.backlinks.push(note.title);
          }
        }
      });
    });
  },

  // Search notes
  searchNotes(query: string): void {
    searchQuery.set(query);
  },

  // Filter notes
  filterNotes(filter: string): void {
    currentFilter.set(filter);
  },

  // Get notes by tag
  getNotesByTag(tag: string): Note[] {
    const allNotes = get(notes);
    if (!allNotes) return [];
    return allNotes.filter((note: Note) => note.tags.includes(tag));
  },

  // Get all tags
  getAllTags(): string[] {
    const allNotes = get(notes);
    if (!allNotes) return [];
    
    const tags = new Set<string>();
    
    allNotes.forEach((note: Note) => {
      note.tags.forEach((tag: string) => tags.add(tag));
    });
    
    return Array.from(tags);
  }
};

// Helper function to get store value
function get<T>(store: Writable<T>): T {
  let value: T | undefined;
  store.subscribe((v: T) => value = v)();
  return value as T;
} 