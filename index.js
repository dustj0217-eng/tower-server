const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('game.db');

app.use(cors());
app.use(express.json());

// DB 테이블 생성 (처음 한 번만 실행됨)
db.exec(`
  CREATE TABLE IF NOT EXISTS saves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slot INTEGER NOT NULL,
    game_state TEXT NOT NULL,
    saved_at TEXT NOT NULL
  )
`);

// 저장하기
app.post('/save', (req, res) => {
  const { slot, gameState } = req.body;
  
  const existing = db.prepare('SELECT id FROM saves WHERE slot = ?').get(slot);
  
  if (existing) {
    db.prepare('UPDATE saves SET game_state = ?, saved_at = ? WHERE slot = ?')
      .run(JSON.stringify(gameState), new Date().toISOString(), slot);
  } else {
    db.prepare('INSERT INTO saves (slot, game_state, saved_at) VALUES (?, ?, ?)')
      .run(slot, JSON.stringify(gameState), new Date().toISOString());
  }
  
  res.json({ success: true });
});

// 불러오기
app.get('/load/:slot', (req, res) => {
  const { slot } = req.params;
  const save = db.prepare('SELECT * FROM saves WHERE slot = ?').get(slot);
  
  if (!save) {
    return res.json({ success: false, message: '저장 데이터 없음' });
  }
  
  res.json({ success: true, gameState: JSON.parse(save.game_state), savedAt: save.saved_at });
});

// 저장 슬롯 목록
app.get('/saves', (req, res) => {
  const saves = db.prepare('SELECT slot, saved_at FROM saves').all();
  res.json({ saves });
});

app.listen(3001, () => {
  console.log('서버 실행 중: http://localhost:3001');
});