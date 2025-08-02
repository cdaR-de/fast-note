<script>
  import { onMount } from 'svelte';
  import { notesStore, notes } from './stores/notesStore.ts';
  import { themeStore } from './stores/themeStore.ts';
  import Sidebar from './components/Sidebar.svelte';
  import NoteEditor from './components/NoteEditor.svelte';
  import MindMap from './components/MindMap.svelte';
  import './styles/global.css';
  import './styles/themes.css';

  let currentView = 'editor'; // 'editor', 'mindmap', 'timeline'
  let selectedNote = null;
  let currentFilter = 'all';
  let sidebarCollapsed = false;
  let isLoaded = false;
  let showHelp = false;

  onMount(async () => {
    try {
      // Initialize stores
      await notesStore.loadNotes();
      await themeStore.loadTheme();
      isLoaded = true;
    } catch (error) {
      console.error('Error loading app:', error);
      // Force load even if there's an error
      isLoaded = true;
    }
  });

  function toggleSidebar() {
    sidebarCollapsed = !sidebarCollapsed;
  }

  function switchView(view) {
    currentView = view;
  }

  function handleFilterChange(filter) {
    currentFilter = filter;
  }

  // Keyboard shortcuts
  function handleKeydown(event) {
    // Ctrl+S: Save current note
    if (event.ctrlKey && event.key === 's') {
      event.preventDefault();
      if (selectedNote) {
        console.log('Saving note:', selectedNote.title);
        // Note will be auto-saved by NoteEditor
      }
    }
    
    // Ctrl+N: New note
    if (event.ctrlKey && event.key === 'n') {
      event.preventDefault();
      console.log('Creating new note');
      dispatchEvent(new CustomEvent('createNote'));
    }
    
    // Ctrl+F: Focus search
    if (event.ctrlKey && event.key === 'f') {
      event.preventDefault();
      console.log('Focusing search');
      dispatchEvent(new CustomEvent('focusSearch'));
    }
    
    // Ctrl+E: Switch to editor
    if (event.ctrlKey && event.key === 'e') {
      event.preventDefault();
      console.log('Switching to editor');
      switchView('editor');
    }
    
    // Ctrl+M: Switch to mind map
    if (event.ctrlKey && event.key === 'm') {
      event.preventDefault();
      console.log('Switching to mind map');
      switchView('mindmap');
    }
    
    // Ctrl+T: Switch to timeline
    if (event.ctrlKey && event.key === 't') {
      event.preventDefault();
      console.log('Switching to timeline');
      switchView('timeline');
    }
    
    // Ctrl+D: Toggle theme
    if (event.ctrlKey && event.key === 'd') {
      event.preventDefault();
      console.log('Toggling theme');
      themeStore.toggle();
    }
    
    // Ctrl++: Zoom in
    if (event.ctrlKey && event.key === '=') {
      event.preventDefault();
      console.log('Zooming in');
      dispatchEvent(new CustomEvent('zoomIn'));
    }
    
    // Ctrl+-: Zoom out
    if (event.ctrlKey && event.key === '-') {
      event.preventDefault();
      console.log('Zooming out');
      dispatchEvent(new CustomEvent('zoomOut'));
    }
    
    // Escape: Clear selection
    if (event.key === 'Escape') {
      console.log('Clearing selection');
      selectedNote = null;
    }
  }

  // Add keyboard event listener
  onMount(() => {
    document.addEventListener('keydown', handleKeydown);
    
    return () => {
      document.removeEventListener('keydown', handleKeydown);
    };
  });
</script>

<svelte:head>
  <title>Neural Notes - Zihin Haritası Not Uygulaması</title>
  <meta name="description" content="Zettelkasten ve zihin haritası hibrit not uygulaması" />
</svelte:head>

<main class="app">
  {#if !isLoaded}
    <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-size: 24px;">
      Yükleniyor...
    </div>
  {:else}
    <div class="app-container">
      <!-- Sidebar -->
      <aside class="sidebar" class:collapsed={sidebarCollapsed}>
        <Sidebar 
          {selectedNote}
          {currentFilter}
          on:noteSelect={(e) => selectedNote = e.detail}
          on:filterChange={(e) => currentFilter = e.detail}
          on:viewChange={(e) => switchView(e.detail)}
          {currentView}
        />
      </aside>

      <!-- Main Content -->
      <div class="main-content">
        <!-- Header -->
        <header class="header">
          <button class="sidebar-toggle" on:click={toggleSidebar} aria-label="Toggle sidebar">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
          
          <div class="view-controls">
            <button 
              class="view-btn" 
              class:active={currentView === 'editor'}
              on:click={() => switchView('editor')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14,2 14,8 20,8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10,9 9,9 8,9"></polyline>
              </svg>
              Düzenleyici
            </button>
            
            <button 
              class="view-btn" 
              class:active={currentView === 'mindmap'}
              on:click={() => switchView('mindmap')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M12 1v6m0 6v6"></path>
                <path d="M19.78 4.22l-4.24 4.24"></path>
                <path d="M4.22 19.78l4.24-4.24"></path>
                <path d="M1 12h6m6 0h6"></path>
                <path d="M19.78 19.78l-4.24-4.24"></path>
                <path d="M4.22 4.22l4.24 4.24"></path>
              </svg>
              Zihin Haritası
            </button>
            
            <button 
              class="view-btn" 
              class:active={currentView === 'timeline'}
              on:click={() => switchView('timeline')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              Zaman Çizelgesi
            </button>
          </div>

          <div class="header-actions">
            <button class="help-btn" on:click={() => showHelp = !showHelp} aria-label="Show keyboard shortcuts">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
            </button>
            <button class="theme-toggle" on:click={() => themeStore.toggle()} aria-label="Toggle theme">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            </button>
          </div>
        </header>

        <!-- Content Area -->
        <div class="content">
          {#if currentView === 'editor'}
            <NoteEditor {selectedNote} />
          {:else if currentView === 'mindmap'}
            <MindMap {selectedNote} on:noteSelect={(e) => selectedNote = e.detail} on:viewChange={(e) => switchView(e.detail)} />
          {:else if currentView === 'timeline'}
            <div class="timeline-view">
              <div class="timeline-header">
                <h2>Zaman Çizelgesi</h2>
                <p>Notlarınızın zaman içindeki gelişimini görün</p>
              </div>
              
              <div class="timeline-content">
                {#if $notes.length > 0}
                  <div class="timeline-container">
                    {#each $notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) as note, index}
                      <div class="timeline-item" class:selected={selectedNote && selectedNote.id === note.id}>
                        <div class="timeline-marker">
                          <div class="marker-dot"></div>
                          {#if index < $notes.length - 1}
                            <div class="timeline-line"></div>
                          {/if}
                        </div>
                        
                        <button class="timeline-card" on:click={() => selectedNote = note}>
                          <div class="timeline-card-header">
                            <h3>{note.title}</h3>
                            <span class="timeline-date">{new Date(note.createdAt).toLocaleDateString('tr-TR')}</span>
                          </div>
                          
                          <div class="timeline-card-content">
                            <p>{note.content.length > 100 ? note.content.substring(0, 100) + '...' : note.content}</p>
                          </div>
                          
                          {#if note.tags.length > 0}
                            <div class="timeline-card-tags">
                              {#each note.tags as tag}
                                <span class="tag">{tag}</span>
                              {/each}
                            </div>
                          {/if}
                          
                          {#if note.links.length > 0 || note.backlinks.length > 0}
                            <div class="timeline-card-connections">
                              <span class="connection-count">
                                {note.links.length + note.backlinks.length} bağlantı
                              </span>
                            </div>
                          {/if}
                        </button>
                      </div>
                    {/each}
                  </div>
                {:else}
                  <div class="timeline-empty">
                    <div class="empty-icon">
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                    </div>
                    <h3>Henüz not yok</h3>
                    <p>İlk notunuzu oluşturmak için "Yeni Not" butonuna tıklayın</p>
                  </div>
                {/if}
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  {/if}

  <!-- Help Modal -->
  {#if showHelp}
    <div class="help-modal" on:click={() => showHelp = false}>
      <div class="help-content" on:click|stopPropagation>
        <div class="help-header">
          <h2>Klavye Kısayolları</h2>
          <button class="close-btn" on:click={() => showHelp = false}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="shortcuts-grid">
          <div class="shortcut-item">
            <kbd>Ctrl + S</kbd>
            <span>Notu kaydet</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + N</kbd>
            <span>Yeni not oluştur</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + F</kbd>
            <span>Arama kutusuna odaklan</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + E</kbd>
            <span>Düzenleyici görünümü</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + M</kbd>
            <span>Zihin haritası görünümü</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + T</kbd>
            <span>Zaman çizelgesi görünümü</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + D</kbd>
            <span>Tema değiştir</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + +</kbd>
            <span>Yakınlaştır</span>
          </div>
          <div class="shortcut-item">
            <kbd>Ctrl + -</kbd>
            <span>Uzaklaştır</span>
          </div>
          <div class="shortcut-item">
            <kbd>Esc</kbd>
            <span>Seçimi temizle</span>
          </div>
        </div>
      </div>
    </div>
  {/if}
</main> 