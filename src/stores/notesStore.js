import { writable } from 'svelte/store';

// Note structure with proper typing
class Note {
  constructor(id, title, content = '', tags = [], createdAt = new Date(), updatedAt = new Date()) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.tags = tags;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.links = []; // Zettelkasten links
    this.backlinks = []; // Reverse links
  }
}

// Create stores with proper typing
export const notes = writable([]);
export const selectedNote = writable(null);
export const searchQuery = writable('');
export const currentFilter = writable('all'); // all, favorites, tags

// Store methods
export const notesStore = {
  // Load notes from localStorage
  async loadNotes() {
    try {
      if (typeof window !== 'undefined') {
        const savedNotes = localStorage.getItem('neural-notes');
        if (savedNotes) {
          const notesData = JSON.parse(savedNotes);
          
          // Convert back to Note objects
          const loadedNotes = notesData.map(noteData => {
            const note = new Note(
              noteData.id,
              noteData.title,
              noteData.content,
              noteData.tags || [],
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
          const sampleNotes = [
            new Note('1', 'Hoş Geldiniz', '# Hoş Geldiniz!\n\nBu Neural Notes uygulamasına hoş geldiniz.\n\n## Özellikler\n- Zettelkasten bağlantıları: `[[diğer not]]` yazın\n- Zihin haritası görünümü\n- Markdown desteği\n\n## Başlangıç\nYeni bir not oluşturmak için sol paneldeki + butonuna tıklayın.', ['başlangıç', 'yardım']),
            new Note('2', 'Zettelkasten Sistemi', '# Zettelkasten Sistemi\n\n## Nasıl Çalışır?\n\n`[[not adı]]` yazdığınızda otomatik olarak bağlantı oluşturulur.\n\n### Örnek\nBu not [[Hoş Geldiniz]] ile bağlantılı.\n\n## Avantajları\n- Bilgi ağları oluşturma\n- İlişkili notları keşfetme\n- Bilgi birikimi', ['zettelkasten', 'sistem'])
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
  async saveNotes() {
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
  async createNote(title = 'Yeni Not', content = '') {
    const id = Date.now().toString();
    const newNote = new Note(id, title, content);
    
    notes.update(currentNotes => {
      const updatedNotes = [...currentNotes, newNote];
      this.saveNotes();
      return updatedNotes;
    });
    
    return newNote;
  },

  // Update note
  async updateNote(id, updates) {
    notes.update(currentNotes => {
      const updatedNotes = currentNotes.map(note => {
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
  async deleteNote(id) {
    notes.update(currentNotes => {
      const filteredNotes = currentNotes.filter(note => note.id !== id);
      this.saveNotes();
      return filteredNotes;
    });
  },

  // Extract Zettelkasten links from content
  extractLinks(content) {
    const linkRegex = /\[\[([^\]]+)\]\]/g;
    const links = [];
    let match;
    
    while ((match = linkRegex.exec(content)) !== null) {
      links.push(match[1]);
    }
    
    return links;
  },

  // Update backlinks for all notes
  updateBacklinks(allNotes) {
    if (!allNotes) return;
    
    allNotes.forEach(note => {
      note.backlinks = [];
    });
    
    allNotes.forEach(note => {
      note.links.forEach(linkTitle => {
        const targetNote = allNotes.find(n => n.title === linkTitle);
        if (targetNote && targetNote.id !== note.id) {
          if (!targetNote.backlinks.includes(note.title)) {
            targetNote.backlinks.push(note.title);
          }
        }
      });
    });
  },

  // Search notes
  searchNotes(query) {
    searchQuery.set(query);
  },

  // Filter notes
  filterNotes(filter) {
    currentFilter.set(filter);
  },

  // Get notes by tag
  getNotesByTag(tag) {
    const allNotes = get(notes);
    if (!allNotes) return [];
    return allNotes.filter(note => note.tags.includes(tag));
  },

  // Get all tags
  getAllTags() {
    const allNotes = get(notes);
    if (!allNotes) return [];
    
    const tags = new Set();
    
    allNotes.forEach(note => {
      note.tags.forEach(tag => tags.add(tag));
    });
    
    return Array.from(tags);
  }
};

// Helper function to get store value
function get(store) {
  let value;
  store.subscribe(v => value = v)();
  return value;
} 