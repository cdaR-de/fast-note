<script>
  export let type = 'text';
  export let placeholder = '';
  export let value = '';
  export let className = '';
</script>

<input 
  {type}
  {placeholder}
  bind:value
  class="input {className}"
  on:input
  on:change
  on:focus
  on:blur
  {...$$restProps}
/>

<style>
  .input {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    font-size: 1rem;
    transition: border-color 0.2s;
  }

  .input:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
</style> 