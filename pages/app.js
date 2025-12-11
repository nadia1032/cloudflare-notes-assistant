const saveBtn = document.getElementById('saveBtn');
const summBtn = document.getElementById('summBtn');
const noteInput = document.getElementById('note');
const titleInput = document.getElementById('title');
const output = document.getElementById('output');
const notesList = document.getElementById('notesList');

async function fetchNotes() {
  const res = await fetch('/api/notes/list');
  const data = await res.json();
  notesList.innerHTML = '';
  (data.notes || []).forEach(n => {
    const div = document.createElement('div');
    div.className = 'note';
    div.innerHTML = `<strong>${n.title || 'Untitled'}</strong><br/><small>${n.created_at}</small><p>${n.content}</p>
      <button data-id="${n.id}" class="summ-note">Summarize</button>
      <button data-id="${n.id}" class="del-note">Delete</button>`;
    notesList.appendChild(div);
  });
  attachNoteButtons();
}

function attachNoteButtons() {
  document.querySelectorAll('.summ-note').forEach(b => {
    b.onclick = async (e) => {
      const id = e.target.dataset.id;
      const res = await fetch('/api/notes/get/' + id);
      const data = await res.json();
      if (data.note) {
        const sres = await fetch('/api/ai/summarize', {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ text: data.note.content })
        });
        const sdata = await sres.json();
        output.innerText = 'Summary:\n' + (sdata.summary || sdata);
      }
    };
  });

  document.querySelectorAll('.del-note').forEach(b => {
    b.onclick = async (e) => {
      const id = e.target.dataset.id;
      await fetch('/api/notes/delete/' + id, { method: 'POST' });
      fetchNotes();
    };
  });
}

saveBtn.onclick = async () => {
  const content = noteInput.value.trim();
  const title = titleInput.value.trim();
  if (!content) return alert('Write something first');
  await fetch('/api/notes/save', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ content, title })
  });
  noteInput.value = '';
  titleInput.value = '';
  fetchNotes();
};

summBtn.onclick = async () => {
  const text = noteInput.value.trim();
  if (!text) return alert('Write something first');
  output.innerText = 'Summarizing...';
  const res = await fetch('/api/ai/summarize', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ text })
  });
  const data = await res.json();
  output.innerText = data.summary || JSON.stringify(data);
};

window.onload = () => {
  fetchNotes();
};
