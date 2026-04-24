document.addEventListener('DOMContentLoaded', () => {
    const memoInput = document.getElementById('memo-input');
    const addBtn = document.getElementById('add-btn');
    const memosContainer = document.getElementById('memos-container');

    // Load memos from local storage
    let memos = JSON.parse(localStorage.getItem('modernMemos')) || [];

    // Render initial memos
    renderMemos();

    // Event listener for adding memo
    addBtn.addEventListener('click', addMemo);
    
    // Allow Ctrl+Enter to add memo
    memoInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            addMemo();
        }
    });

    function saveMemos() {
        localStorage.setItem('modernMemos', JSON.stringify(memos));
    }

    function addMemo() {
        const text = memoInput.value.trim();
        if (!text) return;

        const newMemo = {
            id: Date.now().toString(),
            text: text,
            date: new Date().toISOString()
        };

        memos.unshift(newMemo);
        saveMemos();
        
        memoInput.value = '';
        renderMemos();
    }

    function deleteMemo(id) {
        memos = memos.filter(memo => memo.id !== id);
        saveMemos();
        renderMemos();
    }

    function startEdit(id) {
        const memo = memos.find(m => m.id === id);
        if (!memo) return;

        const card = document.querySelector(`.memo-card[data-id="${id}"]`);
        if (!card) return;

        // Replace content with textarea for editing
        const contentDiv = card.querySelector('.memo-content');
        const text = memo.text;
        
        contentDiv.innerHTML = `<textarea class="edit-textarea">${escapeHtml(text)}</textarea>`;
        const textarea = contentDiv.querySelector('textarea');
        textarea.focus();
        // Set cursor to end
        textarea.selectionStart = textarea.selectionEnd = textarea.value.length;

        // Change actions to save
        const actionsDiv = card.querySelector('.memo-actions');
        actionsDiv.innerHTML = `<button class="btn-save">Save</button>`;

        const saveBtn = actionsDiv.querySelector('.btn-save');
        saveBtn.addEventListener('click', () => saveEdit(id, textarea.value));
        
        // Also save on Ctrl+Enter
        textarea.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                saveEdit(id, textarea.value);
            }
        });
    }

    function saveEdit(id, newText) {
        const trimmedText = newText.trim();
        if (!trimmedText) {
            deleteMemo(id);
            return;
        }

        const memoIndex = memos.findIndex(m => m.id === id);
        if (memoIndex !== -1) {
            memos[memoIndex].text = trimmedText;
            memos[memoIndex].date = new Date().toISOString(); // Update date on edit
            saveMemos();
            renderMemos();
        }
    }

    function formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleDateString(undefined, { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    function renderMemos() {
        memosContainer.innerHTML = '';
        
        if (memos.length === 0) {
            memosContainer.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; color: var(--text-secondary); padding: 3rem;">
                    <p>No memos yet. Add one above!</p>
                </div>
            `;
            return;
        }

        memos.forEach(memo => {
            const card = document.createElement('div');
            card.className = 'memo-card';
            card.dataset.id = memo.id;

            card.innerHTML = `
                <div class="memo-content">${escapeHtml(memo.text)}</div>
                <div class="memo-footer">
                    <div class="memo-date">${formatDate(memo.date)}</div>
                    <div class="memo-actions">
                        <button class="btn-icon edit" aria-label="Edit memo" title="Edit">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button class="btn-icon delete" aria-label="Delete memo" title="Delete">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        </button>
                    </div>
                </div>
            `;

            // Attach event listeners
            const editBtn = card.querySelector('.edit');
            const deleteBtn = card.querySelector('.delete');

            editBtn.addEventListener('click', () => startEdit(memo.id));
            deleteBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this memo?')) {
                    deleteMemo(memo.id);
                }
            });

            memosContainer.appendChild(card);
        });
    }
});
