'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class Store {
  constructor(file) {
    this.file = file;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    this.links = this._read();
  }

  _read() {
    try {
      const raw = fs.readFileSync(this.file, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      if (err.code === 'ENOENT') return [];
      throw err;
    }
  }

  _write() {
    fs.writeFileSync(this.file, JSON.stringify(this.links, null, 2));
  }

  generateCode() {
    let code;
    do {
      code = crypto.randomBytes(4).toString('base64url').slice(0, 6);
    } while (this.links.some((link) => link.code === code));
    return code;
  }

  create(url) {
    const link = {
      code: this.generateCode(),
      url,
      clicks: 0,
      createdAt: new Date().toISOString()
    };
    this.links.push(link);
    this._write();
    return link;
  }

  get(code) {
    return this.links.find((link) => link.code === code) || null;
  }

  list() {
    return this.links.slice();
  }

  recordClick(code) {
    const link = this.get(code);
    if (link) {
      link.clicks += 1;
      link.lastClickedAt = new Date().toISOString();
      this._write();
    }
    return link;
  }

  stats() {
    return {
      totalLinks: this.links.length,
      totalClicks: this.links.reduce((sum, link) => sum + link.clicks, 0)
    };
  }
}

module.exports = Store;
