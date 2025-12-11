export class NotesDO {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.notes = null;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === 'POST' && pathname.endsWith('/save')) {
      const { content, title } = await request.json();
      return this.saveNote({ title, content });
    } else if (request.method === 'GET' && pathname.endsWith('/list')) {
      return this.listNotes();
    } else if (request.method === 'GET' && pathname.includes('/get/')) {
      const id = pathname.split('/get/').pop();
      return this.getNote(id);
    } else if (request.method === 'POST' && pathname.includes('/delete/')) {
      const id = pathname.split('/delete/').pop();
      return this.deleteNote(id);
    }

    return new Response('Not Found', { status: 404 });
  }

  async _loadNotes() {
    if (this.notes !== null) return this.notes;
    const stored = await this.state.storage.get('notes');
    this.notes = stored || [];
    return this.notes;
  }

  async _saveToStorage() {
    await this.state.storage.put('notes', this.notes);
  }

  async saveNote({ title = '', content }) {
    await this._loadNotes();
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    const note = { id, title, content, created_at: new Date().toISOString() };
    this.notes.unshift(note);
    await this._saveToStorage();
    return new Response(JSON.stringify({ ok: true, note }), { headers: {'Content-Type':'application/json'} });
  }

  async listNotes() {
    await this._loadNotes();
    return new Response(JSON.stringify({ notes: this.notes }), { headers: {'Content-Type':'application/json'} });
  }

  async getNote(id) {
    await this._loadNotes();
    const note = this.notes.find(n => n.id === id);
    if (!note) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: {'Content-Type':'application/json'} });
    return new Response(JSON.stringify({ note }), { headers: {'Content-Type':'application/json'} });
  }

  async deleteNote(id) {
    await this._loadNotes();
    this.notes = this.notes.filter(n => n.id !== id);
    await this._saveToStorage();
    return new Response(JSON.stringify({ ok: true }), { headers: {'Content-Type':'application/json'} });
  }
}
