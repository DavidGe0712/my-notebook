CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS directories (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  parent_id CHAR(36) NULL,
  user_id CHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_directories_parent FOREIGN KEY (parent_id) REFERENCES directories(id) ON DELETE CASCADE,
  CONSTRAINT fk_directories_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_directories_name_parent_user UNIQUE (name, parent_id, user_id)
);

CREATE TABLE IF NOT EXISTS notes (
  id CHAR(36) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  content TEXT NULL,
  directory_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_notes_directory FOREIGN KEY (directory_id) REFERENCES directories(id) ON DELETE CASCADE,
  CONSTRAINT fk_notes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_directories_user_id ON directories (user_id);
CREATE INDEX idx_directories_parent_id ON directories (parent_id);
CREATE INDEX idx_notes_user_id ON notes (user_id);
CREATE INDEX idx_notes_directory_id ON notes (directory_id);
CREATE INDEX idx_notes_updated_at ON notes (updated_at);
