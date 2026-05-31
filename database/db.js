import * as SQLite from 'expo-sqlite';

// Open database
const db = SQLite.openDatabaseSync('mhike.db');

// Initialize database with 10 fields + notificationId
export const initDatabase = () => {
  try {
    // Drop old table if exists (this deletes old data)
    db.execSync('DROP TABLE IF EXISTS hikes;');
    
    console.log('Old table dropped, creating new table...');
    
    // Create new table with all fields including notificationId
    db.execSync(`
      CREATE TABLE IF NOT EXISTS hikes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        location TEXT NOT NULL,
        date TEXT NOT NULL,
        parking TEXT NOT NULL,
        length REAL NOT NULL,
        difficulty TEXT NOT NULL,
        description TEXT,
        equipment TEXT NOT NULL,
        estimatedDuration TEXT NOT NULL,
        weatherCondition TEXT NOT NULL,
        notificationId TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('Database initialized successfully with new schema');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

// Get all hikes
export const getAllHikes = () => {
  try {
    const allRows = db.getAllSync('SELECT * FROM hikes ORDER BY date DESC');
    return allRows;
  } catch (error) {
    console.error('Error getting hikes:', error);
    return [];
  }
};

// Add new hike (with notificationId)
export const addHike = (hike) => {
  try {
    const result = db.runSync(
      `INSERT INTO hikes 
       (name, location, date, parking, length, difficulty, description, equipment, estimatedDuration, weatherCondition, notificationId) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        hike.name,
        hike.location,
        hike.date,
        hike.parking,
        hike.length,
        hike.difficulty,
        hike.description || '',
        hike.equipment,
        hike.estimatedDuration,
        hike.weatherCondition,
        hike.notificationId || null
      ]
    );
    console.log('Hike added successfully with ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding hike:', error);
    return null;
  }
};

// Get single hike by ID
export const getHikeById = (id) => {
  try {
    const hike = db.getFirstSync('SELECT * FROM hikes WHERE id = ?', [id]);
    return hike;
  } catch (error) {
    console.error('Error getting hike:', error);
    return null;
  }
};

// Update hike (with notificationId)
export const updateHike = (id, hike) => {
  try {
    db.runSync(
      `UPDATE hikes 
       SET name=?, location=?, date=?, parking=?, length=?, difficulty=?, description=?, equipment=?, estimatedDuration=?, weatherCondition=?, notificationId=?
       WHERE id=?`,
      [
        hike.name,
        hike.location,
        hike.date,
        hike.parking,
        hike.length,
        hike.difficulty,
        hike.description || '',
        hike.equipment,
        hike.estimatedDuration,
        hike.weatherCondition,
        hike.notificationId || null,
        id
      ]
    );
    console.log('Hike updated successfully');
    return true;
  } catch (error) {
    console.error('Error updating hike:', error);
    return false;
  }
};

// Delete single hike
export const deleteHike = (id) => {
  try {
    db.runSync('DELETE FROM hikes WHERE id = ?', [id]);
    console.log('Hike deleted successfully');
    return true;
  } catch (error) {
    console.error('Error deleting hike:', error);
    return false;
  }
};

// Delete all hikes (reset database)
export const deleteAllHikes = () => {
  try {
    db.runSync('DELETE FROM hikes');
    console.log('All hikes deleted successfully');
    return true;
  } catch (error) {
    console.error('Error deleting all hikes:', error);
    return false;
  }
};

// Search hikes
export const searchHikes = (searchTerm) => {
  try {
    const results = db.getAllSync(
      'SELECT * FROM hikes WHERE name LIKE ? OR location LIKE ? ORDER BY date DESC',
      [`%${searchTerm}%`, `%${searchTerm}%`]
    );
    return results;
  } catch (error) {
    console.error('Error searching hikes:', error);
    return [];
  }
};

// Get upcoming hikes (for notifications)
export const getUpcomingHikes = () => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const results = db.getAllSync(
      'SELECT * FROM hikes WHERE date >= ? ORDER BY date ASC',
      [today]
    );
    return results;
  } catch (error) {
    console.error('Error getting upcoming hikes:', error);
    return [];
  }
};
