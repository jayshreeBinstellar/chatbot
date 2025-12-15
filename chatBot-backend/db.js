import pg from 'pg';
const { Pool } =  pg;

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'chatBot',         
    password: 'Btpl@dev',
    port: 5432,
});

export default pool;
