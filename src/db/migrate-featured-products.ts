import { createClient } from '@libsql/client';
import 'dotenv/config';

const client = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
});

async function migrateFeaturedProducts() {
    const columns = await client.execute('PRAGMA table_info(products)');
    const existingColumns = new Set(columns.rows.map((row) => String(row.name)));

    if (!existingColumns.has('is_featured')) {
        await client.execute('ALTER TABLE products ADD COLUMN is_featured INTEGER NOT NULL DEFAULT 0');
        console.log('Added products.is_featured');
    }

    if (!existingColumns.has('featured_order')) {
        await client.execute('ALTER TABLE products ADD COLUMN featured_order INTEGER NOT NULL DEFAULT 0');
        console.log('Added products.featured_order');
    }

    console.log('Featured product columns are ready.');
    client.close();
}

migrateFeaturedProducts().catch((error) => {
    console.error('Featured product migration failed:', error);
    client.close();
    process.exit(1);
});
