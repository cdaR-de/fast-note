<script>
  import { createEventDispatcher } from 'svelte';
  import { notesStore, notes } from '../stores/notesStore.ts';
  import { onMount } from 'svelte';

  export let selectedNote;
  export let currentView;
  export let currentFilter;

  const dispatch = createEventDispatcher();
  
  let searchInput = '';
  let showCreateForm = false;
  let newNoteTitle = '';
  let showAddFolder = false;
  let newFolderName = '';

  // Listen for keyboard shortcuts
  onMount(() => {
    document.addEventListener('createNote', () => {
      showCreateForm = true;
      setTimeout(() => {
        const input = document.querySelector('.create-input');
        if (input) input.focus();
      }, 100);
    });

    document.addEventListener('focusSearch', () => {
      const searchInput = document.querySelector('.search-input');
      if (searchInput) searchInput.focus();
    });
  });

  // Get all folders from notes and localStorage (only non-empty folders)
  $: allFolders = [...new Set([
    ...$notes.map(note => note.folder).filter(folder => folder && folder.trim() !== ''),
    ...JSON.parse(localStorage.getItem('neural-folders') || '[]')
  ])].sort();
  
  // Filtered notes based on search and filter
  $: filteredNotes = $notes.filter(note => {
    const matchesSearch = searchInput === '' || 
      note.title.toLowerCase().includes(searchInput.toLowerCase()) ||
      note.content.toLowerCase().includes(searchInput.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(searchInput.toLowerCase()));
    
    const matchesFilter = currentFilter === 'all' || 
      (currentFilter === 'favorites' && note.isFavorite) ||
      (currentFilter === 'tags' && note.tags.length > 0) ||
      (currentFilter.startsWith('folder:') && note.folder === currentFilter.substring(7));
    
    return matchesSearch && matchesFilter;
  });

  function handleNoteSelect(note) {
    selectedNote = note;
    dispatch('noteSelect', note);
  }

  function handleViewChange(view) {
    dispatch('viewChange', view);
  }

  async function createNewNote() {
    if (newNoteTitle.trim()) {
      const newNote = await notesStore.createNote(newNoteTitle.trim());
      newNoteTitle = '';
      showCreateForm = false;
      handleNoteSelect(newNote);
    }
  }

  function createFolder() {
    if (newFolderName.trim()) {
      // Yeni klasör adını localStorage'a kaydet
      const existingFolders = JSON.parse(localStorage.getItem('neural-folders') || '[]');
      if (!existingFolders.includes(newFolderName.trim())) {
        existingFolders.push(newFolderName.trim());
        localStorage.setItem('neural-folders', JSON.stringify(existingFolders));
      }
      showAddFolder = false;
      newFolderName = '';
    }
  }

  function createNoteInFolder(folderName) {
    const newNote = notesStore.createNote(`Yeni Not - ${folderName}`, '', [], folderName);
    selectedNote = newNote;
    dispatch('noteSelect', newNote);
  }

  function moveNoteToFolder(noteId, targetFolder) {
    const note = $notes.find(n => n.id === noteId);
    if (note) {
      note.folder = targetFolder;
      notesStore.saveNotes();
    }
  }

  function showMoveMenu(noteId) {
    noteToMove = noteId;
    showMoveMenuModal = true;
  }

  function handleMoveNote(targetFolder) {
    moveNoteToFolder(noteToMove, targetFolder);
    showMoveMenuModal = false;
    noteToMove = '';
  }

  function showFolderContents(folderName) {
    const folderNotes = $notes.filter(note => note.folder === folderName);
    alert(`${folderName} klasöründe ${folderNotes.length} not var:\n\n${folderNotes.map(note => `• ${note.title}`).join('\n')}`);
  }

  let showDeleteModal = false;
  let folderToDelete = '';
  let showMoveMenuModal = false;
  let noteToMove = '';

  function deleteFolder(folderName) {
    folderToDelete = folderName;
    showDeleteModal = true;
  }

  function confirmDeleteFolder() {
    if (folderToDelete) {
      // Klasördeki notları klasörsüz yap
      $notes.forEach(note => {
        if (note.folder === folderToDelete) {
          note.folder = '';
        }
      });
      
      // Klasörü localStorage'dan sil
      const existingFolders = JSON.parse(localStorage.getItem('neural-folders') || '[]');
      const updatedFolders = existingFolders.filter(folder => folder !== folderToDelete);
      localStorage.setItem('neural-folders', JSON.stringify(updatedFolders));
      
      // Notları kaydet
      notesStore.saveNotes();
      
      showDeleteModal = false;
      folderToDelete = '';
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  function getNotePreview(content) {
    const text = content.replace(/[#*`]/g, '').trim();
    return text.length > 50 ? text.substring(0, 50) + '...' : text;
  }
</script>

<aside class="sidebar">
  <div class="sidebar-header">
    <h1 class="app-title">Neural Notes</h1>
    <p class="app-subtitle">Zihin Haritası Not Uygulaması</p>
  </div>

  <!-- Search Bar -->
  <div class="search-container">
    <div class="search-input-wrapper">
      <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"></circle>
        <path d="m21 21-4.35-4.35"></path>
      </svg>
      <input 
        type="text" 
        placeholder="Notlarda ara..."
        bind:value={searchInput}
        class="search-input"
      />
    </div>
  </div>

  <!-- Filter Tabs -->
  <div class="filter-tabs">
    <button 
      class="filter-tab" 
      class:active={currentFilter === 'all'}
      on:click={() => dispatch('filterChange', 'all')}
    >
      Tümü ({$notes.length})
    </button>
    <button 
      class="filter-tab" 
      class:active={currentFilter === 'favorites'}
      on:click={() => dispatch('filterChange', 'favorites')}
    >
      ⭐ Favoriler ({$notes.filter(n => n.isFavorite).length})
    </button>
    <button 
      class="filter-tab" 
      class:active={currentFilter === 'tags'}
      on:click={() => dispatch('filterChange', 'tags')}
    >
      Etiketli ({$notes.filter(n => n.tags.length > 0).length})
    </button>
  </div>

  <!-- Folder Tree -->
  <div class="folder-tree">
    <div class="folder-tree-header">
      <h3>📁 Klasörler</h3>
      <button class="add-folder-btn" on:click={() => showAddFolder = true} title="Yeni klasör oluştur">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>
    </div>
    
    <div class="folder-list">
      {#each allFolders as folder}
                  <div class="folder-item" class:active={currentFilter === `folder:${folder}`}>
            <button 
              class="folder-btn" 
              on:click={() => dispatch('filterChange', `folder:${folder}`)}
            >
            <svg class="folder-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"></path>
            </svg>
            <span class="folder-name">{folder}</span>
            <span class="folder-count">{$notes.filter(n => n.folder === folder).length}</span>
          </button>
          
          <div class="folder-actions">
            <button 
              class="folder-add-note-btn" 
              on:click={() => createNoteInFolder(folder)}
              title="Bu klasörde not oluştur"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
            
            <button 
              class="folder-view-btn" 
              on:click={() => showFolderContents(folder)}
              title="Klasör içeriğini gör"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
            
            <button 
              class="folder-delete-btn" 
              on:click={() => deleteFolder(folder)}
              title="Klasörü sil"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3,6 5,6 21,6"></polyline>
                <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
              </svg>
            </button>
          </div>
        </div>
      {/each}
    </div>
  </div>

  {#if showAddFolder}
    <div class="add-folder-modal" on:click={() => { showAddFolder = false; newFolderName = ''; }}>
      <div class="add-folder-content" on:click|stopPropagation>
        <div class="modal-header">
          <h3>📁 Yeni Klasör Oluştur</h3>
          <button class="modal-close-btn" on:click={() => { showAddFolder = false; newFolderName = ''; }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="modal-body">
          <label for="folder-name">Klasör Adı</label>
          <input 
            id="folder-name"
            type="text" 
            bind:value={newFolderName}
            placeholder="Örn: Ders Notları, İş Projeleri..."
            class="folder-input"
            on:keydown={(e) => e.key === 'Enter' && createFolder()}
          />
          
          <div class="folder-suggestions">
            <p>Popüler klasör isimleri:</p>
            <div class="suggestion-tags">
              <button class="suggestion-tag" on:click={() => newFolderName = 'Ders Notları'}>📚 Ders Notları</button>
              <button class="suggestion-tag" on:click={() => newFolderName = 'İş Projeleri'}>💼 İş Projeleri</button>
              <button class="suggestion-tag" on:click={() => newFolderName = 'Kişisel'}>👤 Kişisel</button>
              <button class="suggestion-tag" on:click={() => newFolderName = 'Fikirler'}>💡 Fikirler</button>
              <button class="suggestion-tag" on:click={() => newFolderName = 'Günlük'}>📅 Günlük</button>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-secondary" on:click={() => { showAddFolder = false; newFolderName = ''; }}>
            İptal
          </button>
          <button class="btn-primary" on:click={createFolder} disabled={!newFolderName.trim()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Klasör Oluştur
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Delete Folder Modal -->
  {#if showDeleteModal}
    <div class="delete-folder-modal" on:click={() => { showDeleteModal = false; folderToDelete = ''; }}>
      <div class="delete-folder-content" on:click|stopPropagation>
        <div class="modal-header">
          <h3>🗑️ Klasörü Sil</h3>
          <button class="modal-close-btn" on:click={() => { showDeleteModal = false; folderToDelete = ''; }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="warning-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          
          <h4>"<strong>{folderToDelete}</strong>" klasörünü silmek istediğinizden emin misiniz?</h4>
          
          <div class="folder-info">
            <p>Bu klasörde <strong>{$notes.filter(n => n.folder === folderToDelete).length}</strong> not bulunuyor.</p>
            <p class="warning-text">⚠️ Klasör silindiğinde, içindeki notlar klasörsüz kalacak.</p>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-secondary" on:click={() => { showDeleteModal = false; folderToDelete = ''; }}>
            İptal
          </button>
          <button class="btn-danger" on:click={confirmDeleteFolder}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3,6 5,6 21,6"></polyline>
              <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
            </svg>
            Klasörü Sil
          </button>
        </div>
      </div>
    </div>
  {/if}

  <!-- Create Note Button -->
  <div class="create-note-section">
    {#if showCreateForm}
      <div class="create-form">
        <input 
          type="text" 
          placeholder="Not başlığı..."
          bind:value={newNoteTitle}
          class="create-input"
          on:keydown={(e) => e.key === 'Enter' && createNewNote()}
        />
        <div class="create-actions">
          <button class="create-btn" on:click={createNewNote}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Oluştur
          </button>
          <button class="cancel-btn" on:click={() => { showCreateForm = false; newNoteTitle = ''; }}>
            İptal
          </button>
        </div>
      </div>
    {:else}
      <button class="new-note-btn" on:click={() => showCreateForm = true}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        Yeni Not
      </button>
    {/if}
  </div>

  <!-- Note List -->
  <div class="note-list">
    {#each filteredNotes as note}
      <div class="note-item-container">
        <button 
          type="button"
          class="note-item" 
          class:selected={selectedNote && selectedNote.id === note.id}
          on:click={() => handleNoteSelect(note)}
          on:keydown={(e) => e.key === 'Enter' && handleNoteSelect(note)}
        >
          <div class="note-header">
            <h3 class="note-title">
              {#if note.isFavorite}⭐ {/if}{note.title}
            </h3>
            <span class="note-date">{formatDate(note.createdAt)}</span>
          </div>
          
          <p class="note-preview">{getNotePreview(note.content)}</p>
          
          {#if note.tags.length > 0}
            <div class="note-tags">
              {#each note.tags.slice(0, 2) as tag}
                <span class="tag">{tag}</span>
              {/each}
              {#if note.tags.length > 2}
                <span class="tag-more">+{note.tags.length - 2}</span>
              {/if}
            </div>
          {/if}
          
          {#if note.links.length > 0 || note.backlinks.length > 0}
            <div class="note-connections">
              <span class="connection-badge">
                {note.links.length + note.backlinks.length}
              </span>
            </div>
          {/if}
        </button>
        
        <div class="note-actions">
          <button 
            class="note-move-btn" 
            on:click={() => showMoveMenu(note.id)}
            title="Notu taşı"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"></path>
              <polyline points="7,10 12,15 17,10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </button>
        </div>
      </div>
    {/each}
  </div>

  <!-- View Mode Indicator -->
  <div class="view-indicator">
    <span class="current-view">Görünüm: {currentView === 'editor' ? 'Düzenleyici' : currentView === 'mindmap' ? 'Zihin Haritası' : 'Zaman Çizelgesi'}</span>
  </div>

  <!-- Move Note Modal -->
  {#if showMoveMenuModal}
    <div class="move-note-modal" on:click={() => { showMoveMenuModal = false; noteToMove = ''; }}>
      <div class="move-note-content" on:click|stopPropagation>
        <div class="modal-header">
          <h3>📁 Notu Taşı</h3>
          <button class="modal-close-btn" on:click={() => { showMoveMenuModal = false; noteToMove = ''; }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="modal-body">
          <p>"{$notes.find(n => n.id === noteToMove)?.title}" notunu nereye taşımak istiyorsunuz?</p>
          
          <div class="folder-options">
            <button 
              class="folder-option" 
              on:click={() => handleMoveNote('')}
            >
              <span class="folder-icon">📁</span>
              <span class="folder-name">Klasörsüz</span>
            </button>
            
            {#each allFolders as folder}
              <button 
                class="folder-option" 
                on:click={() => handleMoveNote(folder)}
              >
                <span class="folder-icon">📁</span>
                <span class="folder-name">{folder}</span>
                <span class="folder-count">{$notes.filter(n => n.folder === folder).length}</span>
              </button>
            {/each}
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn-secondary" on:click={() => { showMoveMenuModal = false; noteToMove = ''; }}>
            İptal
          </button>
        </div>
      </div>
    </div>
  {/if}
</aside> 