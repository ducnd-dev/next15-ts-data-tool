import sqlite3 from 'sqlite3';

const dbPath = process.env.NODE_ENV === 'production' ? './data.db' : './data.db';

class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = new sqlite3.Database(dbPath);
    this.init();
  }

  private init() {
    const createTable = `
      CREATE TABLE IF NOT EXISTS data_lookup (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        column_a TEXT NOT NULL,
        column_b TEXT NOT NULL,
        column_c TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    const createIndex = `
      CREATE INDEX IF NOT EXISTS idx_column_a ON data_lookup(column_a)
    `;

    this.db.serialize(() => {
      this.db.run(createTable);
      this.db.run(createIndex);
    });
  }

  async insertData(data: Array<{ column_a: string; column_b: string; column_c: string }>) {
    console.log('Starting to insert data, rows:', data.length);
    
    if (data.length === 0) {
      console.log('No data to insert');
      return true;
    }

    // Log first few rows to see what we're inserting
    console.log('Sample data to insert:', data.slice(0, 3));

    return new Promise<boolean>((resolve) => {
      this.db.serialize(() => {
        this.db.run('BEGIN TRANSACTION', (err: any) => {
          if (err) {
            console.error('Error starting transaction:', err);
            return resolve(false);
          }

          const stmt = this.db.prepare('INSERT INTO data_lookup (column_a, column_b, column_c) VALUES (?, ?, ?)');
          let hasError = false;

          const insertNext = (index: number) => {
            if (index >= data.length) {
              stmt.finalize((err: any) => {
                if (err) {
                  console.error('Error finalizing statement:', err);
                  this.db.run('ROLLBACK');
                  return resolve(false);
                }

                if (hasError) {
                  this.db.run('ROLLBACK');
                  return resolve(false);
                }

                this.db.run('COMMIT', (err: any) => {
                  if (err) {
                    console.error('Error committing transaction:', err);
                    resolve(false);
                  } else {
                    console.log('Successfully inserted', data.length, 'rows');
                    
                    // Log a sample of what was inserted
                    this.db.get('SELECT column_a, column_b, column_c FROM data_lookup LIMIT 1', (err: any, row: any) => {
                      if (!err && row) {
                        console.log('Sample inserted row:', row);
                      }
                    });
                    
                    resolve(true);
                  }
                });
              });
              return;
            }

            const row = data[index];
            stmt.run(row.column_a, row.column_b, row.column_c, (err: any) => {
              if (err) {
                console.error('Error inserting row at index', index, ':', err);
                console.error('Row data:', row);
                hasError = true;
              }
              insertNext(index + 1);
            });
          };

          insertNext(0);
        });
      });
    });
  }

  async searchData(values: string[]): Promise<Array<{ column_a: string; column_b: string; column_c: string }>> {
    console.log('Searching for values:', values);
    
    if (values.length === 0) {
      return [];
    }

    // Clean and normalize search values
    const cleanValues = values.map(v => v.toString().trim());
    console.log('Cleaned search values:', cleanValues);

    const placeholders = cleanValues.map(() => '?').join(',');
    const query = `SELECT column_a, column_b, column_c FROM data_lookup WHERE column_a IN (${placeholders})`;
    console.log('Search query:', query);
    
    return new Promise((resolve) => {
      this.db.all(query, cleanValues, (err: any, rows: any) => {
        if (err) {
          console.error('Error searching data:', err);
          resolve([]);
        } else {
          console.log('Search results count:', rows ? rows.length : 0);
          if (rows && rows.length > 0) {
            console.log('Sample result:', rows[0]);
          }
          resolve(rows as Array<{ column_a: string; column_b: string; column_c: string }>);
        }
      });
    });
  }

  async clearData(): Promise<boolean> {
    return new Promise((resolve) => {
      this.db.run('DELETE FROM data_lookup', (err: any) => {
        if (err) {
          console.error('Error clearing data:', err);
          resolve(false);
        } else {
          resolve(true);
        }
      });
    });
  }

  async getCount(): Promise<number> {
    return new Promise((resolve) => {
      this.db.get('SELECT COUNT(*) as count FROM data_lookup', (err: any, row: any) => {
        if (err) {
          console.error('Error getting count:', err);
          resolve(0);
        } else {
          resolve((row as { count: number }).count);
        }
      });
    });
  }

  async getSampleData(limit: number = 5): Promise<Array<{ column_a: string; column_b: string; column_c: string }>> {
    console.log('Getting sample data with limit:', limit);
    return new Promise((resolve) => {
      this.db.all(`SELECT column_a, column_b, column_c FROM data_lookup LIMIT ?`, [limit], (err: any, rows: any) => {
        if (err) {
          console.error('Error getting sample data:', err);
          resolve([]);
        } else {
          console.log('Sample data retrieved:', rows);
          resolve(rows as Array<{ column_a: string; column_b: string; column_c: string }>);
        }
      });
    });
  }

  close() {
    this.db.close();
  }
}

export const database = new Database();